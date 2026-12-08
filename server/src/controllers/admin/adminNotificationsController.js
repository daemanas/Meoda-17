const Notification = require('../../models/Notification');
const User = require('../../models/User');
const ContactMessage = require('../../models/ContactMessage');
const ApiError = require('../../utils/ApiError');
const { getPagination, buildMeta } = require('../../utils/pagination');
const { broadcastNotification, createNotification } = require('../../services/notificationService');
const emailService = require('../../services/emailService');
const { logAdminActivity } = require('../../services/activityService');

const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const [items, total] = await Promise.all([
    Notification.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username email')
      .lean(),
    Notification.countDocuments({}),
  ]);
  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: buildMeta({ page, limit }, total),
  });
};

const send = async (req, res) => {
  const { title, message, link = null, type = 'announcement', audience = 'all', userId, sendEmail } = req.body;

  let recipients;
  if (audience === 'user') {
    if (!userId) throw ApiError.badRequest('userId is required when audience is "user"');
    const user = await User.findById(userId).select('_id username email settings.notificationSettings.emailNotifications');
    if (!user) throw ApiError.notFound('User not found');
    recipients = [user];
  } else {
    recipients = await User.find({ status: 'active' }).select(
      '_id username email settings.notificationSettings.emailNotifications'
    );
  }

  if (!recipients.length) throw ApiError.badRequest('There are no recipients');

  if (audience === 'user') {
    await createNotification({
      user: recipients[0]._id,
      type,
      title,
      message,
      link,
      createdBy: req.admin._id,
    });
  } else {
    await broadcastNotification({
      users: recipients.map((u) => u._id),
      type,
      title,
      message,
      link,
      createdBy: req.admin._id,
    });
  }

  let emailed = 0;
  if (sendEmail) {
    const targets = recipients
      .filter((u) => u.settings?.notificationSettings?.emailNotifications)
      .map((u) => u.email);
    if (targets.length) {
      emailService
        .send({ to: targets.join(','), subject: title, html: `<p>${message}</p>`, text: message })
        .catch(() => {});
      emailed = targets.length;
    }
  }

  await logAdminActivity(req, {
    action: 'notification.send',
    targetType: audience === 'user' ? 'User' : 'Broadcast',
    targetId: audience === 'user' ? String(userId) : null,
    details: { title, recipients: recipients.length, emailed },
  });

  return res.status(201).json({
    success: true,
    message: `Notification sent to ${recipients.length} user(s)`,
    data: { recipients: recipients.length, emailed },
  });
};

const listMessages = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
  ]);
  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: buildMeta({ page, limit }, total),
  });
};

const updateMessage = async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status || 'read' },
    { new: true }
  );
  if (!message) throw ApiError.notFound('Message not found');
  await logAdminActivity(req, {
    action: 'message.update',
    targetType: 'ContactMessage',
    targetId: message.id,
    details: { status: message.status },
  });
  return res.status(200).json({ success: true, message: 'Message updated', data: message.toJSON() });
};

const deleteMessage = async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) throw ApiError.notFound('Message not found');
  await logAdminActivity(req, {
    action: 'message.delete',
    targetType: 'ContactMessage',
    targetId: req.params.id,
  });
  return res.status(200).json({ success: true, message: 'Message deleted', data: null });
};

module.exports = { list, send, listMessages, updateMessage, deleteMessage };
