const express = require('express');
const controller = require('../controllers/notificationController');
const { requireUser } = require('../middleware/auth');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.use(requireUser);

router.get('/', handlers.list);
router.get('/unread-count', handlers.unreadCount);
router.post('/read-all', handlers.markAllRead);
router.post('/:id/read', handlers.markRead);
router.delete('/:id', handlers.remove);

module.exports = router;
