import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getVersions,
  getVersionById,
  createVersion,
  updateVersion,
  deleteVersion,
  aiImproveAction,
} from '../controllers/resumeStudioController.js';

const router = express.Router();

router.get('/versions', protect, getVersions);
router.post('/versions', protect, createVersion);
router.get('/versions/:id', protect, getVersionById);
router.put('/versions/:id', protect, updateVersion);
router.delete('/versions/:id', protect, deleteVersion);
router.post('/ai/improve', protect, aiImproveAction);

export default router;
