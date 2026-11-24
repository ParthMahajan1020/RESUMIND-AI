import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createJobMatch,
  getJobMatches,
  getJobMatchById,
  deleteJobMatch,
} from '../controllers/jobMatchController.js';

const router = express.Router();

router.post('/', protect, createJobMatch);
router.get('/', protect, getJobMatches);
router.get('/:id', protect, getJobMatchById);
router.delete('/:id', protect, deleteJobMatch);

export default router;
