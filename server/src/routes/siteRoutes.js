const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/siteController');
const validate = require('../middleware/validate');
const { contactLimiter } = require('../middleware/rateLimit');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

const contactValidation = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your name'),
  body('email').trim().isEmail().withMessage('Please enter a valid email').normalizeEmail(),
  body('subject').trim().isLength({ min: 2, max: 120 }).withMessage('Please enter a subject'),
  body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Please enter a message'),
];

router.get('/site', handlers.site);
router.get('/banners', handlers.banners);
router.post('/contact', contactLimiter, contactValidation, validate, handlers.contact);

module.exports = router;
