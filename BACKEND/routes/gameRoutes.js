// Game routes



// routes/gameRoutes.js

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const gameController = require('../controllers/gameController');

// Get list of available games (optional route)
router.get('/list', gameController.getAvailableGames);

// Create or join a game room
router.post('/room', verifyToken, gameController.createOrJoinRoom);

module.exports = router;