const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const withdrawController = require('../controllers/withdrawController');

router.post('/', verifyToken, withdrawController.requestWithdraw);

module.exports = router; 