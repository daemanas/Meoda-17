const Notification = require('../models/Notification');

let ioRef = null;

function setNotificationSocket(io) {
  ioRef = io;
}

function emitToUser(userId, event, payload) {
  if (!ioRef) return;
  ioRef.to(`user:${String(userId)}`).emit(event, payload);
}

async function createNotification({ user, type = 'system', title, message, link = null, createdBy = null }) {
  const notification = await Notification.create({ user, type, title, message, link, createdBy });
  emitToUser(user, 'notification:new', notification.toJSON());
  return notification;
}

async function broadcastNotification({ users, type = 'announcement', title, message, link = null, createdBy = null }) {
  if (!users.length) return [];
  const docs = users.map((user) => ({ user, type, title, message, link, createdBy }));
  const created = await Notification.insertMany(docs);
  created.forEach((doc) => emitToUser(doc.user, 'notification:new', doc.toJSON()));
  return created;
}

module.exports = { setNotificationSocket, emitToUser, createNotification, broadcastNotification };
