import Announcement from '../models/Announcement.js';
import FileAsset from '../models/FileAsset.js';

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ensure all provided attachment IDs belong to the caller (or admin) and are active campus assets
const validateAttachments = async (attachmentIds, user) => {
  if (!Array.isArray(attachmentIds) || attachmentIds.length === 0) {
    return { valid: true, ids: [] };
  }

  const uniqueIds = [...new Set(attachmentIds.map(String))];
  const filter = {
    _id: { $in: uniqueIds },
    status: 'active',
    ...(user.role !== 'admin' ? { uploadedBy: user._id } : {})
  };

  const validAssets = await FileAsset.find(filter).select('_id visibility');
  if (validAssets.length !== uniqueIds.length) {
    return {
      valid: false,
      message: 'One or more attachment IDs are invalid, inactive, or not owned by you.'
    };
  }

  const hasStaffOnly = validAssets.some((a) => a.visibility === 'staff-only');
  if (hasStaffOnly) {
    return {
      valid: false,
      message: 'Staff-only private files cannot be attached to public campus announcements.'
    };
  }

  return { valid: true, ids: validAssets.map((a) => a._id) };
};

// @desc    Get published campus announcements
// @route   GET /api/announcements
// @access  Public
export const getAnnouncements = async (req, res, next) => {
  try {
    const { category, search, limit = 30 } = req.query;
    const query = { status: 'published' };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: regex }, { content: regex }, { society: regex }];
    }

    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 30, 1), 100);

    const announcements = await Announcement.find(query)
      .sort({ pinned: -1, publishedAt: -1 })
      .limit(limitNum)
      .populate('author', 'name role')
      .populate({
        path: 'attachments',
        match: { status: 'active' },
        select: 'originalName mimeType size category visibility status createdAt'
      });

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single announcement by ID
// @route   GET /api/announcements/:id
// @access  Public
export const getAnnouncementById = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('author', 'name role')
      .populate('attachments', 'originalName mimeType size category visibility status createdAt');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.'
      });
    }

    res.status(200).json({
      success: true,
      announcement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a campus announcement
// @route   POST /api/announcements
// @access  Private (Organizer / Admin)
export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, category, society, pinned, status, attachments } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Announcement title and content are required.'
      });
    }

    const attachmentCheck = await validateAttachments(attachments, req.user);
    if (!attachmentCheck.valid) {
      return res.status(400).json({
        success: false,
        message: attachmentCheck.message
      });
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      society: society?.trim() || (req.user.role === 'admin' ? 'Campus Administration' : req.user.name),
      pinned: req.user.role === 'admin' ? Boolean(pinned) : false,
      status: status === 'draft' ? 'draft' : 'published',
      publishedAt: new Date(),
      author: req.user._id,
      attachments: attachmentCheck.ids
    });

    if (attachmentCheck.ids.length > 0) {
      await FileAsset.updateMany(
        { _id: { $in: attachmentCheck.ids } },
        { $set: { announcement: announcement._id } }
      );
    }

    const populated = await Announcement.findById(announcement._id)
      .populate('author', 'name role')
      .populate({
        path: 'attachments',
        match: { status: 'active' },
        select: 'originalName mimeType size category visibility status createdAt'
      });

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully!',
      announcement: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an announcement
// @route   PUT /api/announcements/:id
// @access  Private (Author or Admin)
export const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.'
      });
    }

    if (req.user.role !== 'admin' && announcement.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this announcement.'
      });
    }

    const { title, content, category, society, pinned, status, attachments } = req.body;
    if (title !== undefined) announcement.title = title.trim();
    if (content !== undefined) announcement.content = content.trim();
    if (category !== undefined) announcement.category = category;
    if (society !== undefined) announcement.society = society.trim();
    if (pinned !== undefined && req.user.role === 'admin') announcement.pinned = Boolean(pinned);
    if (status !== undefined) announcement.status = status === 'draft' ? 'draft' : 'published';
    if (Array.isArray(attachments)) {
      const attachmentCheck = await validateAttachments(attachments, req.user);
      if (!attachmentCheck.valid) {
        return res.status(400).json({
          success: false,
          message: attachmentCheck.message
        });
      }
      announcement.attachments = attachmentCheck.ids;
    }

    await announcement.save();

    const populated = await Announcement.findById(announcement._id)
      .populate('author', 'name role')
      .populate({
        path: 'attachments',
        match: { status: 'active' },
        select: 'originalName mimeType size category visibility status createdAt'
      });

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully!',
      announcement: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Author or Admin)
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.'
      });
    }

    if (req.user.role !== 'admin' && announcement.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this announcement.'
      });
    }

    await FileAsset.updateMany(
      { announcement: announcement._id },
      { $set: { announcement: null } }
    );
    await Announcement.findByIdAndDelete(announcement._id);

    res.status(200).json({
      success: true,
      message: 'Announcement removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};
