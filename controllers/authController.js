const User = require('../models/User');
const { asyncHandler, generateToken, httpError } = require('../utils/helpers');

// @route POST /api/auth/register   (public)
const register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;

  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) {
    throw httpError(400, exists.email === email ? 'Email is already registered' : 'Username is already taken');
  }

  const user = await User.create({ name, username, email, password });
  res.status(201).json({ token: generateToken(user._id), user });
});

// @route POST /api/auth/login   (public)  body: { identifier (email or username), password }
const login = asyncHandler(async (req, res) => {
  const identifier = req.body.identifier.toLowerCase().trim();
  const { password } = req.body;

  const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw httpError(401, 'Invalid email/username or password');
  }

  res.json({ token: generateToken(user._id), user });
});

// @route GET /api/auth/me   (private)
const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { register, login, getMe };
