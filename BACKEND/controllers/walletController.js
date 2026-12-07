const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Get wallet balance
exports.getWalletBalance = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ balance: 0 });
    res.json({ balance: user.walletBalance || 0 });
  } catch (err) {
    res.status(500).json({ balance: 0 });
  }
};

// Get wallet history
exports.getWalletHistory = async (req, res) => {
  try {
    const history = await Transaction.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json(history.map(tx => ({
      type: tx.type,
      amount: tx.amount,
      note: tx.gameType || '',
      date: tx.createdAt,
    })));
  } catch (err) {
    res.json([]);
  }
}; 