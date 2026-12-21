import FileAsset from '../models/FileAsset.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';
import Registration from '../models/Registration.js';
import {
  UPLOAD_POLICIES,
  getS3Config,
  isS3Configured,
  sanitizeDisplayName,
  generateObjectKey,
  validateUploadRequest,
  createPresignedUploadUrl,
  createPresignedDownloadUrl,
  verifyS3ObjectExists,
  deleteS3Object
} from '../config/s3.js';

// Rate-limit guard against excessive pending upload records / presigned URL abuse
const MAX_PENDING_PER_WINDOW = 20;
const PENDING_WINDOW_MS = 15 * 60 * 1000;

// Helper to verify ownership of a parent event or announcement
const isOwnerOrAdmin = (ownerId, user) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return Boolean(ownerId && ownerId.toString() === user._id.toString());
};

// Helper to check if a user is authorized to download/view a file asset
const canUserAccessAsset = async (asset, user) => {
  if (!asset || asset.status !== 'active') return false;

  // Uploader and campus admins always have access
  if (user && (user.role === 'admin' || asset.uploadedBy.toString() === user._id.toString())) {
    return true;
  }

  // Staff-only files are restricted to organizers & admins
  if (asset.visibility === 'staff-only') {
    return Boolean(user && (user.role === 'organizer' || user.role === 'admin'));
  }

  // Registered-only event resources require an active registration (or staff role)
  if (asset.visibility === 'registered') {
    if (!user) return false;
    if (user.role === 'organizer' || user.role === 'admin') return true;
    if (!asset.event) return false;

    const reg = await Registration.findOne({
      user: user._id,
      event: asset.event,
      status: 'registered'
    }).select('_id');
    return Boolean(reg);
  }

  // 'campus' visibility (e.g. event posters, published announcement attachments)
  return true;
};

// @desc    Get non-sensitive S3 upload configuration and policies
// @route   GET /api/uploads/config
// @access  Public
export const getUploadConfig = (req, res) => {
  const { uploadUrlExpiresIn, downloadUrlExpiresIn, region } = getS3Config();
  const policies = Object.entries(UPLOAD_POLICIES).reduce((acc, [key, policy]) => {
    acc[key] = {
      allowedMimeTypes: policy.allowedMimeTypes,
      maxSizeBytes: policy.maxSizeBytes,
      defaultVisibility: policy.defaultVisibility
    };
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    configured: isS3Configured(),
    region: region || null,
    uploadUrlExpiresIn,
    downloadUrlExpiresIn,
    policies
  });
};

// @desc    Generate a short-lived presigned PUT URL for direct browser-to-S3 upload
// @route   POST /api/uploads/presigned-url
// @access  Private (Organizer / Admin)
export const requestPresignedUpload = async (req, res, next) => {
  try {
    const { fileName, mimeType, size, category, eventId, announcementId, visibility } = req.body;

    if (!fileName || !mimeType || size === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'fileName, mimeType, size, and category are required.'
      });
    }

    // 1. Validate MIME type, size, and category strictly on the server
    const validation = validateUploadRequest({ category, mimeType, size });
    if (!validation.valid) {
      return res.status(validation.status).json({
        success: false,
        message: validation.message
      });
    }

    // 2. Verify optional parent resource exists and caller owns it (or is admin)
    let linkedEvent = null;
    if (eventId) {
      linkedEvent = await Event.findById(eventId).select('_id createdBy');
      if (!linkedEvent) {
        return res.status(404).json({
          success: false,
          message: 'Referenced event not found.'
        });
      }
      if (!isOwnerOrAdmin(linkedEvent.createdBy, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to upload files to this event.'
        });
      }
    }

    let linkedAnnouncement = null;
    if (announcementId) {
      linkedAnnouncement = await Announcement.findById(announcementId).select('_id author');
      if (!linkedAnnouncement) {
        return res.status(404).json({
          success: false,
          message: 'Referenced announcement not found.'
        });
      }
      if (!isOwnerOrAdmin(linkedAnnouncement.author, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to upload attachments to this announcement.'
        });
      }
    }

    // 2b. Prevent excessive pending FileAsset records / presigned URL spam
    const windowStart = new Date(Date.now() - PENDING_WINDOW_MS);
    const recentPendingCount = await FileAsset.countDocuments({
      uploadedBy: req.user._id,
      status: 'pending',
      createdAt: { $gte: windowStart }
    });
    if (recentPendingCount >= MAX_PENDING_PER_WINDOW) {
      return res.status(429).json({
        success: false,
        message: 'Too many pending uploads. Please finish or wait before requesting more upload URLs.'
      });
    }

    // 3. Ensure S3 is actually configured (never return fake upload URLs)
    if (!isS3Configured()) {
      return res.status(503).json({
        success: false,
        code: 'S3_NOT_CONFIGURED',
        message:
          'Amazon S3 storage is not configured on the server yet. Set AWS_REGION and AWS_S3_BUCKET in server/.env to enable direct cloud uploads.'
      });
    }

    // 4. Generate a safe, non-guessable object key (NEVER trust a client-supplied key)
    const objectKey = generateObjectKey({
      category,
      mimeType: validation.mimeType,
      ownerId: req.user._id
    });

    const allowedVisibilities = ['campus', 'registered', 'staff-only'];
    const assetVisibility = allowedVisibilities.includes(visibility)
      ? visibility
      : validation.policy.defaultVisibility;

    const cfg = getS3Config();
    let presign;
    try {
      presign = await createPresignedUploadUrl({
        objectKey,
        mimeType: validation.mimeType,
        size: validation.size
      });
    } catch (s3Err) {
      console.error('S3 presign upload error:', s3Err.name || s3Err.message);
      return res.status(502).json({
        success: false,
        code: 'S3_PRESIGN_FAILED',
        message: 'Could not generate a secure upload URL. Please verify AWS S3 configuration.'
      });
    }
    const { uploadUrl, expiresIn, expiresAt, bucket } = presign;

    const asset = await FileAsset.create({
      originalName: sanitizeDisplayName(fileName),
      objectKey,
      bucket,
      region: cfg.region,
      mimeType: validation.mimeType,
      size: validation.size,
      category,
      visibility: assetVisibility,
      status: 'pending',
      event: linkedEvent?._id || null,
      announcement: linkedAnnouncement?._id || null,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      fileId: asset._id,
      uploadUrl,
      expiresIn,
      expiresAt,
      requiredHeaders: {
        'Content-Type': validation.mimeType,
        'x-amz-server-side-encryption': 'AES256'
      },
      asset: asset.toSafeJSON()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm that a direct S3 upload completed and attach metadata to Event/Announcement
// @route   POST /api/uploads/confirm
// @access  Private (Organizer / Admin)
export const confirmUpload = async (req, res, next) => {
  try {
    const { fileId, eventId, announcementId, visibility } = req.body;

    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'fileId is required to confirm upload.'
      });
    }

    const asset = await FileAsset.findById(fileId);
    if (!asset || asset.status === 'deleted') {
      return res.status(404).json({
        success: false,
        message: 'File asset not found.'
      });
    }

    // Ownership check: only uploader or admin can confirm
    if (req.user.role !== 'admin' && asset.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to confirm this upload.'
      });
    }

    // Prevent replay / re-confirmation of already-active assets
    if (asset.status === 'active') {
      return res.status(409).json({
        success: false,
        message: 'This file upload has already been confirmed.'
      });
    }

    // Verify object genuinely exists in S3 (prevents phantom records)
    if (!isS3Configured()) {
      return res.status(503).json({
        success: false,
        code: 'S3_NOT_CONFIGURED',
        message: 'Amazon S3 storage is not configured on the server.'
      });
    }

    let s3Meta;
    try {
      s3Meta = await verifyS3ObjectExists(asset.objectKey);
    } catch (s3Err) {
      return res.status(400).json({
        success: false,
        message: 'Uploaded object could not be verified in Amazon S3. The upload may have failed or expired.'
      });
    }

    // Authoritative check against actual S3 Content-Length & Content-Type
    const actualSize = s3Meta.contentLength ?? asset.size;
    const actualMime = String(s3Meta.contentType || asset.mimeType).split(';')[0].trim().toLowerCase();

    const validation = validateUploadRequest({
      category: asset.category,
      mimeType: actualMime,
      size: actualSize
    });

    if (!validation.valid || actualMime !== asset.mimeType) {
      try {
        await deleteS3Object(asset.objectKey);
      } catch (_) {
        // Ignore cleanup failure
      }
      asset.status = 'deleted';
      await asset.save();
      return res.status(validation.valid ? 400 : validation.status).json({
        success: false,
        message: 'Uploaded file failed server-side size/type verification and was rejected.'
      });
    }

    asset.size = actualSize;
    asset.eTag = s3Meta.eTag || '';
    asset.status = 'active';
    asset.confirmedAt = new Date();

    if (visibility && ['campus', 'registered', 'staff-only'].includes(visibility)) {
      asset.visibility = visibility;
    }

    // Attach to event if provided (with ownership check)
    if (eventId) {
      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Referenced event not found.'
        });
      }
      if (!isOwnerOrAdmin(event.createdBy, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to attach files to this event.'
        });
      }
      asset.event = event._id;
      if (asset.category === 'event-poster') {
        event.bannerAsset = asset._id;
      } else if (asset.category === 'event-resource') {
        await Event.findByIdAndUpdate(event._id, { $addToSet: { resources: asset._id } });
      }
      await event.save();
    }

    // Attach to announcement if provided (with ownership check)
    if (announcementId) {
      const announcement = await Announcement.findById(announcementId);
      if (!announcement) {
        return res.status(404).json({
          success: false,
          message: 'Referenced announcement not found.'
        });
      }
      if (!isOwnerOrAdmin(announcement.author, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to attach files to this announcement.'
        });
      }
      asset.announcement = announcement._id;
      await Announcement.findByIdAndUpdate(announcement._id, {
        $addToSet: { attachments: asset._id }
      });
    }

    await asset.save();

    res.status(200).json({
      success: true,
      message: 'File upload confirmed and stored securely in Amazon S3.',
      asset: asset.toSafeJSON()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a short-lived presigned GET URL for authorized viewing or download
// @route   GET /api/uploads/:id/download
// @access  Public/Private depending on asset visibility
export const getPresignedDownload = async (req, res, next) => {
  try {
    const asset = await FileAsset.findById(req.params.id);

    if (!asset || asset.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'File not found or no longer available.'
      });
    }

    const authorized = await canUserAccessAsset(asset, req.user);
    if (!authorized) {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Please log in to access this private campus resource.'
        });
      }
      return res.status(403).json({
        success: false,
        message:
          asset.visibility === 'registered'
            ? 'You must be registered for this event to access this resource.'
            : 'You are not authorized to access this private file.'
      });
    }

    if (!isS3Configured()) {
      return res.status(503).json({
        success: false,
        code: 'S3_NOT_CONFIGURED',
        message: 'Amazon S3 storage is not configured on the server.'
      });
    }

    const isDownload = req.query.download === 'true' || req.query.download === '1';
    let signed;
    try {
      signed = await createPresignedDownloadUrl({
        objectKey: asset.objectKey,
        fileName: asset.originalName,
        mimeType: asset.mimeType,
        download: isDownload
      });
    } catch (s3Err) {
      console.error('S3 presign download error:', s3Err.name || s3Err.message);
      return res.status(502).json({
        success: false,
        code: 'S3_PRESIGN_FAILED',
        message: 'Could not generate a secure download link. Please verify AWS S3 configuration.'
      });
    }
    const { downloadUrl, expiresIn, expiresAt } = signed;

    res.status(200).json({
      success: true,
      downloadUrl,
      expiresIn,
      expiresAt,
      file: asset.toSafeJSON()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List uploaded assets for management
// @route   GET /api/uploads
// @access  Private (Organizer / Admin)
export const listUploads = async (req, res, next) => {
  try {
    const filter = { status: 'active' };
    if (req.user.role !== 'admin') {
      filter.uploadedBy = req.user._id;
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.eventId) {
      filter.event = req.query.eventId;
    }

    const assets = await FileAsset.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('uploadedBy', 'name email role')
      .populate('event', 'title category');

    res.status(200).json({
      success: true,
      count: assets.length,
      assets: assets.map((a) => a.toSafeJSON())
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a file asset from MongoDB and S3
// @route   DELETE /api/uploads/:id
// @access  Private (Owner or Admin)
export const deleteUpload = async (req, res, next) => {
  try {
    const asset = await FileAsset.findById(req.params.id);
    if (!asset || asset.status === 'deleted') {
      return res.status(404).json({
        success: false,
        message: 'File asset not found.'
      });
    }

    if (req.user.role !== 'admin' && asset.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this file.'
      });
    }

    // Attempt S3 deletion if configured
    if (isS3Configured()) {
      try {
        await deleteS3Object(asset.objectKey);
      } catch (s3Err) {
        console.warn(`Warning: failed to delete S3 object ${asset.objectKey}: ${s3Err.message}`);
      }
    }

    // Detach from parent Event / Announcement
    if (asset.event) {
      await Event.findByIdAndUpdate(asset.event, {
        $pull: { resources: asset._id }
      });
      await Event.updateOne({ _id: asset.event, bannerAsset: asset._id }, { $set: { bannerAsset: null } });
    }
    if (asset.announcement) {
      await Announcement.findByIdAndUpdate(asset.announcement, {
        $pull: { attachments: asset._id }
      });
    }

    asset.status = 'deleted';
    await asset.save();

    res.status(200).json({
      success: true,
      message: 'File asset deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
