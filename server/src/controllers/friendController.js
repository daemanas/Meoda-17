const mongoose = require('mongoose');
const User = require('../models/User');
const FriendRequest = require('../models/FriendRequest');
const ApiError = require('../utils/ApiError');
const { ok, created } = require('../utils/response');
const { createNotification } = require('../services/notificationService');
const online = require('../services/onlineService');

const list = async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'friends',
    'username avatar bio stats status settings.privacySettings.onlineStatus lastLoginAt'
  );
  const friends = (user.friends || []).map((f) => {
    const obj = f.toJSON ? f.toJSON() : { ...f };
    const statusMode = obj.settings?.privacySettings?.onlineStatus;
    obj.online = statusMode === 'invisible' ? false : online.isOnline(obj._id);
    return obj;
  });
  return ok(res, { friends });
};

const sendRequest = async (req, res) => {
  const { username } = req.body;
  const query = mongoose.Types.ObjectId.isValid(username) ? { _id: username } : { username };
  const target = await User.findOne(query).select('username avatar friends settings');
  if (!target) throw ApiError.notFound('Player not found');
  if (String(target._id) === String(req.user._id)) throw ApiError.badRequest('You cannot add yourself');
  if (!target.settings?.privacySettings?.allowFriendRequests) {
    throw ApiError.forbidden('This player is not accepting friend requests');
  }
  if (req.user.friends.some((id) => String(id) === String(target._id))) {
    throw ApiError.conflict('You are already friends');
  }

  const existing = await FriendRequest.findOne({
    $or: [
      { from: req.user._id, to: target._id },
      { from: target._id, to: req.user._id },
    ],
  });

  if (existing && existing.status === 'pending') {
    if (String(existing.from) === String(target._id)) {
      // The other side already invited us — accept it automatically.
      existing.status = 'accepted';
      await existing.save();
      await Promise.all([
        User.updateOne({ _id: req.user._id }, { $addToSet: { friends: target._id } }),
        User.updateOne({ _id: target._id }, { $addToSet: { friends: req.user._id } }),
      ]);
      await createNotification({
        user: target._id,
        type: 'friend',
        title: 'Friend request accepted',
        message: `${req.user.username} accepted your friend request.`,
        link: '/friends',
      });
      return ok(res, { status: 'accepted' }, 'You are now friends');
    }
    return ok(res, { status: 'pending' }, 'Friend request already sent');
  }

  if (existing) {
    existing.status = 'pending';
    existing.from = req.user._id;
    existing.to = target._id;
    await existing.save();
  } else {
    await FriendRequest.create({ from: req.user._id, to: target._id });
  }

  await createNotification({
    user: target._id,
    type: 'friend',
    title: 'New friend request',
    message: `${req.user.username} wants to be your friend.`,
    link: '/friends',
  });

  return created(res, { status: 'pending' }, 'Friend request sent');
};

const requests = async (req, res) => {
  const [incoming, outgoing] = await Promise.all([
    FriendRequest.find({ to: req.user._id, status: 'pending' })
      .sort({ createdAt: -1 })
      .populate('from', 'username avatar stats')
      .lean(),
    FriendRequest.find({ from: req.user._id, status: 'pending' })
      .sort({ createdAt: -1 })
      .populate('to', 'username avatar stats')
      .lean(),
  ]);
  return ok(res, { incoming, outgoing });
};

const respond = async (req, res) => {
  const { action } = req.body;
  const request = await FriendRequest.findOne({ _id: req.params.id, to: req.user._id, status: 'pending' });
  if (!request) throw ApiError.notFound('Friend request not found');

  if (action === 'accept') {
    request.status = 'accepted';
    await request.save();
    await Promise.all([
      User.updateOne({ _id: request.from }, { $addToSet: { friends: request.to } }),
      User.updateOne({ _id: request.to }, { $addToSet: { friends: request.from } }),
    ]);
    await createNotification({
      user: request.from,
      type: 'friend',
      title: 'Friend request accepted',
      message: `${req.user.username} accepted your friend request.`,
      link: '/friends',
    });
    return ok(res, { status: 'accepted' }, 'Friend added');
  }

  request.status = 'rejected';
  await request.save();
  return ok(res, { status: 'rejected' }, 'Request rejected');
};

const remove = async (req, res) => {
  const friendId = req.params.id;
  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $pull: { friends: friendId } }),
    User.updateOne({ _id: friendId }, { $pull: { friends: req.user._id } }),
    FriendRequest.deleteMany({
      $or: [
        { from: req.user._id, to: friendId },
        { from: friendId, to: req.user._id },
      ],
    }),
  ]);
  return ok(res, null, 'Friend removed');
};

module.exports = { list, sendRequest, requests, respond, remove };
