import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  startInterview,
  submitAnswer,
  completeInterview,
  getUserInterviews,
  getInterviewById,
  deleteInterview,
} from '../controllers/interviewController.js';

const router = express.Router();

router.post('/start', protect, startInterview);
router.post('/:id/answer', protect, submitAnswer);
router.post('/:id/complete', protect, completeInterview);
router.get('/', protect, getUserInterviews);
router.get('/:id', protect, getInterviewById);
router.delete('/:id', protect, deleteInterview);

export default router;
