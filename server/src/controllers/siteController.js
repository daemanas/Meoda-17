const ContactMessage = require('../models/ContactMessage');
const WebsiteSettings = require('../models/WebsiteSettings');
const Banner = require('../models/Banner');
const settingsService = require('../services/settingsService');
const emailService = require('../services/emailService');
const { ok, created } = require('../utils/response');

const site = async (_req, res) => {
  const data = await settingsService.getPublicSite();
  return ok(res, data);
};

const banners = async (req, res) => {
  const filter = { isActive: true };
  if (req.query.section) filter.section = req.query.section;
  const items = await Banner.find(filter).sort({ order: 1 }).lean();
  return ok(res, { banners: items });
};

const contact = async (req, res) => {
  const { name, email, subject, message } = req.body;
  const doc = await ContactMessage.create({ name, email, subject, message });

  // Notify the site inbox when SMTP is configured (best effort).
  try {
    const settings = await WebsiteSettings.getSingleton();
    if (settings.contact?.email) {
      emailService
        .send({
          to: settings.contact.email,
          subject: `[MEODA-17 contact] ${subject}`,
          html: `<p><strong>${name}</strong> (${email}) wrote:</p><p>${message}</p>`,
        })
        .catch(() => {});
    }
  } catch {
    /* ignore */
  }

  return created(res, { id: doc.id }, 'Thanks! Your message has been received.');
};

module.exports = { site, banners, contact };
