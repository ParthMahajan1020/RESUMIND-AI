import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import uploadResumeFile from '../middleware/uploadMiddleware.js';
import {
  uploadResume,
  getResumeHistory,
  getResumeById,
  downloadResumeFile,
  getResumeStats,
  deleteResume,
} from '../controllers/resumeController.js';
import {
  analyzeResume,
  getResumeAnalysis,
} from '../controllers/analysisController.js';

const router = express.Router();

router.post('/upload', protect, uploadResumeFile.single('resume'), uploadResume);
router.get('/history', protect, getResumeHistory);
router.get('/stats', protect, getResumeStats);
router.get('/', protect, getResumeHistory);
router.get('/:id/download', protect, downloadResumeFile);
router.get('/:id/analysis', protect, getResumeAnalysis);
router.post('/:id/analyze', protect, analyzeResume);
router.get('/:id', protect, getResumeById);
router.delete('/:id', protect, deleteResume);

export default router;
