// Game socket logic


// controllers/gameSocket.js

const rooms = {};
const User = require('../models/User');

function initGameSocket(io) {
  io.on("connection", (socket) => {
    console.log("🟢 A user connected:", socket.id);

    socket.on("joinRoom", ({ roomId, user }) => {
      socket.join(roomId);
      if (!rooms[roomId]) {
        rooms[roomId] = [];
      }

      rooms[roomId].push({ socketId: socket.id, user });

      // Notify users in the room
      io.to(roomId).emit("roomUpdate", rooms[roomId]);

      // If room is full (2 players), start game
      if (rooms[roomId].length === 2) {
        io.to(roomId).emit("startGame", { players: rooms[roomId] });
      }
    });

    socket.on("move", ({ roomId, moveData }) => {
      socket.to(roomId).emit("opponentMove", moveData);
    });

    socket.on("gameOver", ({ roomId, result }) => {
      io.to(roomId).emit("gameOver", result);
      delete rooms[roomId];
    });

    socket.on("disconnect", () => {
      console.log("🔴 User disconnected:", socket.id);
      for (let roomId in rooms) {
        rooms[roomId] = rooms[roomId].filter((player) => player.socketId !== socket.id);

        // Notify remaining players
        io.to(roomId).emit("roomUpdate", rooms[roomId]);

        if (rooms[roomId].length === 0) {
          delete rooms[roomId];
        }
      }
    });

    // Profile socket.io event
    socket.on('get-user-profile', async (username) => {
      const user = await User.findOne({ username });
      if (user) {
        socket.emit('user-profile-data', {
          username: user.username,
          email: user.email,
          walletBalance: user.walletBalance,
          totalGames: user.totalGames || 0,
          gamesWon: user.gamesWon || 0,
        });
      } else {
        socket.emit('user-profile-data', { error: 'User not found' });
      }
    });
  });
}

module.exports = initGameSocket;