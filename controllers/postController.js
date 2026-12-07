const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { CATEGORIES } = require('../config/constants');
const {
  asyncHandler, deleteUpload, filePublicPath, escapeRegex, httpError,
} = require('../utils/helpers');

const AUTHOR_FIELDS = 'name username avatar';

// Shape a post for the frontend: counts + flags for the current user
const formatPost = (post, userId) => {
  const obj = post.toObject();
  const likedBy = obj.likes.map(String);
  delete obj.likes;
  delete obj.__v;
  return {
    ...obj,
    likesCount: likedBy.length,
    isLiked: likedBy.includes(String(userId)),
    isOwner: String(obj.author._id || obj.author) === String(userId),
  };
};

const findPostOr404 = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, 'Post not found');
  const post = await Post.findById(id);
  if (!post) throw httpError(404, 'Post not found');
  return post;
};

// @route GET /api/posts   (private)
// query: feed=all|following, category, q (search text), author (user id), page, limit
const getPosts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const filter = {};

  if (req.query.feed === 'following') {
    filter.author = { $in: [...req.user.following, req.user._id] };
  }
  if (req.query.author) {
    if (!mongoose.isValidObjectId(req.query.author)) return res.json({ posts: [], page, hasMore: false, total: 0 });
    filter.author = req.query.author;
  }
  if (req.query.category && CATEGORIES.includes(req.query.category)) {
    filter.category = req.query.category;
  }
  if (req.query.q && req.query.q.trim()) {
    filter.text = new RegExp(escapeRegex(req.query.q.trim()), 'i');
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', AUTHOR_FIELDS),
    Post.countDocuments(filter),
  ]);

  res.json({
    posts: posts.map((p) => formatPost(p, req.user._id)),
    page,
    total,
    hasMore: page * limit < total,
  });
});

// @route GET /api/posts/:id   (private)
const getPost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id);
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ post: formatPost(post, req.user._id) });
});

// @route POST /api/posts   (private, multipart/form-data: text, category, image?)
const createPost = asyncHandler(async (req, res) => {
  const post = await Post.create({
    author: req.user._id,
    text: req.body.text,
    category: req.body.category,
    image: filePublicPath(req.file),
  });
  await post.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ post: formatPost(post, req.user._id) });
});

// @route PUT /api/posts/:id   (private, owner only; multipart: text?, category?, image?, removeImage?)
const updatePost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id);
  if (String(post.author) !== String(req.user._id)) throw httpError(403, 'You can only edit your own posts');

  if (req.body.text !== undefined) post.text = req.body.text;
  if (req.body.category !== undefined) post.category = req.body.category;

  if (req.file) {
    deleteUpload(post.image);
    post.image = filePublicPath(req.file);
  } else if (req.body.removeImage === 'true') {
    deleteUpload(post.image);
    post.image = '';
  }

  await post.save();
  await post.populate('author', AUTHOR_FIELDS);
  res.json({ post: formatPost(post, req.user._id) });
});

// @route DELETE /api/posts/:id   (private, owner only)
const deletePost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id);
  if (String(post.author) !== String(req.user._id)) throw httpError(403, 'You can only delete your own posts');

  deleteUpload(post.image);
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    Notification.deleteMany({ post: post._id }),
    post.deleteOne(),
  ]);
  res.json({ message: 'Post deleted', id: post._id });
});

// @route POST /api/posts/:id/like   (private) - toggles like/unlike
const toggleLike = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id);
  const me = req.user._id;
  const liked = post.likes.some((id) => String(id) === String(me));
  const isOwnPost = String(post.author) === String(me);

  if (liked) {
    await Post.updateOne({ _id: post._id }, { $pull: { likes: me } }, { timestamps: false });
    await Notification.deleteMany({ type: 'like', sender: me, post: post._id });
  } else {
    await Post.updateOne({ _id: post._id }, { $addToSet: { likes: me } }, { timestamps: false });
    if (!isOwnPost) {
      await Notification.create({ type: 'like', sender: me, recipient: post.author, post: post._id });
    }
  }

  const updated = await Post.findById(post._id).select('likes');
  res.json({ liked: !liked, likesCount: updated.likes.length });
});

// @route GET /api/posts/:id/likes   (private) - who liked a post
const getLikes = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id);
  await post.populate('likes', 'name username avatar bio');
  const myFollowing = new Set(req.user.following.map(String));
  res.json({
    users: post.likes.map((u) => ({
      ...u.toJSON(),
      isFollowing: myFollowing.has(String(u._id)),
      isMe: String(u._id) === String(req.user._id),
    })),
  });
});

module.exports = {
  getPosts, getPost, createPost, updatePost, deletePost, toggleLike, getLikes,
};
