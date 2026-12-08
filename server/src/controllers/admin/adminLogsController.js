const AdminActivityLog = require('../../models/AdminActivityLog');
const { getPagination, buildMeta } = require('../../utils/pagination');

const escapeRegex = (v = '') => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 25, maxLimit: 100 });
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.admin) filter.admin = req.query.admin;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ adminName: rx }, { action: rx }, { targetType: rx }];
  }
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
    if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
  }

  const [items, total] = await Promise.all([
    AdminActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AdminActivityLog.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'OK',
    data: items,
    meta: buildMeta({ page, limit }, total),
  });
};

module.exports = { list };
