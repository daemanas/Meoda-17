const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.requestWithdraw = async (req, res) => {
  try {
    const { amount, upi } = req.body;
    if (!amount || !upi) return res.status(400).json({ success: false, message: 'Amount and UPI required' });
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.walletBalance < amount) return res.status(400).json({ success: false, message: 'Insufficient balance' });
    user.walletBalance -= amount;
    await user.save();
    await Transaction.create({
      userId: user._id,
      type: 'deduct',
      amount,
      status: 'pending',
      metadata: { upi },
    });
    res.json({ success: true, message: 'Withdraw request submitted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Withdraw failed' });
  }
}; 