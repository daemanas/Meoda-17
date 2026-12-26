const express = require('express');
const controller = require('../controllers/userController');
const validators = require('../validators/userValidators');
const validate = require('../middleware/validate');
const { requireUser, optionalUser } = require('../middleware/auth');
const { singleImage } = require('../middleware/upload');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.get('/me/stats', requireUser, handlers.myStats);
router.post('/favorites/:gameId', requireUser, handlers.toggleFavorite);
router.get('/:username/profile', optionalUser, handlers.publicProfile);

router.use(requireUser);
router.patch('/profile', validators.updateProfile, validate, handlers.updateProfile);
router.patch('/settings', handlers.updateSettings);
router.post('/avatar', singleImage('avatar'), handlers.uploadAvatar);
router.delete('/account', handlers.deleteAccount);

module.exports = router;
