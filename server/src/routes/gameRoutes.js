const express = require('express');
const controller = require('../controllers/gameController');
const { optionalUser } = require('../middleware/auth');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.get('/home', handlers.home);
router.get('/categories', handlers.categories);
router.get('/leaderboard', handlers.globalLeaderboard);
router.get('/:slug/leaderboard', handlers.leaderboard);
router.get('/:slug', optionalUser, handlers.detail);
router.get('/', handlers.list);

module.exports = router;
