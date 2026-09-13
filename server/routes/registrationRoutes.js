import express from 'express';
import {
  getMyRegistrations,
  toggleCheckIn
} from '../controllers/registrationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my-registrations', protect, getMyRegistrations);
router.patch('/:id/checkin', protect, authorize('organizer', 'admin'), toggleCheckIn);

export default router;
