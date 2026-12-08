const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    game: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true, index: true },
    status: {
      type: String,
      enum: ['active', 'finished', 'abandoned'],
      default: 'active',
      index: true,
    },
    paused: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    lastHeartbeatAt: { type: Date, default: Date.now },
    finishedAt: { type: Date, default: null },
    durationSeconds: { type: Number, default: 0, min: 0 },
    currentScore: { type: Number, default: 0, min: 0 },
    finalScore: { type: Number, default: 0, min: 0 },
    result: { type: String, enum: ['win', 'loss', 'draw', 'none', null], default: null },
    lastError: { type: String, default: null, maxlength: 1000 },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

gameSessionSchema.virtual('id').get(function id() {
  return this._id.toString();
});
gameSessionSchema.set('toJSON', { virtuals: true });

gameSessionSchema.index({ user: 1, createdAt: -1 });
gameSessionSchema.index({ game: 1, createdAt: -1 });
gameSessionSchema.index({ status: 1, startedAt: -1 });

module.exports = mongoose.model('GameSession', gameSessionSchema);
