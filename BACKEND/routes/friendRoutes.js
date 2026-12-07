const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const friendController = require('../controllers/friendController');

router.post('/add', verifyToken, friendController.addFriend);
router.post('/invite', verifyToken, friendController.inviteFriend);

module.exports = router; 