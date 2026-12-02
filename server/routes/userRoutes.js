const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, getUserById, getUserPosts } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Specific routes MUST go before /:id
router.get('/me', protect, getUserProfile);
router.put('/me', protect, upload.single('avatar'), updateUserProfile);
router.get('/me/posts', protect, getUserPosts); 

// Dynamic routes go last
router.get('/:id', getUserById);

module.exports = router;