const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// Wraps async route handlers so thrown errors reach the error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Delete a locally uploaded file such as "/uploads/posts/abc.jpg"
const deleteUpload = (publicPath) => {
  if (!publicPath || !publicPath.startsWith('/uploads/')) return;
  const filePath = path.join(__dirname, '..', publicPath);
  fs.unlink(filePath, () => {}); // ignore "file not found"
};

// Convert a multer file object into its public URL path
const filePublicPath = (file) => (file ? `/uploads/${path.basename(file.destination)}/${file.filename}` : '');

// Escape user text before using it inside a RegExp (prevents regex injection)
const escapeRegex = (text = '') => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Create an error with an HTTP status code
const httpError = (status, message) => {
  const err = new Error(message);
  err.statusCode = status;
  return err;
};

module.exports = { asyncHandler, generateToken, deleteUpload, filePublicPath, escapeRegex, httpError };
