// Transaction routes


// routes/transactionRoutes.js

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const transactionController = require('../controllers/transactionController');

// Get user's transaction history
router.get('/history', verifyToken, transactionController.getTransactionHistory);

module.exports = router;