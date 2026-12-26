const mongoose = require('mongoose');
const Game = require('../models/Game');
const GameCategory = require('../models/GameCategory');
const GameSession = require('../models/GameSession');
const GameScore = require('../models/GameScore');
const User = require('../models/User');
const Banner = require('../models/Banner');
const WebsiteSettings = require('../models/WebsiteSettings');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { signGameToken } = require('../utils/tokens');

const PUBLIC_GAME = { status: 'published', enabled: true, isArchived: false };

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function gameCardSelect() {
  return 'name slug shortDescription category thumbnail icon orientation supportedPlayers featured displayOrder maxScore scoreMetric tags stats createdAt';
}

async function globalLeaderboard({ period = 'all', limit = 20 } = {}) {
  const match = {};
  if (period === 'week') {
    match.createdAt = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
  }
  return GameScore.aggregate([
    { $match: match },
    { $sort: { score: -1, createdAt: 1 } },
    { $group: { _id: { user: '$user', game: '$game' }, best: { $first: '$score' }, achievedAt: { $first: '$createdAt' } } },
    {
      $group: {
        _id: '$_id.user',
        totalScore: { $sum: '$best' },
        gamesRanked: { $sum: 1 },
        lastPlayedAt: { $max: '$achievedAt' },
      },
    },
    { $sort: { totalScore: -1, gamesRanked: -1 } },
    { $limit: Math.min(50, Math.max(1, Number(limit) || 20)) },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
        pipeline: [{ $match: { status: 'active' } }, { $project: { username: 1, avatar: 1, stats: 1 } }],
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        username: '$user.username',
        avatar: '$user.avatar',
        stats: '$user.stats',
        score: '$totalScore',
        gamesRanked: 1,
        achievedAt: '$lastPlayedAt',
      },
    },
  ]);
}

async function home() {
  const [settings, categories, featured, popular, recent, banners, topLeaderboard, totalGamesCount, totalPlayersCount, playsAgg] =
    await Promise.all([
      WebsiteSettings.getSingleton(),
      GameCategory.find({ isActive: true }).sort({ order: 1 }).lean(),
      Game.find({ ...PUBLIC_GAME, featured: true, showOnHome: true })
        .sort({ displayOrder: 1, 'stats.plays': -1 })
        .limit(8)
        .populate('category', 'name slug color')
        .lean(),
      Game.find({ ...PUBLIC_GAME, showOnHome: true })
        .sort({ 'stats.plays': -1, createdAt: -1 })
        .limit(8)
        .populate('category', 'name slug color')
        .lean(),
      Game.find({ ...PUBLIC_GAME, showOnHome: true })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('category', 'name slug color')
        .lean(),
      Banner.find({ section: 'home', isActive: true }).sort({ order: 1 }).lean(),
      globalLeaderboard({ limit: 6 }),
      Game.countDocuments({ ...PUBLIC_GAME }),
      User.countDocuments({ status: 'active' }),
      Game.aggregate([{ $match: { isArchived: false } }, { $group: { _id: null, total: { $sum: '$stats.plays' } } }]),
    ]);

  return {
    settings,
    categories,
    featured,
    popular,
    recent,
    banners,
    leaderboard: topLeaderboard,
    highlights: {
      totalGames: totalGamesCount,
      totalPlayers: totalPlayersCount,
      totalPlays: playsAgg[0]?.total || 0,
    },
  };
}

async function list(query = {}) {
  const { page, limit, skip } = getPagination(query, { defaultLimit: 12, maxLimit: 60 });
  const filter = { ...PUBLIC_GAME, showInLibrary: true };

  if (query.search) {
    const rx = new RegExp(escapeRegex(String(query.search).trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { tags: rx }];
  }

  if (query.category) {
    const category = await GameCategory.findOne({ slug: query.category }).select('_id');
    if (!category) return { items: [], meta: buildMeta({ page, limit }, 0) };
    filter.category = category._id;
  }

  if (query.featured === 'true') filter.featured = true;

  let sort = { displayOrder: 1, 'stats.plays': -1 };
  if (query.sort === 'popular') sort = { 'stats.plays': -1, createdAt: -1 };
  if (query.sort === 'newest') sort = { createdAt: -1 };
  if (query.sort === 'name') sort = { name: 1 };

  const [items, total] = await Promise.all([
    Game.find(filter)
      .select(gameCardSelect())
      .populate('category', 'name slug color')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Game.countDocuments(filter),
  ]);

  return { items, meta: buildMeta({ page, limit }, total) };
}

async function detail(slug, userId = null) {
  const game = await Game.findOne({ ...PUBLIC_GAME, slug }).populate('category', 'name slug color').lean();
  if (!game) throw ApiError.notFound('Game not found or not available');

  const [related, leaderboardRows, recent] = await Promise.all([
    Game.find({ ...PUBLIC_GAME, showInLibrary: true, _id: { $ne: game._id }, category: game.category?._id || null })
      .select(gameCardSelect())
      .limit(4)
      .lean(),
    leaderboard(game._id, { limit: 10 }),
    userId
      ? GameScore.find({ user: userId, game: game._id }).sort({ score: -1 }).limit(1).lean()
      : Promise.resolve([]),
  ]);

  return {
    game,
    related,
    leaderboard: leaderboardRows,
    personalBest: recent[0]?.score ?? null,
  };
}

async function leaderboard(gameId, { period = 'all', limit = 10 } = {}) {
  const match = { game: new mongoose.Types.ObjectId(gameId) };
  if (period === 'week') {
    match.createdAt = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
  }
  return GameScore.aggregate([
    { $match: match },
    { $sort: { score: -1, createdAt: 1 } },
    { $group: { _id: '$user', score: { $first: '$score' }, achievedAt: { $first: '$createdAt' } } },
    { $sort: { score: -1 } },
    { $limit: Math.min(50, Math.max(1, Number(limit) || 10)) },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
        pipeline: [{ $project: { username: 1, avatar: 1, stats: 1 } }],
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        username: '$user.username',
        avatar: '$user.avatar',
        score: 1,
        achievedAt: 1,
      },
    },
  ]);
}

async function startSession(user, slug) {
  const game = await Game.findOne({ ...PUBLIC_GAME, slug });
  if (!game) throw ApiError.notFound('Game is not available to play');

  const session = await GameSession.create({
    user: user._id,
    game: game._id,
    status: 'active',
    startedAt: new Date(),
  });

  game.stats.plays += 1;
  await game.save();

  const token = signGameToken({ userId: user._id, gameId: game._id, sessionId: session._id });

  return {
    sessionId: session.id,
    token,
    iframeUrl: game.gamePath,
    game: {
      id: game.id,
      name: game.name,
      slug: game.slug,
      orientation: game.orientation,
      supportedPlayers: game.supportedPlayers,
      maxScore: game.maxScore,
      scoreMetric: game.scoreMetric,
    },
    player: {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
    },
    expiresIn: 30 * 60,
  };
}

async function loadSessionForAuth(gameAuth) {
  if (!mongoose.Types.ObjectId.isValid(gameAuth.sessionId)) {
    throw ApiError.badRequest('Invalid session');
  }
  const session = await GameSession.findById(gameAuth.sessionId);
  if (!session) throw ApiError.notFound('Game session not found');
  if (String(session.user) !== String(gameAuth.userId)) throw ApiError.forbidden('Session does not belong to this player');
  if (String(session.game) !== String(gameAuth.gameId)) throw ApiError.forbidden('Session/game mismatch');
  return session;
}

function clampScore(score, maxScore) {
  const num = Number(score);
  if (!Number.isFinite(num) || num < 0) throw ApiError.badRequest('Score must be a positive number');
  if (num > maxScore) throw ApiError.badRequest('Score exceeds the maximum allowed for this game');
  return Math.floor(num);
}

async function persistScore({ session, game, score, durationSeconds, result, meta }) {
  const payload = {
    user: session.user,
    game: game._id,
    session: session._id,
    score,
    durationSeconds,
    result,
    meta: meta || {},
  };
  const saved = await GameScore.findOneAndUpdate({ session: session._id }, payload, {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
  });

  try {
    // Lazy require avoids a circular dependency with the socket bootstrap.
    // eslint-disable-next-line global-require
    const { getIO } = require('../socket');
    const io = getIO();
    if (io) {
      io.to(`game:${game._id}`).emit('leaderboard:update', {
        gameId: game.id,
        username: session.user?.username,
        score,
      });
    }
  } catch {
    /* realtime is best-effort */
  }

  return saved;
}

async function submitScore(gameAuth, body) {
  const session = await loadSessionForAuth(gameAuth);
  if (session.status !== 'active') throw ApiError.badRequest('This game session is no longer active');

  const game = await Game.findById(session.game);
  if (!game) throw ApiError.notFound('Game not found');

  const score = clampScore(body.score, game.maxScore);
  const duration = Math.min(5 * 60 * 60, Math.max(0, Number(body.durationSeconds) || 0));
  const result = ['win', 'loss', 'draw', 'none'].includes(body.result) ? body.result : 'none';

  session.currentScore = Math.max(session.currentScore, score);
  session.durationSeconds = duration;
  session.lastHeartbeatAt = new Date();
  await session.save();

  const saved = await persistScore({ session, game, score, durationSeconds: duration, result, meta: body.meta });
  return { sessionId: session.id, score: saved.score, best: session.currentScore };
}

async function finishSession(gameAuth, body = {}) {
  const session = await loadSessionForAuth(gameAuth);
  const game = await Game.findById(session.game);
  if (!game) throw ApiError.notFound('Game not found');

  if (session.status === 'finished') {
    return { sessionId: session.id, finalScore: session.finalScore, alreadyFinished: true };
  }

  const score = body.score !== undefined ? clampScore(body.score, game.maxScore) : session.currentScore;
  const duration = Math.min(
    5 * 60 * 60,
    Math.max(0, Number(body.durationSeconds) || session.durationSeconds || 0)
  );
  const result = ['win', 'loss', 'draw', 'none'].includes(body.result) ? body.result : 'none';

  session.status = 'finished';
  session.finishedAt = new Date();
  session.finalScore = score;
  session.currentScore = score;
  session.durationSeconds = duration;
  session.result = result;
  await session.save();

  await persistScore({ session, game, score, durationSeconds: duration, result, meta: body.meta });

  await User.updateOne(
    { _id: session.user },
    { $inc: { 'stats.totalGames': 1, ...(result === 'win' ? { 'stats.gamesWon': 1 } : {}) } }
  );

  return { sessionId: session.id, finalScore: score, result, durationSeconds: duration };
}

async function pauseSession(gameAuth, paused = true) {
  const session = await loadSessionForAuth(gameAuth);
  if (session.status !== 'active') throw ApiError.badRequest('Session is not active');
  session.paused = Boolean(paused);
  session.lastHeartbeatAt = new Date();
  await session.save();
  return { sessionId: session.id, paused: session.paused };
}

async function reportError(gameAuth, { message, stack }) {
  const session = await loadSessionForAuth(gameAuth);
  session.lastError = String(message || 'Unknown game error').slice(0, 1000);
  if (stack) session.meta = { ...session.meta, lastStack: String(stack).slice(0, 2000) };
  await session.save();
  return { sessionId: session.id };
}

async function sessionStatus(gameAuth) {
  const session = await loadSessionForAuth(gameAuth);
  return session.toJSON();
}

module.exports = {
  home,
  list,
  detail,
  leaderboard,
  globalLeaderboard,
  startSession,
  submitScore,
  finishSession,
  pauseSession,
  reportError,
  sessionStatus,
  PUBLIC_GAME,
};
