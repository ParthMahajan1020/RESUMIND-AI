import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  saveJob,
  getSavedJobs,
  removeSavedJob,
} from '../controllers/savedJobController.js';

const router = express.Router();

router.use(protect);

router.post('/:jobId', saveJob);
router.get('/', getSavedJobs);
router.delete('/:jobId', removeSavedJob);

export default router;
