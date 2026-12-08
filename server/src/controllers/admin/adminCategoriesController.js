const GameCategory = require('../../models/GameCategory');
const Game = require('../../models/Game');
const ApiError = require('../../utils/ApiError');
const slugify = require('../../utils/slugify');
const { logAdminActivity } = require('../../services/activityService');

const list = async (_req, res) => {
  const items = await GameCategory.find({}).sort({ order: 1 }).lean();
  const counts = await Game.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items.map((item) => ({ ...item, gamesCount: countMap.get(String(item._id)) || 0 })),
  });
};

const create = async (req, res) => {
  const slug = slugify(req.body.slug || req.body.name);
  if (await GameCategory.exists({ slug })) throw ApiError.conflict('Category slug already exists');
  const category = await GameCategory.create({
    name: req.body.name,
    slug,
    description: req.body.description || '',
    color: req.body.color || '#6e4dff',
    order: Number(req.body.order) || 0,
    isActive: req.body.isActive !== undefined ? req.body.isActive : true,
  });
  await logAdminActivity(req, {
    action: 'category.create',
    targetType: 'GameCategory',
    targetId: category.id,
    details: { name: category.name },
  });
  return res.status(201).json({ success: true, message: 'Category created', data: category.toJSON() });
};

const update = async (req, res) => {
  const category = await GameCategory.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  if (req.body.name) category.name = req.body.name;
  if (req.body.slug && req.body.slug !== category.slug) {
    const slug = slugify(req.body.slug);
    if (await GameCategory.exists({ slug, _id: { $ne: category._id } })) {
      throw ApiError.conflict('Category slug already exists');
    }
    category.slug = slug;
  }
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.color) category.color = req.body.color;
  if (req.body.order !== undefined) category.order = Number(req.body.order) || 0;
  if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

  await category.save();
  await logAdminActivity(req, {
    action: 'category.update',
    targetType: 'GameCategory',
    targetId: category.id,
    details: { name: category.name },
  });
  return res.status(200).json({ success: true, message: 'Category updated', data: category.toJSON() });
};

const remove = async (req, res) => {
  const category = await GameCategory.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  const games = await Game.countDocuments({ category: category._id });
  if (games > 0) {
    throw ApiError.badRequest(`This category is used by ${games} game(s). Move them first.`);
  }
  await GameCategory.deleteOne({ _id: category._id });
  await logAdminActivity(req, {
    action: 'category.delete',
    targetType: 'GameCategory',
    targetId: category.id,
    details: { name: category.name },
  });
  return res.status(200).json({ success: true, message: 'Category deleted', data: null });
};

module.exports = { list, create, update, remove };
