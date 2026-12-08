const mongoose = require('mongoose');

const gameScoreSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    game: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true, index: true },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GameSession',
      required: true,
      unique: true,
    },
    score: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, default: 0, min: 0 },
    result: { type: String, enum: ['win', 'loss', 'draw', 'none'], default: 'none' },
    validated: { type: Boolean, default: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

gameScoreSchema.virtual('id').get(function id() {
  return this._id.toString();
});
gameScoreSchema.set('toJSON', { virtuals: true });

gameScoreSchema.index({ game: 1, score: -1 });
gameScoreSchema.index({ user: 1, createdAt: -1 });
gameScoreSchema.index({ createdAt: -1 });

module.exports = mongoose.model('GameScore', gameScoreSchema);
