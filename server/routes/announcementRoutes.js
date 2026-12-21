import express from 'express';
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);
router.post('/', protect, authorize('organizer', 'admin'), createAnnouncement);
router.put('/:id', protect, authorize('organizer', 'admin'), updateAnnouncement);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteAnnouncement);

export default router;
