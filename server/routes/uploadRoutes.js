import express from 'express';
import {
  getUploadConfig,
  requestPresignedUpload,
  confirmUpload,
  getPresignedDownload,
  listUploads,
  deleteUpload
} from '../controllers/uploadController.js';
import { protect, authorize, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Non-sensitive config so frontend can validate & show accurate status
router.get('/config', getUploadConfig);

// Organizer / Admin upload lifecycle
router.post('/presigned-url', protect, authorize('organizer', 'admin'), requestPresignedUpload);
router.post('/confirm', protect, authorize('organizer', 'admin'), confirmUpload);
router.get('/', protect, authorize('organizer', 'admin'), listUploads);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteUpload);

// Authorized download URL (enforces campus/registered/staff-only rules inside controller)
router.get('/:id/download', optionalProtect, getPresignedDownload);

export default router;
