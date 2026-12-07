// Auth routes


// routes/authRoutes.js

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Registration route
router.post('/register', authController.register);

// Login route
router.post('/login', authController.login);

// Get current user's profile
router.get('/me', verifyToken, authController.getUserProfile);

// Verify token route
router.get('/verify', verifyToken, authController.verifyToken);

module.exports = router;