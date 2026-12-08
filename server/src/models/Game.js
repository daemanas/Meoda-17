const mongoose = require('mongoose');
const { GAME_ORIENTATIONS, GAME_STATUSES } = require('../config/constants');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, default: '', maxlength: 160 },
    description: { type: String, default: '', maxlength: 4000 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GameCategory',
      default: null,
      index: true,
    },
    thumbnail: { type: imageSchema, default: () => ({}) },
    icon: { type: imageSchema, default: () => ({}) },
    developer: { type: String, default: 'MEODA-17 Studios', maxlength: 80 },
    version: { type: String, default: '1.0.0', maxlength: 20 },
    orientation: { type: String, enum: GAME_ORIENTATIONS, default: 'landscape' },
    supportedPlayers: {
      min: { type: Number, default: 1, min: 1, max: 16 },
      max: { type: Number, default: 1, min: 1, max: 16 },
    },
    status: { type: String, enum: GAME_STATUSES, default: 'draft' },
    enabled: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: true },
    showInLibrary: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    gamePath: { type: String, required: true },
    maxScore: { type: Number, default: 1000000 },
    scoreMetric: { type: String, enum: ['points', 'time', 'wins'], default: 'points' },
    entryNote: {
      type: String,
      default: 'Free to play',
      maxlength: 60,
    },
    tags: { type: [String], default: [] },
    isArchived: { type: Boolean, default: false },
    stats: {
      plays: { type: Number, default: 0, min: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

gameSchema.virtual('id').get(function id() {
  return this._id.toString();
});

gameSchema.index({ status: 1, enabled: 1, showInLibrary: 1 });
gameSchema.index({ featured: 1, showOnHome: 1 });
gameSchema.index({ displayOrder: 1, createdAt: -1 });

module.exports = mongoose.model('Game', gameSchema);
