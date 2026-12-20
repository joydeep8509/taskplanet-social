import { Router } from 'express';
import {
  signup,
  login,
  getMe,
  getSuggestedUsers,
  toggleFollow,
} from '../controllers/authController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/suggested', optionalAuth, getSuggestedUsers);
router.post('/follow/:userId', protect, toggleFollow);

export default router;
