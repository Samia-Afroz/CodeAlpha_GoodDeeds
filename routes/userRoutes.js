const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const {
  searchUsers, getSuggestions, getProfile, updateMe, toggleFollow, getFollowers, getFollowing,
} = require('../controllers/userController');

const router = express.Router();

router.use(protect); // every user route needs login

// Specific paths first, then "/:username"
router.get('/search', searchUsers);
router.get('/suggestions', getSuggestions);

router.put(
  '/me',
  uploadAvatar, // multer must run first so req.body is filled for multipart forms
  [
    body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('bio').optional().trim().isLength({ max: 200 }).withMessage('Bio cannot exceed 200 characters'),
    body('location').optional().trim().isLength({ max: 60 }).withMessage('Location cannot exceed 60 characters'),
  ],
  validate,
  updateMe
);

router.post('/:id/follow', toggleFollow);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);
router.get('/:username', getProfile);

module.exports = router;
