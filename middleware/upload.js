const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { httpError } = require('../utils/helpers');

const ALLOWED = /jpeg|jpg|png|gif|webp/;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

// folder = 'avatars' | 'posts'
const imageUpload = (folder) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads', folder)),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const extOk = ALLOWED.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = ALLOWED.test(file.mimetype);
    if (extOk && mimeOk) return cb(null, true);
    cb(httpError(400, 'Only image files (jpg, jpeg, png, gif, webp) are allowed'));
  };

  return multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } });
};

module.exports = {
  uploadAvatar: imageUpload('avatars').single('avatar'),
  uploadPostImage: imageUpload('posts').single('image'),
};
