// Payment routes


// routes/paymentRoutes.js

const express = require('express');
const router = express.Router();
// const authenticateToken = require('../middlewares/authMiddleware');
const { verifyToken } = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

// Create Razorpay order
router.post('/create-order', verifyToken , paymentController.createOrder);

// Verify payment and update wallet
router.post('/verify-payment', verifyToken, paymentController.verifyPayment);

module.exports = router;