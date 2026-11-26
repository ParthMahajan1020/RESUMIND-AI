import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createCompanyResearch,
  createCompanyInterviewPrep,
  getCompanyIntelligenceList,
  getCompanyIntelligenceById,
  deleteCompanyIntelligence,
} from '../controllers/companyIntelligenceController.js';

const router = express.Router();

router.use(protect);

router.post('/research', createCompanyResearch);
router.post('/interview-prep', createCompanyInterviewPrep);
router.get('/', getCompanyIntelligenceList);
router.get('/:id', getCompanyIntelligenceById);
router.delete('/:id', deleteCompanyIntelligence);

export default router;
