import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import uploadResumeFile from '../middleware/uploadMiddleware.js';
import {
  uploadResume,
  getResumeHistory,
  getResumeStats,
  deleteResume,
} from '../controllers/resumeController.js';

const router = express.Router();

router.post('/upload', protect, uploadResumeFile.single('resume'), uploadResume);
router.get('/history', protect, getResumeHistory);
router.get('/stats', protect, getResumeStats);
router.delete('/:id', protect, deleteResume);

export default router;
