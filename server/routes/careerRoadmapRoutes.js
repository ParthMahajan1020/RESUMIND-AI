import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  generateRoadmap,
  getUserRoadmaps,
  getRoadmapById,
  updateRoadmapProgress,
  updateRoadmapNotes,
  regenerateRoadmap,
  deleteRoadmap,
} from '../controllers/careerRoadmapController.js';

const router = express.Router();

router.post('/generate', protect, generateRoadmap);
router.get('/', protect, getUserRoadmaps);
router.get('/:id', protect, getRoadmapById);
router.put('/:id/progress', protect, updateRoadmapProgress);
router.put('/:id/notes', protect, updateRoadmapNotes);
router.post('/:id/regenerate', protect, regenerateRoadmap);
router.delete('/:id', protect, deleteRoadmap);

export default router;
