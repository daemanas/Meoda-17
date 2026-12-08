const express = require('express');
const controller = require('../controllers/authController');
const validators = require('../validators/authValidators');
const validate = require('../middleware/validate');
const { requireUser } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.post('/register', authLimiter, validators.register, validate, handlers.register);
router.post('/login', authLimiter, validators.login, validate, handlers.login);
router.post('/verify-email', authLimiter, validators.verifyEmail, validate, handlers.verifyEmail);
router.post(
  '/resend-verification',
  authLimiter,
  validators.resendVerification,
  validate,
  handlers.resendVerification
);
router.post('/forgot-password', authLimiter, validators.forgotPassword, validate, handlers.forgotPassword);
router.post('/reset-password', authLimiter, validators.resetPassword, validate, handlers.resetPassword);

router.get('/me', requireUser, handlers.me);
router.patch('/change-password', requireUser, validators.changePassword, validate, handlers.changePassword);
router.post('/logout', requireUser, handlers.logout);

module.exports = router;
