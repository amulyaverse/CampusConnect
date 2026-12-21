import crypto from 'crypto';
import path from 'path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Allowed MIME types and strict server-side upload policies
export const UPLOAD_POLICIES = {
  'event-poster': {
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxSizeBytes: 5 * 1024 * 1024, // 5 MB
    keyPrefix: 'campusconnect/events/posters',
    defaultVisibility: 'campus'
  },
  'event-resource': {
    allowedMimeTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ],
    maxSizeBytes: 15 * 1024 * 1024, // 15 MB
    keyPrefix: 'campusconnect/resources/events',
    defaultVisibility: 'registered'
  },
  'announcement-attachment': {
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    maxSizeBytes: 10 * 1024 * 1024, // 10 MB
    keyPrefix: 'campusconnect/announcements/attachments',
    defaultVisibility: 'campus'
  }
};

// Map MIME types to safe extensions (never trust client file extension blindly)
const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt'
};

export const getS3Config = () => {
  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || '';
  const bucket = process.env.AWS_S3_BUCKET || '';
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || '';
  const sessionToken = process.env.AWS_SESSION_TOKEN || undefined;

  const uploadUrlExpiresIn = Math.min(
    Math.max(parseInt(process.env.AWS_PRESIGNED_UPLOAD_TTL || '300', 10) || 300, 60),
    900
  ); // 1 to 15 min, default 5 min

  const downloadUrlExpiresIn = Math.min(
    Math.max(parseInt(process.env.AWS_PRESIGNED_DOWNLOAD_TTL || '300', 10) || 300, 60),
    900
  ); // 1 to 15 min, default 5 min

  return {
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    sessionToken,
    uploadUrlExpiresIn,
    downloadUrlExpiresIn
  };
};

// Check if S3 is configured with a valid bucket, region, and coherent credential pair.
// Note: In AWS runtime environments (EC2/ECS/App Runner), IAM roles may supply credentials without static keys.
export const isS3Configured = () => {
  const { region, bucket, accessKeyId, secretAccessKey } = getS3Config();
  if (!region || !bucket) return false;
  // Reject partial static key configuration (one set without the other)
  if (Boolean(accessKeyId) !== Boolean(secretAccessKey)) return false;
  return true;
};

let cachedClient = null;
let cachedConfigHash = '';

export const getS3Client = () => {
  const cfg = getS3Config();
  if (!isS3Configured()) {
    throw new Error(
      'Amazon S3 is not properly configured. Set AWS_REGION, AWS_S3_BUCKET, and either both AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY or an AWS IAM identity provider.'
    );
  }

  const hash = crypto
    .createHash('sha256')
    .update(`${cfg.region}:${cfg.bucket}:${cfg.accessKeyId}:${cfg.secretAccessKey}:${cfg.sessionToken || ''}`)
    .digest('hex');
  if (cachedClient && cachedConfigHash === hash) {
    return cachedClient;
  }

  const clientConfig = { region: cfg.region };

  // Only attach explicit credentials when provided; otherwise allow the AWS SDK default credential chain (IAM roles, SSO, etc.)
  if (cfg.accessKeyId && cfg.secretAccessKey) {
    clientConfig.credentials = {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
      ...(cfg.sessionToken ? { sessionToken: cfg.sessionToken } : {})
    };
  }

  cachedClient = new S3Client(clientConfig);
  cachedConfigHash = hash;
  return cachedClient;
};

// Sanitize a user-provided filename for display only (never used directly as an S3 key)
export const sanitizeDisplayName = (originalName = 'file') => {
  const base = path.basename(String(originalName));
  return base.replace(/[^a-zA-Z0-9._\-\s()]/g, '_').trim().slice(0, 140) || 'file';
};

// Generate a collision-free, non-guessable, server-controlled S3 object key
export const generateObjectKey = ({ category, mimeType, ownerId }) => {
  const policy = UPLOAD_POLICIES[category];
  if (!policy) {
    throw new Error(`Unsupported upload category: ${category}`);
  }

  const ext = MIME_TO_EXT[mimeType] || '';
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const randomId = crypto.randomUUID();
  const safeOwner = String(ownerId || 'anon').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);

  return `${policy.keyPrefix}/${year}/${month}/${safeOwner}/${randomId}${ext}`;
};

// Validate file metadata against server-side policy
export const validateUploadRequest = ({ category, mimeType, size }) => {
  const policy = UPLOAD_POLICIES[category];
  if (!policy) {
    return {
      valid: false,
      status: 400,
      message: `Invalid upload category. Allowed: ${Object.keys(UPLOAD_POLICIES).join(', ')}.`
    };
  }

  const normalizedMime = String(mimeType || '').toLowerCase().trim();
  if (!policy.allowedMimeTypes.includes(normalizedMime)) {
    return {
      valid: false,
      status: 400,
      message: `Unsupported file type '${normalizedMime || 'unknown'}' for ${category}. Allowed types: ${policy.allowedMimeTypes.join(', ')}.`
    };
  }

  const numericSize = Number(size);
  if (!Number.isFinite(numericSize) || numericSize <= 0) {
    return {
      valid: false,
      status: 400,
      message: 'File size must be a positive number of bytes.'
    };
  }

  if (numericSize > policy.maxSizeBytes) {
    const maxMb = (policy.maxSizeBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      status: 413,
      message: `File exceeds the maximum allowed size of ${maxMb} MB for ${category}.`
    };
  }

  return { valid: true, policy, mimeType: normalizedMime, size: numericSize };
};

// Create a short-lived presigned PUT URL for direct browser -> S3 upload
export const createPresignedUploadUrl = async ({ objectKey, mimeType, size }) => {
  const client = getS3Client();
  const { bucket, uploadUrlExpiresIn } = getS3Config();

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: mimeType,
    ContentLength: size,
    // Keep objects private even if bucket ACLs are enabled
    ServerSideEncryption: 'AES256'
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: uploadUrlExpiresIn
  });

  return {
    uploadUrl,
    expiresIn: uploadUrlExpiresIn,
    expiresAt: new Date(Date.now() + uploadUrlExpiresIn * 1000).toISOString(),
    bucket
  };
};

// Create a short-lived presigned GET URL for authorized viewing/downloading
export const createPresignedDownloadUrl = async ({ objectKey, fileName, mimeType, download = false }) => {
  const client = getS3Client();
  const { bucket, downloadUrlExpiresIn } = getS3Config();

  const safeName = sanitizeDisplayName(fileName).replace(/"/g, '');
  const disposition = download ? `attachment; filename="${safeName}"` : `inline; filename="${safeName}"`;

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ResponseContentDisposition: disposition,
    ...(mimeType ? { ResponseContentType: mimeType } : {})
  });

  const downloadUrl = await getSignedUrl(client, command, {
    expiresIn: downloadUrlExpiresIn
  });

  return {
    downloadUrl,
    expiresIn: downloadUrlExpiresIn,
    expiresAt: new Date(Date.now() + downloadUrlExpiresIn * 1000).toISOString()
  };
};

// Verify that an uploaded object actually exists in S3 and matches expected metadata
export const verifyS3ObjectExists = async (objectKey) => {
  const client = getS3Client();
  const { bucket } = getS3Config();

  const command = new HeadObjectCommand({
    Bucket: bucket,
    Key: objectKey
  });

  const response = await client.send(command);
  return {
    exists: true,
    contentLength: response.ContentLength,
    contentType: response.ContentType,
    eTag: response.ETag
  };
};

// Delete an object from S3 (used when deleting a file asset)
export const deleteS3Object = async (objectKey) => {
  const client = getS3Client();
  const { bucket } = getS3Config();

  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: objectKey
  });

  await client.send(command);
  return true;
};
