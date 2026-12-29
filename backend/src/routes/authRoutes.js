import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/security.js';
import { registerValidators, loginValidators } from '../middleware/validators.js';

const router = Router();

router.post('/register', authRateLimiter, registerValidators, register);
router.post('/login', authRateLimiter, loginValidators, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);

export default router;
