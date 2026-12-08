const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const gameRoutes = require('./gameRoutes');
const playRoutes = require('./playRoutes');
const friendRoutes = require('./friendRoutes');
const notificationRoutes = require('./notificationRoutes');
const siteRoutes = require('./siteRoutes');
const adminRoutes = require('./admin');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/games', gameRoutes);
router.use('/play', playRoutes);
router.use('/friends', friendRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/', siteRoutes);

module.exports = router;
