const mongoose = require('mongoose');
const { USER_STATUSES } = require('../config/constants');

const settingsSchema = new mongoose.Schema(
  {
    gameSettings: {
      gameVolume: { type: Number, default: 80, min: 0, max: 100 },
      musicVolume: { type: Number, default: 60, min: 0, max: 100 },
      sfxVolume: { type: Number, default: 90, min: 0, max: 100 },
      gameSpeed: { type: String, enum: ['slow', 'normal', 'fast', 'ultra'], default: 'normal' },
      difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'expert'], default: 'medium' },
      autoSave: { type: Boolean, default: true },
    },
    visualSettings: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'dark' },
      animationSpeed: { type: String, enum: ['slow', 'normal', 'fast', 'off'], default: 'normal' },
      particleEffects: { type: Boolean, default: true },
      screenShake: { type: Boolean, default: true },
    },
    notificationSettings: {
      gameInvites: { type: Boolean, default: true },
      friendRequests: { type: Boolean, default: true },
      tournamentAlerts: { type: Boolean, default: true },
      achievementAlerts: { type: Boolean, default: true },
      announcements: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: false },
    },
    privacySettings: {
      profileVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'public' },
      onlineStatus: { type: String, enum: ['visible', 'friends', 'invisible'], default: 'visible' },
      gameHistory: { type: String, enum: ['public', 'friends', 'private'], default: 'public' },
      allowFriendRequests: { type: Boolean, default: true },
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: /^[a-zA-Z0-9_.-]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    status: { type: String, enum: USER_STATUSES, default: 'active' },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    avatar: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    bio: { type: String, maxlength: 500, default: '' },
    location: { type: String, maxlength: 100, default: '' },
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    favoriteGames: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Game' }],
    stats: {
      totalGames: { type: Number, default: 0, min: 0 },
      gamesWon: { type: Number, default: 0, min: 0 },
    },
    settings: { type: settingsSchema, default: () => ({}) },
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

userSchema.virtual('id').get(function id() {
  return this._id.toString();
});

userSchema.index({ status: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
