const User = require('../models/User');

exports.addFriend = async (req, res) => {
  try {
    const { friendUsername } = req.body;
    const friend = await User.findOne({ username: friendUsername });
    if (!friend) return res.status(404).json({ success: false, message: 'Friend not found' });
    const user = await User.findById(req.user._id);
    if (!user.friends.includes(friend._id)) {
      user.friends.push(friend._id);
      await user.save();
    }
    res.json({ success: true, message: 'Friend added' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add friend' });
  }
};

exports.inviteFriend = async (req, res) => {
  // Dummy implementation
  res.json({ success: true, message: 'Friend invited (dummy)' });
}; 