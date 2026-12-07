const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const {
  asyncHandler, deleteUpload, filePublicPath, escapeRegex, httpError,
} = require('../utils/helpers');

const PUBLIC_FIELDS = 'name username avatar bio';

// Adds "isFollowing" to a list of users based on the current user
const withFollowFlag = (users, me) => {
  const myFollowing = new Set(me.following.map(String));
  return users.map((u) => ({
    ...(u.toJSON ? u.toJSON() : u),
    isFollowing: myFollowing.has(String(u._id)),
    isMe: String(u._id) === String(me._id),
  }));
};

// @route GET /api/users/search?q=   (private)
const searchUsers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [] });

  const regex = new RegExp(escapeRegex(q), 'i');
  const users = await User.find({ $or: [{ name: regex }, { username: regex }] })
    .select(PUBLIC_FIELDS)
    .limit(20);

  res.json({ users: withFollowFlag(users, req.user) });
});

// @route GET /api/users/suggestions   (private) - people you may know
const getSuggestions = asyncHandler(async (req, res) => {
  const exclude = [req.user._id, ...req.user.following];
  const users = await User.aggregate([
    { $match: { _id: { $nin: exclude } } },
    { $sample: { size: 5 } },
    { $project: { name: 1, username: 1, avatar: 1, bio: 1 } },
  ]);
  res.json({ users: withFollowFlag(users, req.user) });
});

// @route GET /api/users/:username   (private) - profile page data
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) throw httpError(404, 'User not found');

  const postsCount = await Post.countDocuments({ author: user._id });

  res.json({
    user: {
      ...user.toJSON(),
      followers: undefined,
      following: undefined,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      postsCount,
    },
    isFollowing: user.followers.some((id) => String(id) === String(req.user._id)),
    isMe: String(user._id) === String(req.user._id),
  });
});

// @route PUT /api/users/me   (private, multipart/form-data with optional "avatar")
const updateMe = asyncHandler(async (req, res) => {
  const user = req.user;
  const { name, bio, location, removeAvatar } = req.body;

  if (name !== undefined) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;

  if (req.file) {
    deleteUpload(user.avatar);
    user.avatar = filePublicPath(req.file);
  } else if (removeAvatar === 'true') {
    deleteUpload(user.avatar);
    user.avatar = '';
  }

  await user.save();
  res.json({ user });
});

// @route POST /api/users/:id/follow   (private) - toggles follow/unfollow
const toggleFollow = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (!mongoose.isValidObjectId(targetId)) throw httpError(404, 'User not found');
  if (String(targetId) === String(req.user._id)) throw httpError(400, 'You cannot follow yourself');

  const target = await User.findById(targetId);
  if (!target) throw httpError(404, 'User not found');

  const alreadyFollowing = target.followers.some((id) => String(id) === String(req.user._id));

  if (alreadyFollowing) {
    await User.updateOne({ _id: target._id }, { $pull: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $pull: { following: target._id } });
    await Notification.deleteMany({ type: 'follow', sender: req.user._id, recipient: target._id });
  } else {
    await User.updateOne({ _id: target._id }, { $addToSet: { followers: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } });
    await Notification.create({ type: 'follow', sender: req.user._id, recipient: target._id });
  }

  const updated = await User.findById(target._id).select('followers');
  res.json({ following: !alreadyFollowing, followersCount: updated.followers.length });
});

// @route GET /api/users/:id/followers   (private)
const getFollowers = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'User not found');
  const user = await User.findById(req.params.id).populate('followers', PUBLIC_FIELDS);
  if (!user) throw httpError(404, 'User not found');
  res.json({ users: withFollowFlag(user.followers, req.user) });
});

// @route GET /api/users/:id/following   (private)
const getFollowing = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'User not found');
  const user = await User.findById(req.params.id).populate('following', PUBLIC_FIELDS);
  if (!user) throw httpError(404, 'User not found');
  res.json({ users: withFollowFlag(user.following, req.user) });
});

module.exports = {
  searchUsers, getSuggestions, getProfile, updateMe, toggleFollow, getFollowers, getFollowing,
};
