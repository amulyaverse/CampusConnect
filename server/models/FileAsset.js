import mongoose from 'mongoose';

const fileAssetSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: [true, 'Original file name is required'],
      trim: true,
      maxlength: [160, 'File name cannot exceed 160 characters']
    },
    objectKey: {
      type: String,
      required: [true, 'S3 object key is required'],
      unique: true,
      trim: true
    },
    bucket: {
      type: String,
      required: [true, 'S3 bucket name is required'],
      trim: true
    },
    region: {
      type: String,
      required: [true, 'AWS region is required'],
      trim: true
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
      trim: true,
      lowercase: true
    },
    size: {
      type: Number,
      required: [true, 'File size in bytes is required'],
      min: [1, 'File size must be at least 1 byte']
    },
    category: {
      type: String,
      required: [true, 'Upload category is required'],
      enum: ['event-poster', 'event-resource', 'announcement-attachment']
    },
    visibility: {
      type: String,
      enum: ['campus', 'registered', 'staff-only'],
      default: 'campus'
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'deleted'],
      default: 'pending'
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null
    },
    announcement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Announcement',
      default: null
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader reference is required']
    },
    eTag: {
      type: String,
      default: ''
    },
    confirmedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

fileAssetSchema.index({ uploadedBy: 1, status: 1 });
fileAssetSchema.index({ event: 1, category: 1, status: 1 });
fileAssetSchema.index({ announcement: 1, status: 1 });
fileAssetSchema.index({ status: 1, createdAt: 1 });
// Automatically expire abandoned pending upload records after 24 hours
fileAssetSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 86400,
    partialFilterExpression: { status: 'pending' }
  }
);

// Never expose internal bucket/key unnecessarily in public API responses unless needed
fileAssetSchema.methods.toSafeJSON = function () {
  return {
    _id: this._id,
    originalName: this.originalName,
    mimeType: this.mimeType,
    size: this.size,
    category: this.category,
    visibility: this.visibility,
    status: this.status,
    event: this.event,
    announcement: this.announcement,
    uploadedBy: this.uploadedBy,
    confirmedAt: this.confirmedAt,
    createdAt: this.createdAt
  };
};

const FileAsset = mongoose.model('FileAsset', fileAssetSchema);
export default FileAsset;
