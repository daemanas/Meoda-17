const { body } = require('express-validator');
const { ADMIN_ROLES, GAME_ORIENTATIONS, GAME_STATUSES, USER_STATUSES } = require('../config/constants');

const adminLogin = [
  body('email').trim().isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password required'),
];

const createAdmin = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name is required'),
  body('email').trim().isEmail().normalizeEmail(),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters'),
  body('role').isIn(ADMIN_ROLES).withMessage('Invalid role'),
];

const updateAdmin = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('role').optional().isIn(ADMIN_ROLES),
  body('isActive').optional().isBoolean(),
  body('password').optional().isLength({ min: 8, max: 72 }),
];

const createGame = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Game name is required'),
  body('slug').optional().trim().matches(/^[a-z0-9-]+$/).withMessage('Slug must be lowercase letters, numbers and dashes'),
  body('description').optional().isString().isLength({ max: 4000 }),
  body('category').optional({ nullable: true }).isMongoId().withMessage('Invalid category'),
  body('status').optional().isIn(GAME_STATUSES),
  body('orientation').optional().isIn(GAME_ORIENTATIONS),
  body('maxScore').optional().isInt({ min: 1 }),
];

const updateGame = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }),
  body('slug').optional().trim().matches(/^[a-z0-9-]+$/),
  body('status').optional().isIn(GAME_STATUSES),
  body('orientation').optional().isIn(GAME_ORIENTATIONS),
  body('maxScore').optional().isInt({ min: 1 }),
  body('supportedPlayers.min').optional().isInt({ min: 1, max: 16 }),
  body('supportedPlayers.max').optional().isInt({ min: 1, max: 16 }),
];

const createCategory = [
  body('name').trim().isLength({ min: 2, max: 40 }).withMessage('Category name is required'),
  body('slug').optional().trim().matches(/^[a-z0-9-]+$/),
];

const createBanner = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Banner title required'),
  body('section').optional().isIn(['home', 'games', 'announcement']),
];

const sendNotification = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Title required'),
  body('message').trim().isLength({ min: 2, max: 1000 }).withMessage('Message required'),
  body('audience').optional().isIn(['all', 'user']),
  body('userId').optional().isMongoId(),
  body('type').optional().isIn(['system', 'game', 'friend', 'achievement', 'announcement', 'account']),
];

const updateUser = [
  body('username').optional().trim().isLength({ min: 3, max: 24 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('bio').optional({ nullable: true }).isString().isLength({ max: 500 }),
  body('location').optional({ nullable: true }).isString().isLength({ max: 100 }),
  body('status').optional().isIn(USER_STATUSES),
  body('emailVerified').optional().isBoolean(),
];

module.exports = {
  adminLogin,
  createAdmin,
  updateAdmin,
  createGame,
  updateGame,
  createCategory,
  createBanner,
  sendNotification,
  updateUser,
};
