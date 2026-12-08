const Game = require('../../models/Game');
const GameSession = require('../../models/GameSession');
const GameScore = require('../../models/GameScore');
const GameCategory = require('../../models/GameCategory');
const ApiError = require('../../utils/ApiError');
const slugify = require('../../utils/slugify');
const { gameEntryExists } = require('../../services/gameAssetService');
const { getPagination, buildMeta } = require('../../utils/pagination');
const { uploadImage, deleteImage } = require('../../services/uploadService');
const { logAdminActivity } = require('../../services/activityService');

const escapeRegex = (v = '') => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function ensureUniqueSlug(base, excludeId = null) {
  let slug = slugify(base);
  if (!slug) slug = `game-${Date.now()}`;
  let candidate = slug;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Game.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    candidate = `${slug}-${i}`;
    i += 1;
  }
  return candidate;
}

async function validateCategory(id) {
  if (!id) return null;
  const category = await GameCategory.findById(id);
  if (!category) throw ApiError.badRequest('Selected category does not exist');
  return category._id;
}

const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};
  filter.isArchived = req.query.archived === 'true';
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: rx }, { slug: rx }, { tags: rx }];
  }

  const [items, total] = await Promise.all([
    Game.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('category', 'name slug color')
      .lean(),
    Game.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: buildMeta({ page, limit }, total),
  });
};

const getOne = async (req, res) => {
  const game = await Game.findById(req.params.id).populate('category', 'name slug color').lean();
  if (!game) throw ApiError.notFound('Game not found');
  const [plays, recentSessions] = await Promise.all([
    GameSession.countDocuments({ game: game._id }),
    GameSession.find({ game: game._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'username avatar')
      .lean(),
  ]);
  return res.status(200).json({ success: true, message: 'OK', data: { game, plays, recentSessions } });
};

const create = async (req, res) => {
  const body = req.body;
  const slug = await ensureUniqueSlug(body.slug || body.name);
  const category = await validateCategory(body.category);
  const status = body.status || 'draft';
  if (status === 'published' && !gameEntryExists(slug)) {
    throw ApiError.badRequest(`Cannot publish: games/${slug}/index.html does not exist`);
  }

  const game = await Game.create({
    name: body.name,
    slug,
    shortDescription: body.shortDescription || '',
    description: body.description || '',
    category,
    thumbnail: body.thumbnail || {},
    icon: body.icon || {},
    developer: body.developer || 'MEODA-17 Studios',
    version: body.version || '1.0.0',
    orientation: body.orientation || 'landscape',
    supportedPlayers: body.supportedPlayers || { min: 1, max: 1 },
    status,
    enabled: body.enabled !== undefined ? body.enabled : true,
    featured: Boolean(body.featured),
    showOnHome: body.showOnHome !== undefined ? body.showOnHome : true,
    showInLibrary: body.showInLibrary !== undefined ? body.showInLibrary : true,
    displayOrder: Number(body.displayOrder) || 0,
    gamePath: `/games/${slug}/index.html`,
    maxScore: body.maxScore || 1000000,
    scoreMetric: body.scoreMetric || 'points',
    entryNote: body.entryNote || 'Free to play',
    tags: body.tags || [],
  });

  await logAdminActivity(req, {
    action: 'game.create',
    targetType: 'Game',
    targetId: game.id,
    details: { name: game.name, slug: game.slug },
  });

  return res.status(201).json({ success: true, message: 'Game created', data: game.toJSON() });
};

const update = async (req, res) => {
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');

  const body = req.body;
  const nextSlug =
    body.slug && body.slug !== game.slug ? await ensureUniqueSlug(body.slug, game._id) : game.slug;
  if (
    (body.status === 'published' || (nextSlug !== game.slug && game.status === 'published')) &&
    !gameEntryExists(nextSlug)
  ) {
    throw ApiError.badRequest(`Cannot publish: games/${nextSlug}/index.html does not exist`);
  }
  const fields = [
    'name',
    'shortDescription',
    'description',
    'developer',
    'version',
    'orientation',
    'supportedPlayers',
    'status',
    'enabled',
    'featured',
    'showOnHome',
    'showInLibrary',
    'displayOrder',
    'maxScore',
    'scoreMetric',
    'entryNote',
    'tags',
    'thumbnail',
    'icon',
  ];
  fields.forEach((field) => {
    if (body[field] !== undefined) game[field] = body[field];
  });

  if (body.category !== undefined) game.category = await validateCategory(body.category);

  if (nextSlug !== game.slug) {
    game.slug = nextSlug;
    game.gamePath = `/games/${game.slug}/index.html`;
  }
  if (!game.slug && body.name) game.slug = await ensureUniqueSlug(body.name, game._id);

  await game.save();
  await logAdminActivity(req, {
    action: 'game.update',
    targetType: 'Game',
    targetId: game.id,
    details: { name: game.name, slug: game.slug, status: game.status },
  });

  return res.status(200).json({ success: true, message: 'Game updated', data: game.toJSON() });
};

const remove = async (req, res) => {
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');

  const sessionCount = await GameSession.countDocuments({ game: game._id });
  if (sessionCount > 0) {
    game.isArchived = true;
    game.status = 'draft';
    game.enabled = false;
    game.featured = false;
    game.showOnHome = false;
    game.showInLibrary = false;
    await game.save();
    await logAdminActivity(req, {
      action: 'game.archive',
      targetType: 'Game',
      targetId: game.id,
      details: { name: game.name, sessions: sessionCount },
    });
    return res.status(200).json({
      success: true,
      message: 'Game archived (it has play history, so it was not deleted)',
      data: game.toJSON(),
    });
  }

  await GameScore.deleteMany({ game: game._id });
  if (game.thumbnail?.publicId) await deleteImage(game.thumbnail.publicId);
  if (game.icon?.publicId) await deleteImage(game.icon.publicId);
  await Game.deleteOne({ _id: game._id });

  await logAdminActivity(req, {
    action: 'game.delete',
    targetType: 'Game',
    targetId: game.id,
    details: { name: game.name },
  });

  return res.status(200).json({ success: true, message: 'Game deleted', data: null });
};

const setPublish = async (req, res) => {
  if (typeof req.body.published !== 'boolean') {
    throw ApiError.badRequest('published must be a boolean');
  }
  const published = req.body.published;
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');
  if (published && !gameEntryExists(game.slug)) {
    throw ApiError.badRequest(`Cannot publish: games/${game.slug}/index.html does not exist`);
  }

  game.status = published ? 'published' : 'draft';
  if (!published) {
    game.featured = false;
    game.showOnHome = false;
  }
  await game.save();

  await logAdminActivity(req, {
    action: published ? 'game.publish' : 'game.unpublish',
    targetType: 'Game',
    targetId: game.id,
    details: { name: game.name },
  });

  return res.status(200).json({
    success: true,
    message: published ? 'Game published' : 'Game unpublished',
    data: game.toJSON(),
  });
};

const setVisibility = async (req, res) => {
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');

  const allowed = ['enabled', 'featured', 'showOnHome', 'showInLibrary'];
  const changes = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      game[key] = Boolean(req.body[key]);
      changes[key] = game[key];
    }
  });

  if (game.featured && game.status !== 'published') {
    throw ApiError.badRequest('Publish the game before featuring it');
  }

  await game.save();
  await logAdminActivity(req, {
    action: 'game.visibility',
    targetType: 'Game',
    targetId: game.id,
    details: changes,
  });

  return res.status(200).json({ success: true, message: 'Visibility updated', data: game.toJSON() });
};

const reorder = async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) throw ApiError.badRequest('order must be an array of game ids');
  await Promise.all(
    order.map((id, index) => Game.updateOne({ _id: id }, { displayOrder: index }))
  );
  await logAdminActivity(req, {
    action: 'game.reorder',
    targetType: 'Game',
    details: { count: order.length },
  });
  return res.status(200).json({ success: true, message: 'Game order updated', data: null });
};

const uploadThumbnail = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image uploaded');
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');

  const uploaded = await uploadImage(req.file, { folder: 'meoda17/games/thumbnails' });
  if (game.thumbnail?.publicId) await deleteImage(game.thumbnail.publicId);
  game.thumbnail = uploaded;
  await game.save();

  await logAdminActivity(req, {
    action: 'game.thumbnail',
    targetType: 'Game',
    targetId: game.id,
    details: { url: uploaded.url },
  });

  return res.status(200).json({ success: true, message: 'Thumbnail updated', data: game.thumbnail });
};

const uploadIcon = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image uploaded');
  const game = await Game.findById(req.params.id);
  if (!game) throw ApiError.notFound('Game not found');

  const uploaded = await uploadImage(req.file, { folder: 'meoda17/games/icons' });
  if (game.icon?.publicId) await deleteImage(game.icon.publicId);
  game.icon = uploaded;
  await game.save();

  await logAdminActivity(req, {
    action: 'game.icon',
    targetType: 'Game',
    targetId: game.id,
    details: { url: uploaded.url },
  });

  return res.status(200).json({ success: true, message: 'Icon updated', data: game.icon });
};

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  setPublish,
  setVisibility,
  reorder,
  uploadThumbnail,
  uploadIcon,
};
