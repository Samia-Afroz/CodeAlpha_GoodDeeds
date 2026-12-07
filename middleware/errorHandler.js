const multer = require('multer');
const { deleteUpload, filePublicPath } = require('../utils/helpers');

// Central error handler - always responds with JSON { message }
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  // Clean up an uploaded file if the request failed
  if (req.file) deleteUpload(filePublicPath(req.file));

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 5 MB)' : err.message;
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message)[0];
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Resource not found';
  } else if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} is already taken`;
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token, please log in again';
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired, please log in again';
  }

  if (status === 500) console.error(err);

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === 'development' && status === 500 ? { stack: err.stack } : {}),
  });
};

module.exports = errorHandler;
