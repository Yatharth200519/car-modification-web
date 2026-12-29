import { Router } from 'express';
import { saveBuild, getMyGarage, getBuildByShareCode, deleteBuild } from '../controllers/buildController.js';
import { requireAuth } from '../middleware/auth.js';
import { saveBuildValidators } from '../middleware/validators.js';

const router = Router();

// Protected endpoints
router.post('/', requireAuth, saveBuildValidators, saveBuild);
router.get('/my-garage', requireAuth, getMyGarage);
router.delete('/:id', requireAuth, deleteBuild);

// Public share link endpoint
router.get('/:shareCode', getBuildByShareCode);

export default router;
