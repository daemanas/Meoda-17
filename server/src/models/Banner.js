const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subtitle: { type: String, default: '', maxlength: 240 },
    image: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    link: { type: String, default: null },
    section: { type: String, enum: ['home', 'games', 'announcement'], default: 'home' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bannerSchema.virtual('id').get(function id() {
  return this._id.toString();
});
bannerSchema.set('toJSON', { virtuals: true });
bannerSchema.index({ section: 1, isActive: 1, order: 1 });

module.exports = mongoose.model('Banner', bannerSchema);
