import { Router } from 'express';
import { getLanguagesList, getTranslationBundle } from '../controllers/translationController.js';

const router = Router();

router.get('/languages', getLanguagesList);
router.get('/:lang', getTranslationBundle);

export default router;
