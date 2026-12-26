const Game = require('../models/Game');
const GameCategory = require('../models/GameCategory');
const gameService = require('../services/gameService');
const ApiError = require('../utils/ApiError');
const { ok, paginated } = require('../utils/response');

const home = async (_req, res) => {
  const data = await gameService.home();
  return ok(res, data);
};

const list = async (req, res) => {
  const { items, meta } = await gameService.list(req.query);
  return paginated(res, items, meta);
};

const detail = async (req, res) => {
  const data = await gameService.detail(req.params.slug, req.user?._id || null);
  return ok(res, data);
};

const leaderboard = async (req, res) => {
  const game = await Game.findOne({ slug: req.params.slug, ...gameService.PUBLIC_GAME }).select('_id');
  if (!game) throw ApiError.notFound('Game not found');
  const data = await gameService.leaderboard(game._id, {
    period: req.query.period,
    limit: req.query.limit,
  });
  return ok(res, { leaderboard: data });
};

const categories = async (_req, res) => {
  const items = await GameCategory.find({ isActive: true }).sort({ order: 1 }).lean();
  return ok(res, { categories: items });
};

const globalLeaderboard = async (req, res) => {
  const data = await gameService.globalLeaderboard({
    period: req.query.period,
    limit: req.query.limit,
  });
  return ok(res, { leaderboard: data });
};

module.exports = { home, list, detail, leaderboard, globalLeaderboard, categories };
