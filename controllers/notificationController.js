const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { asyncHandler, httpError } = require('../utils/helpers');

// @route GET /api/notifications   (private)
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('sender', 'name username avatar')
    .populate('post', 'text image');

  // Drop notifications whose sender was deleted
  res.json({ notifications: notifications.filter((n) => n.sender) });
});

// @route GET /api/notifications/unread-count   (private)
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, read: false });
  res.json({ count });
});

// @route PUT /api/notifications/read-all   (private)
const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
  res.json({ message: 'All notifications marked as read' });
});

// @route PUT /api/notifications/:id/read   (private)
const markRead = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Notification not found');
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { read: true },
    { new: true }
  );
  if (!n) throw httpError(404, 'Notification not found');
  res.json({ notification: n });
});

module.exports = { getNotifications, getUnreadCount, markAllRead, markRead };
