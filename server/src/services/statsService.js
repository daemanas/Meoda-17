const User = require('../models/User');
const Game = require('../models/Game');
const GameSession = require('../models/GameSession');
const GameScore = require('../models/GameScore');
const AdminActivityLog = require('../models/AdminActivityLog');
const ContactMessage = require('../models/ContactMessage');
const online = require('./onlineService');

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysAgo(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

function fillSeries(rows, days) {
  const map = new Map(rows.map((r) => [r._id, r.count]));
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = daysAgo(i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: map.get(key) || 0 });
  }
  return out;
}

async function dashboard() {
  const since = daysAgo(13);
  const today = startOfToday();

  const [
    totalUsers,
    activeUsers,
    newUsersToday,
    gamesTotal,
    publishedGames,
    unpublishedGames,
    featuredGames,
    sessionsTotal,
    sessionsToday,
    activeSessions,
    scoresTotal,
    newMessages,
    recentUsers,
    recentActivity,
    recentSessions,
    topGames,
    userSeries,
    scoreSeries,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ status: 'active' }),
    User.countDocuments({ createdAt: { $gte: today } }),
    Game.countDocuments({ isArchived: false }),
    Game.countDocuments({ status: 'published', isArchived: false }),
    Game.countDocuments({ status: 'draft', isArchived: false }),
    Game.countDocuments({ featured: true, isArchived: false }),
    GameSession.countDocuments({}),
    GameSession.countDocuments({ createdAt: { $gte: today } }),
    GameSession.countDocuments({ status: 'active' }),
    GameScore.countDocuments({}),
    ContactMessage.countDocuments({ status: 'new' }),
    User.find({}).sort({ createdAt: -1 }).limit(6).select('username email avatar status createdAt').lean(),
    AdminActivityLog.find({}).sort({ createdAt: -1 }).limit(8).lean(),
    GameSession.find({ status: 'finished' })
      .sort({ finishedAt: -1 })
      .limit(6)
      .populate('user', 'username avatar')
      .populate('game', 'name slug thumbnail')
      .lean(),
    Game.find({ isArchived: false })
      .sort({ 'stats.plays': -1 })
      .limit(5)
      .select('name slug thumbnail stats')
      .lean(),
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    GameSession.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Game.aggregate([
      { $match: { isArchived: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'gamecategories',
          localField: '_id',
          foreignField: '_id',
          as: 'cat',
          pipeline: [{ $project: { name: 1, color: 1 } }],
        },
      },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          name: { $ifNull: ['$cat.name', 'Uncategorized'] },
          color: { $ifNull: ['$cat.color', '#6e4dff'] },
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  return {
    stats: {
      totalUsers,
      activeUsers,
      onlineUsers: online.count(),
      newUsersToday,
      gamesTotal,
      publishedGames,
      unpublishedGames,
      featuredGames,
      sessionsTotal,
      sessionsToday,
      activeSessions,
      scoresTotal,
      newMessages,
    },
    recentUsers,
    recentActivity,
    recentSessions,
    topGames,
    charts: {
      users: fillSeries(userSeries, 14),
      sessions: fillSeries(scoreSeries, 14),
      categories: categoryBreakdown,
    },
  };
}

module.exports = { dashboard };
