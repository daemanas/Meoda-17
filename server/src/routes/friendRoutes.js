const express = require('express');
const controller = require('../controllers/friendController');
const validators = require('../validators/userValidators');
const validate = require('../middleware/validate');
const { requireUser } = require('../middleware/auth');
const asyncController = require('../utils/asyncController');

const router = express.Router();
const handlers = asyncController(controller);

router.use(requireUser);

router.get('/', handlers.list);
router.get('/requests', handlers.requests);
router.post('/requests', validators.friendRequest, validate, handlers.sendRequest);
router.post('/requests/:id/respond', validators.friendAction, validate, handlers.respond);
router.delete('/:id', handlers.remove);

module.exports = router;
