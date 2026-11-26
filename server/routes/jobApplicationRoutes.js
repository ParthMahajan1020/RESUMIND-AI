import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createJobApplication,
  getJobApplications,
  getJobApplicationById,
  updateJobApplication,
  updateApplicationStatus,
  deleteJobApplication,
  getApplicationAnalytics,
  getApplicationReminders,
} from '../controllers/jobApplicationController.js';

const router = express.Router();

router.use(protect);

router.post('/', createJobApplication);
router.get('/', getJobApplications);
router.get('/analytics', getApplicationAnalytics);
router.get('/reminders', getApplicationReminders);
router.get('/:id', getJobApplicationById);
router.put('/:id', updateJobApplication);
router.patch('/:id/status', updateApplicationStatus);
router.delete('/:id', deleteJobApplication);

export default router;
