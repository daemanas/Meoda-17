const express = require('express');
const controller = require('../controllers/playController');
const { requireUser, requireGame } = require('../middleware/auth');
const { scoreLimiter } = require('../middleware/rateLimit');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.post('/:slug/start', requireUser, handlers.start);

router.post('/score', requireGame, scoreLimiter, handlers.score);
router.post('/finish', requireGame, handlers.finish);
router.post('/pause', requireGame, handlers.pause);
router.post('/resume', requireGame, handlers.resume);
router.post('/error', requireGame, handlers.reportError);
router.get('/session', requireGame, handlers.status);

module.exports = router;
