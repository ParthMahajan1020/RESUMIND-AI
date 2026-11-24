import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  generateAssessment,
  submitAssessment,
  getUserAssessments,
  getAssessmentById,
  getSkillsSummary,
} from '../controllers/skillAssessmentController.js';

const router = express.Router();

router.post('/generate', protect, generateAssessment);
router.post('/:id/submit', protect, submitAssessment);
router.get('/skills/summary', protect, getSkillsSummary);
router.get('/', protect, getUserAssessments);
router.get('/:id', protect, getAssessmentById);

export default router;
