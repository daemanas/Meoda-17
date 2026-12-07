// Transaction controller logic


// controllers/transactionController.js

const Transaction = require("../models/Transaction");

// Get all transactions for a user
exports.getUserTransactions = async (req, res) => {
  const userId = req.params.userId;

  try {
    const transactions = await Transaction.find({ user: userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch transactions", error: err.message });
  }
};

// Get user's transaction history
exports.getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    
    res.status(200).json({ 
      success: true, 
      transactions: transactions.map(tx => ({
        id: tx._id,
        type: tx.type,
        amount: tx.amount,
        status: tx.status,
        gameType: tx.gameType,
        createdAt: tx.createdAt,
        metadata: tx.metadata
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch transaction history", error: err.message });
  }
};