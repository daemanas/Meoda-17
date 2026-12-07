// User model schema


// models/User.js

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },

  password: {
    type: String,
    required: true,
  },

  walletBalance: {
    type: Number,
    default: 0,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  friends: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }
  ],

  customRoomId: {
    type: String,
    default: null,
  },

  isOnline: {
    type: Boolean,
    default: false,
  },

  totalGames: {
    type: Number,
    default: 0,
  },

  gamesWon: {
    type: Number,
    default: 0,
  },

  profilePicture: {
    type: String,
    default: null,
  },

  bio: {
    type: String,
    default: '',
    maxlength: 500,
  },

  location: {
    type: String,
    default: '',
  },

  settings: {
    gameSettings: {
      gameVolume: { type: Number, default: 80 },
      musicVolume: { type: Number, default: 60 },
      sfxVolume: { type: Number, default: 90 },
      gameSpeed: { type: String, default: 'normal' },
      difficulty: { type: String, default: 'medium' },
      autoSave: { type: Boolean, default: true }
    },
    visualSettings: {
      theme: { type: String, default: 'light' },
      animationSpeed: { type: String, default: 'normal' },
      particleEffects: { type: Boolean, default: true },
      screenShake: { type: Boolean, default: true }
    },
    notificationSettings: {
      gameInvites: { type: Boolean, default: true },
      friendRequests: { type: Boolean, default: true },
      tournamentAlerts: { type: Boolean, default: true },
      achievementAlerts: { type: Boolean, default: true },
      dailyRewards: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: false }
    },
    privacySettings: {
      profileVisibility: { type: String, default: 'public' },
      onlineStatus: { type: String, default: 'visible' },
      gameHistory: { type: String, default: 'public' },
      allowFriendRequests: { type: Boolean, default: true }
    }
  }
});

module.exports = mongoose.model('User', userSchema);