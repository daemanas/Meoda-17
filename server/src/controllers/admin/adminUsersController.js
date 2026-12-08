const User = require('../../models/User');
const GameSession = require('../../models/GameSession');
const GameScore = require('../../models/GameScore');
const FriendRequest = require('../../models/FriendRequest');
const ApiError = require('../../utils/ApiError');
const { getPagination, buildMeta } = require('../../utils/pagination');
const { logAdminActivity } = require('../../services/activityService');

const escapeRegex = (v = '') => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ username: rx }, { email: rx }, { phone: rx }];
  }
  if (req.query.verified === 'true') filter.emailVerified = true;
  if (req.query.verified === 'false') filter.emailVerified = false;

  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('username email phone status emailVerified avatar stats lastLoginAt createdAt')
      .lean(),
    User.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: buildMeta({ page, limit }, total),
  });
};

const getOne = async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) throw ApiError.notFound('User not found');
  const [friendCount, sessions, scores] = await Promise.all([
    FriendRequest.countDocuments({
      $or: [{ from: user._id }, { to: user._id }],
      status: 'accepted',
    }),
    GameSession.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('game', 'name slug thumbnail')
      .lean(),
    GameScore.find({ user: user._id })
      .sort({ score: -1 })
      .limit(10)
      .populate('game', 'name slug thumbnail')
      .lean(),
  ]);
  return res.status(200).json({
    success: true,
    message: 'OK',
    data: { user, friendCount, sessions, scores },
  });
};

const update = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  const { username, email, bio, location, status, emailVerified } = req.body;

  if (username && username !== user.username) {
    if (await User.exists({ username, _id: { $ne: user._id } })) {
      throw ApiError.conflict('Username is already taken');
    }
    user.username = username;
  }
  if (email && email.toLowerCase() !== user.email) {
    if (await User.exists({ email: email.toLowerCase(), _id: { $ne: user._id } })) {
      throw ApiError.conflict('Email is already in use');
    }
    user.email = email.toLowerCase();
  }
  if (bio !== undefined) user.bio = bio || '';
  if (location !== undefined) user.location = location || '';
  if (status) user.status = status;
  if (emailVerified !== undefined) user.emailVerified = emailVerified;

  await user.save();
  await logAdminActivity(req, {
    action: 'user.update',
    targetType: 'User',
    targetId: user.id,
    details: { username: user.username, status: user.status },
  });

  return res.status(200).json({ success: true, message: 'User updated', data: user.toJSON() });
};

const setStatus = async (req, res) => {
  const { status } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  await logAdminActivity(req, {
    action: 'user.status',
    targetType: 'User',
    targetId: user.id,
    details: { status },
  });
  return res.status(200).json({ success: true, message: `User ${status}`, data: user.toJSON() });
};

const history = async (req, res) => {
  const [sessions, scores] = await Promise.all([
    GameSession.find({ user: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('game', 'name slug thumbnail')
      .lean(),
    GameScore.find({ user: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('game', 'name slug thumbnail')
      .lean(),
  ]);
  return res.status(200).json({ success: true, message: 'OK', data: { sessions, scores } });
};

module.exports = { list, getOne, update, setStatus, history };
