import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createCoverLetter,
  createRecruiterOutreach,
  createApplicationEmail,
  createApplicationAnswer,
  tailorResumeForJob,
  getApplicationDocuments,
  getApplicationDocumentById,
  updateApplicationDocument,
  deleteApplicationDocument,
} from '../controllers/applicationAssistantController.js';

const router = express.Router();

router.use(protect);

router.post('/cover-letter', createCoverLetter);
router.post('/outreach', createRecruiterOutreach);
router.post('/email', createApplicationEmail);
router.post('/answer', createApplicationAnswer);
router.post('/tailor-resume', tailorResumeForJob);

// Document management (supports both /api/application-documents and /api/application-assistant/documents)
router.get('/', getApplicationDocuments);
router.get('/documents', getApplicationDocuments);
router.get('/:id', getApplicationDocumentById);
router.get('/documents/:id', getApplicationDocumentById);
router.put('/:id', updateApplicationDocument);
router.put('/documents/:id', updateApplicationDocument);
router.delete('/:id', deleteApplicationDocument);
router.delete('/documents/:id', deleteApplicationDocument);

export default router;
