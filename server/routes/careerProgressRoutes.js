import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getCareerOverview,
  getSkillProgress,
  getInterviewProgress,
  getCareerTimeline,
  getActionableRecommendations,
} from '../controllers/careerProgressController.js';

const router = express.Router();

router.get('/overview', protect, getCareerOverview);
router.get('/skills', protect, getSkillProgress);
router.get('/interviews', protect, getInterviewProgress);
router.get('/timeline', protect, getCareerTimeline);
router.get('/recommendations', protect, getActionableRecommendations);

export default router;
