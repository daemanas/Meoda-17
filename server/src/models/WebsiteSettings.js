const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema(
  { label: { type: String, default: '' }, url: { type: String, default: '' } },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    title: { type: String, default: '' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: 'main', unique: true, immutable: true },
    siteName: { type: String, default: 'MEODA-17' },
    tagline: { type: String, default: 'Play. Compete. Level up.' },
    logo: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    favicon: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    hero: {
      title: { type: String, default: 'Welcome to MEODA-17' },
      subtitle: {
        type: String,
        default: 'Play premium HTML5 games, climb the leaderboards and challenge your friends.',
      },
      backgroundImage: { type: String, default: null },
      primaryCta: { type: linkSchema, default: () => ({ label: 'Explore Games', url: '/games' }) },
      secondaryCta: { type: linkSchema, default: () => ({ label: 'Create Account', url: '/register' }) },
    },
    about: {
      title: { type: String, default: 'About MEODA-17' },
      body: {
        type: String,
        default:
          'MEODA-17 is a free-to-play gaming platform built for players who love quick, competitive fun. No payments. No barriers. Just games.',
      },
    },
    contact: {
      email: { type: String, default: 'support@meoda17.local' },
      phone: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    footer: {
      text: { type: String, default: '© MEODA-17. All rights reserved.' },
      links: { type: [linkSchema], default: () => [] },
    },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
      discord: { type: String, default: '' },
    },
    sections: {
      type: [sectionSchema],
      default: () => [
        { key: 'hero', title: 'Hero', visible: true, order: 0 },
        { key: 'featured', title: 'Featured Games', visible: true, order: 1 },
        { key: 'categories', title: 'Categories', visible: true, order: 2 },
        { key: 'popular', title: 'Trending / Popular Games', visible: true, order: 3 },
        { key: 'recent', title: 'Recently Added Games', visible: true, order: 4 },
        { key: 'leaderboard', title: 'Leaderboard Preview', visible: true, order: 5 },
        { key: 'highlights', title: 'Platform Highlights', visible: true, order: 6 },
        { key: 'howItWorks', title: 'How It Works', visible: true, order: 7 },
        { key: 'community', title: 'Community & CTA', visible: true, order: 8 },
      ],
    },
    announcement: {
      enabled: { type: Boolean, default: false },
      message: { type: String, default: '', maxlength: 300 },
      link: { type: String, default: null },
      level: { type: String, enum: ['info', 'success', 'warning'], default: 'info' },
    },
    maintenance: {
      enabled: { type: Boolean, default: false },
      message: { type: String, default: 'We are performing scheduled maintenance. Please check back soon.' },
    },
    registration: {
      enabled: { type: Boolean, default: true },
      requireEmailVerification: { type: Boolean, default: true },
    },
    theme: {
      defaultMode: { type: String, enum: ['dark', 'light'], default: 'dark' },
    },
    pages: {
      terms: { type: String, default: '' },
      privacy: { type: String, default: '' },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

websiteSettingsSchema.virtual('id').get(function id() {
  return this._id.toString();
});
websiteSettingsSchema.set('toJSON', { virtuals: true });

websiteSettingsSchema.statics.getSingleton = async function getSingleton() {
  let doc = await this.findOne({ singleton: 'main' });
  if (!doc) doc = await this.create({ singleton: 'main' });
  return doc;
};

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
