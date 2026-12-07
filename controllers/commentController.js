const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { asyncHandler, httpError } = require('../utils/helpers');

const AUTHOR_FIELDS = 'name username avatar';

const formatComment = (comment, userId, postAuthorId) => {
  const obj = comment.toObject();
  delete obj.__v;
  const isAuthor = String(obj.author._id || obj.author) === String(userId);
  return {
    ...obj,
    isOwner: isAuthor,
    canDelete: isAuthor || String(postAuthorId) === String(userId),
  };
};

// @route GET /api/posts/:postId/comments   (private)
const getComments = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.isValidObjectId(postId)) throw httpError(404, 'Post not found');
  const post = await Post.findById(postId).select('author');
  if (!post) throw httpError(404, 'Post not found');

  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: 1 })
    .populate('author', AUTHOR_FIELDS);

  res.json({ comments: comments.map((c) => formatComment(c, req.user._id, post.author)) });
});

// @route POST /api/posts/:postId/comments   (private) body: { text }
const addComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.isValidObjectId(postId)) throw httpError(404, 'Post not found');
  const post = await Post.findById(postId).select('author');
  if (!post) throw httpError(404, 'Post not found');

  const comment = await Comment.create({ post: postId, author: req.user._id, text: req.body.text });
  const updated = await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } }, { new: true, timestamps: false });

  if (String(post.author) !== String(req.user._id)) {
    await Notification.create({ type: 'comment', sender: req.user._id, recipient: post.author, post: postId });
  }

  await comment.populate('author', AUTHOR_FIELDS);
  res.status(201).json({
    comment: formatComment(comment, req.user._id, post.author),
    commentsCount: updated.commentsCount,
  });
});

// @route DELETE /api/comments/:id   (private) - comment author or post author
const deleteComment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Comment not found');
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw httpError(404, 'Comment not found');

  const post = await Post.findById(comment.post).select('author commentsCount');
  const isCommentAuthor = String(comment.author) === String(req.user._id);
  const isPostAuthor = post && String(post.author) === String(req.user._id);
  if (!isCommentAuthor && !isPostAuthor) throw httpError(403, 'Not allowed to delete this comment');

  await comment.deleteOne();
  let commentsCount = 0;
  if (post) {
    const updated = await Post.findByIdAndUpdate(
      post._id,
      { $inc: { commentsCount: -1 } },
      { new: true, timestamps: false }
    );
    commentsCount = Math.max(updated.commentsCount, 0);
  }
  res.json({ message: 'Comment deleted', id: comment._id, commentsCount });
});

module.exports = { getComments, addComment, deleteComment };
