const express = require('express');
const { protect } = require('../middleware/auth');
const { deleteComment } = require('../controllers/commentController');

const router = express.Router();

// Listing and creating comments live under /api/posts/:postId/comments
router.delete('/:id', protect, deleteComment);

module.exports = router;
