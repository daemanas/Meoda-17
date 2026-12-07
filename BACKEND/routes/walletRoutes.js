const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const walletController = require('../controllers/walletController');

// Get wallet balance
router.get('/:userId', verifyToken, walletController.getWalletBalance);

// Get wallet history
router.get('/history/:userId', verifyToken, walletController.getWalletHistory);

module.exports = router; 