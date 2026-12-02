const express = require('express');
const router = express.Router();
const { createPost, getPosts, getPostById, updatePost, deletePost, toggleLike } = require('../controllers/postController');
const { addComment, getComments } = require('../controllers/commentController');
const { protect, admin ,optionalAuth} = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(optionalAuth, getPosts) 
  .post(protect, upload.single('image'), createPost);

router.route('/:id')
  .get(optionalAuth, getPostById)
  .put(protect, upload.single('image'), updatePost)
  .delete(protect, deletePost);

router.post('/:id/like', protect, toggleLike);

router.route('/:id/comments')
  .get(optionalAuth, getComments)
  .post(protect, addComment);

module.exports = router;