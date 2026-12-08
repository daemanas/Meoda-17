const WebsiteSettings = require('../models/WebsiteSettings');
const GameCategory = require('../models/GameCategory');
const Banner = require('../models/Banner');

async function getPublicSite() {
  const settings = await WebsiteSettings.getSingleton();
  const [categories, banners] = await Promise.all([
    GameCategory.find({ isActive: true }).sort({ order: 1 }).lean(),
    Banner.find({ isActive: true }).sort({ order: 1 }).lean(),
  ]);

  const json = settings.toJSON();
  delete json.updatedBy;
  delete json.__v;

  return { settings: json, categories, banners };
}

module.exports = { getPublicSite };
