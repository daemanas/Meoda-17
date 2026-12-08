const WebsiteSettings = require('../../models/WebsiteSettings');
const Banner = require('../../models/Banner');
const ApiError = require('../../utils/ApiError');
const { uploadImage, deleteImage } = require('../../services/uploadService');
const { logAdminActivity } = require('../../services/activityService');

const ALLOWED_TOP_LEVEL = [
  'siteName',
  'tagline',
  'logo',
  'favicon',
  'hero',
  'about',
  'contact',
  'footer',
  'social',
  'sections',
  'announcement',
  'maintenance',
  'registration',
  'theme',
  'pages',
];

const ASSET_FOLDERS = {
  logo: 'meoda17/cms/logo',
  favicon: 'meoda17/cms/favicon',
  banner: 'meoda17/cms/banners',
  general: 'meoda17/cms/general',
};

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function mergeDeep(base, patch) {
  if (Array.isArray(patch)) return patch;
  if (!isPlainObject(patch)) return patch;
  const out = isPlainObject(base) ? { ...base } : {};
  for (const [key, value] of Object.entries(patch)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    out[key] = isPlainObject(value) ? mergeDeep(out[key], value) : value;
  }
  return out;
}

const getSettings = async (_req, res) => {
  const settings = await WebsiteSettings.getSingleton();
  return res.status(200).json({ success: true, message: 'OK', data: settings.toJSON() });
};

const updateSettings = async (req, res) => {
  const settings = await WebsiteSettings.getSingleton();
  const body = req.body || {};

  for (const key of ALLOWED_TOP_LEVEL) {
    if (body[key] === undefined) continue;
    if (isPlainObject(body[key])) {
      const current = settings[key]?.toObject ? settings[key].toObject() : settings[key];
      settings.set(key, mergeDeep(current, body[key]));
    } else {
      settings.set(key, body[key]);
    }
  }
  settings.updatedBy = req.admin._id;
  await settings.save();

  const changed = Object.keys(body).filter((k) => ALLOWED_TOP_LEVEL.includes(k));
  await logAdminActivity(req, {
    action: 'settings.update',
    targetType: 'WebsiteSettings',
    targetId: settings.id,
    details: { changed },
  });

  return res.status(200).json({ success: true, message: 'Website settings saved', data: settings.toJSON() });
};

const uploadAsset = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image uploaded');
  const type = ASSET_FOLDERS[req.body.type] ? req.body.type : 'general';
  const uploaded = await uploadImage(req.file, { folder: ASSET_FOLDERS[type] });
  return res.status(201).json({ success: true, message: 'Uploaded', data: uploaded });
};

const uploadBranding = (field) => async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image uploaded');
  const settings = await WebsiteSettings.getSingleton();
  const uploaded = await uploadImage(req.file, { folder: `meoda17/cms/${field}` });
  if (settings[field]?.publicId) await deleteImage(settings[field].publicId);
  settings[field] = uploaded;
  settings.updatedBy = req.admin._id;
  await settings.save();
  await logAdminActivity(req, {
    action: `settings.${field}`,
    targetType: 'WebsiteSettings',
    targetId: settings.id,
    details: { url: uploaded.url },
  });
  return res.status(200).json({ success: true, message: `${field} updated`, data: uploaded });
};

const uploadLogo = uploadBranding('logo');
const uploadFavicon = uploadBranding('favicon');

const listBanners = async (_req, res) => {
  const banners = await Banner.find({}).sort({ section: 1, order: 1 }).lean();
  return res.status(200).json({ success: true, message: 'OK', data: banners });
};

const createBanner = async (req, res) => {
  const banner = await Banner.create({
    title: req.body.title,
    subtitle: req.body.subtitle || '',
    image: req.body.image || {},
    link: req.body.link || null,
    section: req.body.section || 'home',
    order: Number(req.body.order) || 0,
    isActive: req.body.isActive !== undefined ? req.body.isActive : true,
  });
  await logAdminActivity(req, {
    action: 'banner.create',
    targetType: 'Banner',
    targetId: banner.id,
    details: { title: banner.title },
  });
  return res.status(201).json({ success: true, message: 'Banner created', data: banner.toJSON() });
};

const updateBanner = async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw ApiError.notFound('Banner not found');
  ['title', 'subtitle', 'link', 'section', 'order', 'isActive', 'image'].forEach((key) => {
    if (req.body[key] !== undefined) banner[key] = req.body[key];
  });
  await banner.save();
  await logAdminActivity(req, {
    action: 'banner.update',
    targetType: 'Banner',
    targetId: banner.id,
    details: { title: banner.title },
  });
  return res.status(200).json({ success: true, message: 'Banner updated', data: banner.toJSON() });
};

const deleteBanner = async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw ApiError.notFound('Banner not found');
  if (banner.image?.publicId) await deleteImage(banner.image.publicId);
  await Banner.deleteOne({ _id: banner._id });
  await logAdminActivity(req, {
    action: 'banner.delete',
    targetType: 'Banner',
    targetId: banner.id,
    details: { title: banner.title },
  });
  return res.status(200).json({ success: true, message: 'Banner deleted', data: null });
};

module.exports = {
  getSettings,
  updateSettings,
  uploadAsset,
  uploadLogo,
  uploadFavicon,
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
};
