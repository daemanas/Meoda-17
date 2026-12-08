const { Server } = require('socket.io');
const env = require('../config/env');
const online = require('../services/onlineService');
const { setNotificationSocket, emitToUser } = require('../services/notificationService');
const { verifyToken } = require('../utils/tokens');
const User = require('../models/User');

let ioRef = null;

function authenticate(socket) {
  const token =
    socket.handshake.auth?.token ||
    (typeof socket.handshake.query?.token === 'string' ? socket.handshake.query.token : null);
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    if (payload.type !== 'user') return null;
    return payload;
  } catch {
    return null;
  }
}

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: env.clientOrigins,
      credentials: true,
    },
  });
  ioRef = io;
  setNotificationSocket(io);

  io.on('connection', async (socket) => {
    const payload = authenticate(socket);
    if (payload) {
      const user = await User.findById(payload.sub).select('username status');
      if (!user || ['banned', 'suspended', 'inactive'].includes(user.status)) {
        socket.disconnect(true);
        return;
      }

      const userId = String(user._id);
      socket.data.userId = userId;
      socket.join(`user:${userId}`);
      online.add(userId, socket.id);

      socket.emit('presence:ready', { userId, online: true });
      io.emit('presence:count', { online: online.count() });
    }

    socket.on('game:join', (gameId) => {
      if (!gameId || typeof gameId !== 'string') return;
      socket.join(`game:${gameId}`);
    });

    socket.on('game:leave', (gameId) => {
      if (!gameId || typeof gameId !== 'string') return;
      socket.leave(`game:${gameId}`);
    });

    socket.on('lobby:join', () => socket.join('lobby'));
    socket.on('lobby:leave', () => socket.leave('lobby'));

    socket.on('disconnect', () => {
      const userId = socket.data.userId;
      if (!userId) return;
      online.remove(userId, socket.id);
      if (!online.isOnline(userId)) {
        emitToUser(userId, 'presence:self-offline', { userId });
      }
      io.emit('presence:count', { online: online.count() });
    });
  });

  return io;
}

function getIO() {
  return ioRef;
}

module.exports = { initSocket, getIO };
