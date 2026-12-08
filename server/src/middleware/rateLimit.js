const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const skip = () => env.nodeEnv === 'test';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 400 : 2000,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 30 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { success: false, message: 'Too many authentication attempts. Try again later.' },
});

const scoreLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { success: false, message: 'Too many score submissions.' },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: env.isProd ? 5 : 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip,
  message: { success: false, message: 'Too many messages sent. Please try again later.' },
});

module.exports = { apiLimiter, authLimiter, scoreLimiter, contactLimiter };
