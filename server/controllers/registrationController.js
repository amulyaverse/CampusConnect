import Registration from '../models/Registration.js';
import Event from '../models/Event.js';

// Helper to generate a professional unique ticket ID
const generateTicketId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomCode = '';
  for (let i = 0; i < 6; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CC-${new Date().getFullYear()}-${randomCode}`;
};

// @desc    Register current user for an event
// @route   POST /api/events/:id/register
// @access  Private (Student, Organizer, Admin)
export const registerForEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user._id;

    // 1. Fetch event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    // 2. Check if event is published
    if (event.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: `Cannot register for an event that is currently ${event.status}.`
      });
    }

    // 3. Check registration deadline
    const now = new Date();
    if (event.registrationDeadline && new Date(event.registrationDeadline) < now) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline for this event has passed.'
      });
    }

    // 4. Check if event has already ended
    if (new Date(event.date) < now) {
      return res.status(400).json({
        success: false,
        message: 'This event has already taken place.'
      });
    }

    // 5. Pre-check if user is already registered (fast check before atomic operation)
    const existingRegistration = await Registration.findOne({
      user: userId,
      event: eventId
    });

    if (existingRegistration && existingRegistration.status === 'registered') {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
        ticketId: existingRegistration.ticketId
      });
    }

    // 6. Concurrency-Safe Atomic Capacity Check & Increment
    // We increment registeredCount ONLY IF registeredCount < capacity
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        $expr: { $lt: ['$registeredCount', '$capacity'] }
      },
      {
        $inc: { registeredCount: 1 }
      },
      {
        new: true
      }
    );

    if (!updatedEvent) {
      return res.status(400).json({
        success: false,
        message: 'This event is full. No more seats available.'
      });
    }

    // 7. Create or reactivate registration record
    let registration;
    try {
      if (existingRegistration && existingRegistration.status === 'cancelled') {
        existingRegistration.status = 'registered';
        existingRegistration.registeredAt = new Date();
        registration = await existingRegistration.save();
      } else {
        const ticketId = generateTicketId();
        registration = await Registration.create({
          user: userId,
          event: eventId,
          ticketId,
          status: 'registered',
          registeredAt: new Date()
        });
      }
    } catch (insertErr) {
      // Rollback atomic count increment in case of database collision / index constraint
      await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

      if (insertErr.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'You are already registered for this event.'
        });
      }
      throw insertErr;
    }

    await registration.populate('event');
    await registration.populate('user', 'name email studentId department college');

    res.status(201).json({
      success: true,
      message: 'Successfully registered for event!',
      registration: {
        _id: registration._id,
        ticketId: registration.ticketId,
        event: registration.event,
        user: registration.user,
        registeredAt: registration.registeredAt,
        status: registration.status
      },
      seatsRemaining: updatedEvent.capacity - updatedEvent.registeredCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a user's registration
// @route   DELETE /api/events/:id/register
// @access  Private
export const cancelRegistration = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const userId = req.user._id;

    const registration = await Registration.findOne({
      user: userId,
      event: eventId,
      status: 'registered'
    });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'No active registration found for this event.'
      });
    }

    // Mark registration as cancelled or remove
    await Registration.findByIdAndDelete(registration._id);

    // Atomically decrement event registered count
    const updatedEvent = await Event.findByIdAndUpdate(
      eventId,
      { $inc: { registeredCount: -1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully.',
      seatsRemaining: updatedEvent ? updatedEvent.capacity - updatedEvent.registeredCount : 0
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for current logged in user
// @route   GET /api/users/me/registrations
// @access  Private
export const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      user: req.user._id,
      status: 'registered'
    })
      .sort({ registeredAt: -1 })
      .populate({
        path: 'event',
        select: 'title category date startTime endTime venue bannerUrl organizer status capacity registeredCount'
      });

    // Filter out any where event may have been deleted
    const validRegistrations = registrations.filter((r) => r.event != null);

    res.status(200).json({
      success: true,
      count: validRegistrations.length,
      registrations: validRegistrations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get participants for a specific event
// @route   GET /api/events/:id/participants
// @access  Private (Admin / Organizer)
export const getEventParticipants = async (req, res, next) => {
  try {
    const eventId = req.params.id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    const participants = await Registration.find({
      event: eventId,
      status: 'registered'
    })
      .sort({ registeredAt: -1 })
      .populate('user', 'name email studentId department college phone');

    res.status(200).json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        category: event.category,
        capacity: event.capacity,
        registeredCount: event.registeredCount,
        date: event.date,
        venue: event.venue
      },
      count: participants.length,
      participants
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle check-in status of a participant
// @route   PATCH /api/registrations/:id/checkin
// @access  Private (Admin / Organizer)
export const toggleCheckIn = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('user', 'name email');

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration record not found.'
      });
    }

    registration.checkedIn = !registration.checkedIn;
    registration.checkedInAt = registration.checkedIn ? new Date() : null;
    await registration.save();

    res.status(200).json({
      success: true,
      message: `Participant ${registration.checkedIn ? 'checked in' : 'marked as not checked in'}.`,
      registration
    });
  } catch (error) {
    next(error);
  }
};
