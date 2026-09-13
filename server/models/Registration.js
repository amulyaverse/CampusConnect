import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required']
    },
    ticketId: {
      type: String,
      unique: true,
      required: true
    },
    status: {
      type: String,
      enum: ['registered', 'cancelled'],
      default: 'registered'
    },
    registeredAt: {
      type: Date,
      default: Date.now
    },
    checkedIn: {
      type: Boolean,
      default: false
    },
    checkedInAt: {
      type: Date
    },
    customNotes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// CRITICAL: Database-level uniqueness constraint to prevent duplicate registrations
registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1, status: 1 });
registrationSchema.index({ user: 1, status: 1 });

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
