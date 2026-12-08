const { body } = require('express-validator');

const register = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 24 })
    .withMessage('Username must be 3-24 characters')
    .matches(/^[a-zA-Z0-9_.-]+$/)
    .withMessage('Username may only contain letters, numbers, dot, dash and underscore'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters'),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 20 }).withMessage('Phone is too long'),
];

const login = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

const verifyEmail = [
  body('token').isString().isLength({ min: 10, max: 200 }).withMessage('Verification token is invalid'),
];

const forgotPassword = [body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail()];
const resendVerification = [body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail()];

const resetPassword = [
  body('token').isString().isLength({ min: 10, max: 200 }).withMessage('Reset token is invalid'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters'),
];

const changePassword = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8, max: 72 }).withMessage('New password must be 8-72 characters'),
];

module.exports = { register, login, verifyEmail, resendVerification, forgotPassword, resetPassword, changePassword };
