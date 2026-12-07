// controllers/gameController.js

// Dummy list of games
exports.getAvailableGames = (req, res) => {
  res.json({
    games: [
      { name: 'Ludo', type: 'Ludo 2P' },
      { name: 'Ludo', type: 'Ludo 4P' },
      { name: 'Snake', type: 'Snake 2P' },
      { name: 'Snake', type: 'Snake 4P' },
      { name: 'Car', type: 'Car' },
      { name: 'BlockBlast', type: 'BlockBlast' },
    ],
  });
};

// Create or join a game room (dummy implementation)
exports.createOrJoinRoom = (req, res) => {
  // In real app, implement room creation/join logic
  const { roomName, game, entryFee } = req.body;
  if (!roomName || !game) {
    return res.status(400).json({ success: false, message: 'Missing roomName or game' });
  }
  // Dummy response
  res.json({ success: true, room: { roomName, game, entryFee, code: Math.random().toString(36).substr(2, 6) } });
}; 