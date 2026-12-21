import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide an event description'],
      trim: true
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [250, 'Short description cannot exceed 250 characters']
    },
    category: {
      type: String,
      required: [true, 'Please select an event category'],
      enum: [
        'Hackathon',
        'Workshop',
        'Technical',
        'Cultural',
        'Sports',
        'Seminar',
        'Competition'
      ]
    },
    organizer: {
      type: String,
      required: [true, 'Please provide the organizer/society name'],
      trim: true
    },
    organizerContact: {
      type: String,
      trim: true,
      default: 'events@nsut.ac.in'
    },
    venue: {
      type: String,
      required: [true, 'Please specify the event venue'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Please provide the event date']
    },
    startTime: {
      type: String,
      required: [true, 'Please provide start time (e.g. 10:00 AM)'],
      trim: true
    },
    endTime: {
      type: String,
      required: [true, 'Please provide end time (e.g. 05:00 PM)'],
      trim: true
    },
    capacity: {
      type: Number,
      required: [true, 'Please specify total participant capacity'],
      min: [1, 'Capacity must be at least 1']
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0
    },
    bannerUrl: {
      type: String,
      default: ''
    },
    bannerAsset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null
    },
    resources: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FileAsset'
      }
    ],
    registrationDeadline: {
      type: Date,
      required: [true, 'Please provide the registration deadline']
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    status: {
      type: String,
      enum: ['published', 'draft', 'completed', 'cancelled'],
      default: 'published'
    },
    featured: {
      type: Boolean,
      default: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    prizes: {
      type: String,
      default: ''
    },
    rules: [
      {
        type: String,
        trim: true
      }
    ],
    scheduleHighlights: [
      {
        time: String,
        activity: String
      }
    ]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for remaining seats
eventSchema.virtual('seatsRemaining').get(function () {
  return Math.max(0, this.capacity - this.registeredCount);
});

// Virtual for registration status
eventSchema.virtual('isRegistrationOpen').get(function () {
  const now = new Date();
  const deadlinePassed = this.registrationDeadline && new Date(this.registrationDeadline) < now;
  const isFull = this.registeredCount >= this.capacity;
  const isCancelled = this.status === 'cancelled';
  const isCompleted = this.status === 'completed';

  return !deadlinePassed && !isFull && !isCancelled && !isCompleted;
});

// Indexes for high performance search and filtering
eventSchema.index({ title: 'text', description: 'text', organizer: 'text' });
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ status: 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;
