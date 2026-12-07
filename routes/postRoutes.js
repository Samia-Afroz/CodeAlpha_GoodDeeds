const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { uploadPostImage } = require('../middleware/upload');
const { CATEGORIES } = require('../config/constants');
const {
  getPosts, getPost, createPost, updatePost, deletePost, toggleLike, getLikes,
} = require('../controllers/postController');
const { getComments, addComment } = require('../controllers/commentController');

const router = express.Router();

router.use(protect);

const textRule = (optional) => {
  const chain = body('text');
  return (optional ? chain.optional() : chain)
    .trim()
    .notEmpty()
    .withMessage('Please write something about your good deed')
    .isLength({ max: 1000 })
    .withMessage('Post cannot exceed 1000 characters');
};

const categoryRule = (optional) => {
  const chain = body('category');
  return (optional ? chain.optional() : chain).isIn(CATEGORIES).withMessage('Please choose a valid category');
};

router
  .route('/')
  .get(getPosts)
  .post(uploadPostImage, [textRule(false), categoryRule(false)], validate, createPost);

router
  .route('/:id')
  .get(getPost)
  .put(uploadPostImage, [textRule(true), categoryRule(true)], validate, updatePost)
  .delete(deletePost);

router.post('/:id/like', toggleLike);
router.get('/:id/likes', getLikes);

router
  .route('/:postId/comments')
  .get(getComments)
  .post(
    [
      body('text')
        .trim()
        .notEmpty()
        .withMessage('Comment cannot be empty')
        .isLength({ max: 500 })
        .withMessage('Comment cannot exceed 500 characters'),
    ],
    validate,
    addComment
  );

module.exports = router;
