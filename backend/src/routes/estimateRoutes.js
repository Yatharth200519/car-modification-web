import { Router } from 'express';
import { generatePdfSummary } from '../controllers/estimateController.js';

const router = Router();

router.post('/pdf-summary', generatePdfSummary);

export default router;
