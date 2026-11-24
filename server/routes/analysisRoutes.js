import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  analyzeResume,
  getResumeAnalysis,
  getUserAnalyses,
  getAnalysisById,
  deleteAnalysis,
} from '../controllers/analysisController.js';

const router = express.Router();

router.get('/', protect, getUserAnalyses);
router.post('/resume/:id', protect, analyzeResume);
router.get('/resume/:id', protect, getResumeAnalysis);
router.get('/:id', protect, getAnalysisById);
router.delete('/:id', protect, deleteAnalysis);

export default router;
