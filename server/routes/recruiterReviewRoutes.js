import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  analyzeWithRecruiterSimulation,
  getRecruiterReviews,
  getRecruiterReviewById,
  deleteRecruiterReview,
} from '../controllers/recruiterReviewController.js';

const router = express.Router();

router.use(protect);

router.post('/analyze', analyzeWithRecruiterSimulation);
router.get('/', getRecruiterReviews);
router.get('/:id', getRecruiterReviewById);
router.delete('/:id', deleteRecruiterReview);

export default router;
