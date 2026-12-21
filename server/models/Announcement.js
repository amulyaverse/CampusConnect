import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an announcement title'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters']
    },
    content: {
      type: String,
      required: [true, 'Please provide announcement content'],
      trim: true,
      maxlength: [5000, 'Content cannot exceed 5000 characters']
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: ['General', 'Academic', 'Event Update', 'Deadline', 'Society', 'Campus Alert'],
      default: 'General'
    },
    society: {
      type: String,
      trim: true,
      default: 'Campus Administration'
    },
    pinned: {
      type: Boolean,
      default: false
    },
    publishedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    attachments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FileAsset'
      }
    ]
  },
  {
    timestamps: true
  }
);

announcementSchema.index({ status: 1, pinned: -1, publishedAt: -1 });
announcementSchema.index({ category: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
