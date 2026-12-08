const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { ok, paginated } = require('../utils/response');
const { getPagination, buildMeta } = require('../utils/pagination');

const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 50 });
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.read = false;

  const [items, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);

  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: { ...buildMeta({ page, limit }, total), unread },
  });
};

const unreadCount = async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, read: false });
  return ok(res, { count });
};

const markRead = async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notification) throw ApiError.notFound('Notification not found');
  return ok(res, { notification }, 'Marked as read');
};

const markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  return ok(res, null, 'All notifications marked as read');
};

const remove = async (req, res) => {
  await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  return ok(res, null, 'Notification removed');
};

module.exports = { list, unreadCount, markRead, markAllRead, remove };
