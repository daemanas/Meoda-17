const mongoose = require('mongoose');

const gameCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', maxlength: 300 },
    color: { type: String, default: '#6e4dff' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

gameCategorySchema.virtual('id').get(function id() {
  return this._id.toString();
});
gameCategorySchema.set('toJSON', { virtuals: true });
gameCategorySchema.index({ order: 1 });

module.exports = mongoose.model('GameCategory', gameCategorySchema);
