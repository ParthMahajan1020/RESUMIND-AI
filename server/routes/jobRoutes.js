import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getJobs,
  getJobById,
  searchJobs,
  addJobManual,
  matchJobWithResume,
} from '../controllers/jobController.js';

const router = express.Router();

router.use(protect);

router.get('/', getJobs);
router.get('/search', searchJobs);
router.get('/:id', getJobById);
router.post('/manual', addJobManual);
router.post('/:id/match', matchJobWithResume);

export default router;
