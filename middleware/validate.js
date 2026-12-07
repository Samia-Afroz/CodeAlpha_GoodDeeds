const { validationResult } = require('express-validator');
const { deleteUpload, filePublicPath } = require('../utils/helpers');

// Runs after express-validator rules; responds 400 with the first message
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  // An image may already have been saved by multer - remove it
  if (req.file) deleteUpload(filePublicPath(req.file));

  const list = errors.array();
  return res.status(400).json({
    message: list[0].msg,
    errors: list.map((e) => ({ field: e.path, message: e.msg })),
  });
};

module.exports = validate;
