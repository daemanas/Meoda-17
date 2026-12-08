const { body } = require('express-validator');

const updateProfile = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 24 })
    .withMessage('Username must be 3-24 characters')
    .matches(/^[a-zA-Z0-9_.-]+$/)
    .withMessage('Username may only contain letters, numbers, dot, dash and underscore'),
  body('bio').optional({ nullable: true }).isString().isLength({ max: 500 }).withMessage('Bio is too long'),
  body('location').optional({ nullable: true }).isString().isLength({ max: 100 }).withMessage('Location is too long'),
  body('phone').optional({ nullable: true }).isString().isLength({ max: 20 }),
];

const friendRequest = [
  body('username').trim().isLength({ min: 1, max: 60 }).withMessage('Enter a username or user id'),
];

const friendAction = [body('action').isIn(['accept', 'reject']).withMessage('Invalid action')];

module.exports = { updateProfile, friendRequest, friendAction };
