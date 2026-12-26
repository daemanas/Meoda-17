const mongoose = require('mongoose');
const User = require('../models/User');
const Game = require('../models/Game');
const FriendRequest = require('../models/FriendRequest');
const Notification = require('../models/Notification');
const GameSession = require('../models/GameSession');
const GameScore = require('../models/GameScore');
const ApiError = require('../utils/ApiError');
const { ok } = require('../utils/response');
const { uploadImage, deleteImage } = require('../services/uploadService');

const SETTING_ENUMS = {
  gameSettings: {
    gameSpeed: ['slow', 'normal', 'fast', 'ultra'],
    difficulty: ['easy', 'medium', 'hard', 'expert'],
  },
  visualSettings: {
    theme: ['light', 'dark', 'system'],
    animationSpeed: ['slow', 'normal', 'fast', 'off'],
  },
  privacySettings: {
    profileVisibility: ['public', 'friends', 'private'],
    onlineStatus: ['visible', 'friends', 'invisible'],
    gameHistory: ['public', 'friends', 'private'],
  },
};

function sanitizeSettings(current, incoming = {}) {
  const merged = JSON.parse(JSON.stringify(current || {}));
  for (const section of ['gameSettings', 'visualSettings', 'notificationSettings', 'privacySettings']) {
    if (!incoming[section] || typeof incoming[section] !== 'object') continue;
    merged[section] = merged[section] || {};
    const allowedEnums = SETTING_ENUMS[section] || {};
    for (const [key, value] of Object.entries(incoming[section])) {
      if (key in merged[section] || key in allowedEnums) {
        if (allowedEnums[key] && !allowedEnums[key].includes(value)) continue;
        if (typeof merged[section][key] === 'number') {
          const num = Number(value);
          if (Number.isFinite(num)) merged[section][key] = Math.min(100, Math.max(0, num));
        } else if (typeof merged[section][key] === 'boolean') {
          merged[section][key] = Boolean(value);
        } else {
          merged[section][key] = value;
        }
      }
    }
  }
  return merged;
}

const updateProfile = async (req, res) => {
  const { username, bio, location, phone } = req.body;
  const user = req.user;

  if (username && username !== user.username) {
    const exists = await User.findOne({ username, _id: { $ne: user._id } });
    if (exists) throw ApiError.conflict('Username is already taken');
    user.username = username;
  }
  if (bio !== undefined) user.bio = bio || '';
  if (location !== undefined) user.location = location || '';
  if (phone !== undefined) user.phone = phone || '';

  await user.save();
  return ok(res, { user: user.toJSON() }, 'Profile updated');
};

const updateSettings = async (req, res) => {
  req.user.settings = sanitizeSettings(req.user.settings, req.body);
  await req.user.save();
  return ok(res, { settings: req.user.settings }, 'Settings saved');
};

const uploadAvatar = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Please choose an image to upload');
  const { url, publicId } = await uploadImage(req.file, { folder: 'meoda17/avatars' });
  if (req.user.avatar?.publicId) await deleteImage(req.user.avatar.publicId);
  req.user.avatar = { url, publicId };
  await req.user.save();
  return ok(res, { avatar: req.user.avatar }, 'Profile photo updated');
};

const deleteAccount = async (req, res) => {
  const userId = req.user._id;
  if (req.user.avatar?.publicId) await deleteImage(req.user.avatar.publicId);

  await Promise.all([
    FriendRequest.deleteMany({ $or: [{ from: userId }, { to: userId }] }),
    Notification.deleteMany({ user: userId }),
    GameSession.deleteMany({ user: userId }),
    GameScore.deleteMany({ user: userId }),
    User.updateMany({ friends: userId }, { $pull: { friends: userId } }),
  ]);
  await User.deleteOne({ _id: userId });

  return ok(res, null, 'Account deleted');
};

const publicProfile = async (req, res) => {
  const user = await User.findOne({ username: req.params.username })
    .select('username avatar bio location stats createdAt')
    .lean();
  if (!user) throw ApiError.notFound('Player not found');
  return ok(res, { user });
};

const toggleFavorite = async (req, res) => {
  const { gameId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(gameId)) throw ApiError.badRequest('Invalid game ID');
  const game = await Game.findOne({ _id: gameId, status: 'published', enabled: true, isArchived: false }).select('_id');
  if (!game) throw ApiError.notFound('Game not found');

  const exists = (req.user.favoriteGames || []).some((id) => String(id) === String(gameId));
  if (exists) {
    await User.updateOne({ _id: req.user._id }, { $pull: { favoriteGames: game._id } });
  } else {
    await User.updateOne({ _id: req.user._id }, { $addToSet: { favoriteGames: game._id } });
  }
  const updated = await User.findById(req.user._id).select('favoriteGames').lean();
  return ok(
    res,
    { favorited: !exists, favoriteGames: updated?.favoriteGames || [] },
    !exists ? 'Added to favorites' : 'Removed from favorites'
  );
};

const myStats = async (req, res) => {
  const [sessions, bestScores, populatedUser, board] = await Promise.all([
    GameSession.find({ user: req.user._id, status: 'finished' })
      .sort({ finishedAt: -1 })
      .limit(10)
      .populate('game', 'name slug thumbnail')
      .lean(),
    GameScore.aggregate([
      { $match: { user: req.user._id } },
      { $sort: { score: -1 } },
      {
        $group: {
          _id: '$game',
          best: { $first: '$score' },
          plays: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'games',
          localField: '_id',
          foreignField: '_id',
          as: 'game',
          pipeline: [{ $project: { name: 1, slug: 1, thumbnail: 1 } }],
        },
      },
      { $unwind: '$game' },
      { $sort: { best: -1 } },
      { $limit: 10 },
    ]),
    User.findById(req.user._id)
      .select('favoriteGames')
      .populate({
        path: 'favoriteGames',
        match: { status: 'published', enabled: true, isArchived: false },
        select: 'name slug shortDescription category thumbnail icon orientation supportedPlayers featured stats',
        populate: { path: 'category', select: 'name slug color' },
      })
      .lean(),
    GameScore.aggregate([
      { $sort: { score: -1 } },
      { $group: { _id: { user: '$user', game: '$game' }, best: { $first: '$score' } } },
      { $group: { _id: '$_id.user', totalScore: { $sum: '$best' } } },
      { $sort: { totalScore: -1 } },
    ]),
  ]);

  const rankIndex = board.findIndex((row) => String(row._id) === String(req.user._id));
  const totalScore = rankIndex >= 0 ? board[rankIndex].totalScore : 0;

  return ok(res, {
    stats: req.user.stats,
    recentSessions: sessions,
    bestScores,
    favoriteGames: populatedUser?.favoriteGames || [],
    leaderboardPosition: rankIndex >= 0 ? rankIndex + 1 : null,
    totalScore,
  });
};

module.exports = {
  updateProfile,
  updateSettings,
  uploadAvatar,
  deleteAccount,
  publicProfile,
  myStats,
  toggleFavorite,
  sanitizeSettings,
};
