import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getFeaturedEvents,
  getCategoriesSummary,
  getScheduleTimeline
} from '../controllers/eventController.js';
import {
  registerForEvent,
  cancelRegistration,
  getEventParticipants
} from '../controllers/registrationController.js';
import { protect, authorize, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (with optional user context for registration status)
router.get('/', optionalProtect, getEvents);
router.get('/featured', getFeaturedEvents);
router.get('/categories/summary', getCategoriesSummary);
router.get('/schedule/timeline', getScheduleTimeline);
router.get('/:id', optionalProtect, getEventById);

// Protected Management routes (Admin & Organizer)
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

// Registration & Participant routes attached to event ID
router.post('/:id/register', protect, registerForEvent);
router.delete('/:id/register', protect, cancelRegistration);
router.get('/:id/participants', protect, authorize('organizer', 'admin'), getEventParticipants);

export default router;
