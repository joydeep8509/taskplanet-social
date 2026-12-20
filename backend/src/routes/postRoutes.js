import { Router } from 'express';
import {
  getPosts,
  createPost,
  toggleLike,
  addComment,
  editComment,
  deleteComment,
  sharePost,
  deletePost,
} from '../controllers/postController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', optionalAuth, getPosts);
router.post('/', protect, uploadImage.single('image'), createPost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);
router.patch('/:id/comment/:commentId', protect, editComment);
router.delete('/:id/comment/:commentId', protect, deleteComment);
router.post('/:id/share', optionalAuth, sharePost);
router.delete('/:id', protect, deletePost);

export default router;
