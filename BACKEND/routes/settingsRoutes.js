const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const settingsController = require('../controllers/settingsController');

// Profile settings
router.post('/update-username', verifyToken, settingsController.updateUsername);
router.post('/update-bio', verifyToken, settingsController.updateBio);
router.post('/update-location', verifyToken, settingsController.updateLocation);
router.post('/upload-profile-picture', verifyToken, settingsController.uploadProfilePicture);

// Settings management
router.post('/save-all', verifyToken, settingsController.saveAllSettings);
router.get('/get-settings', verifyToken, settingsController.getUserSettings);

// Account management
router.delete('/delete-account', verifyToken, settingsController.deleteAccount);

module.exports = router; 