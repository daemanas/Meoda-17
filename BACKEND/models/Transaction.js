// Transaction model schema


// models/Transaction.js

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['add', 'deduct'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  gameType: {
    type: String,
    enum: ['Ludo 2P', 'Ludo 4P', 'Snake 2P', 'Snake 4P', 'Car', 'BlockBlast'],
    required: false,
  },
  status: {
    type: String,
    enum: ['success', 'failed', 'pending'],
    default: 'success',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    type: Object, // Optional: store Razorpay ID, match ID, opponent, etc.
  }
});

module.exports = mongoose.model('Transaction', transactionSchema);