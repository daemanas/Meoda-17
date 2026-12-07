const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/profile-pictures/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + req.user._id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
}).single('profilePicture');

exports.updateUsername = async (req, res) => {
  try {
    const { username } = req.body;
    
    if (!username || username.trim().length < 3) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username must be at least 3 characters long' 
      });
    }

    // Check if username already exists
    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username already taken' 
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.username = username.trim();
    await user.save();

    res.json({ 
      success: true, 
      message: 'Username updated successfully',
      username: user.username 
    });
  } catch (err) {
    console.error('Update username error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update username' 
    });
  }
};

exports.updateBio = async (req, res) => {
  try {
    const { bio } = req.body;
    
    if (bio && bio.length > 500) {
      return res.status(400).json({ 
        success: false, 
        message: 'Bio must be less than 500 characters' 
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.bio = bio || '';
    await user.save();

    res.json({ 
      success: true, 
      message: 'Bio updated successfully',
      bio: user.bio 
    });
  } catch (err) {
    console.error('Update bio error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update bio' 
    });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { location } = req.body;
    
    if (location && location.length > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Location must be less than 100 characters' 
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.location = location || '';
    await user.save();

    res.json({ 
      success: true, 
      message: 'Location updated successfully',
      location: user.location 
    });
  } catch (err) {
    console.error('Update location error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update location' 
    });
  }
};

exports.uploadProfilePicture = async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ 
        success: false, 
        message: err.message 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    try {
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: 'User not found' 
        });
      }

      // Delete old profile picture if exists
      if (user.profilePicture && user.profilePicture !== 'assets/default-avatar.png') {
        const oldPicturePath = path.join(__dirname, '..', user.profilePicture);
        if (fs.existsSync(oldPicturePath)) {
          fs.unlinkSync(oldPicturePath);
        }
      }

      // Update user with new profile picture path
      const profilePictureUrl = req.file.path.replace(/\\/g, '/'); // Convert Windows path to URL format
      user.profilePicture = profilePictureUrl;
      await user.save();

      res.json({ 
        success: true, 
        message: 'Profile picture uploaded successfully',
        profilePictureUrl: profilePictureUrl 
      });
    } catch (error) {
      console.error('Upload profile picture error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to upload profile picture' 
      });
    }
  });
};

exports.saveAllSettings = async (req, res) => {
  try {
    console.log('Received settings data:', req.body); // Debug log
    
    const { gameSettings, visualSettings, notificationSettings, privacySettings } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('User not found:', req.user._id); // Debug log
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    console.log('Current user settings:', user.settings); // Debug log

    // Initialize settings if they don't exist
    if (!user.settings) {
      user.settings = {
        gameSettings: {},
        visualSettings: {},
        notificationSettings: {},
        privacySettings: {}
      };
    }

    // Update settings with proper error handling
    if (gameSettings) {
      user.settings.gameSettings = { 
        ...user.settings.gameSettings, 
        ...gameSettings 
      };
      console.log('Updated game settings:', user.settings.gameSettings); // Debug log
    }
    
    if (visualSettings) {
      user.settings.visualSettings = { 
        ...user.settings.visualSettings, 
        ...visualSettings 
      };
      console.log('Updated visual settings:', user.settings.visualSettings); // Debug log
    }
    
    if (notificationSettings) {
      user.settings.notificationSettings = { 
        ...user.settings.notificationSettings, 
        ...notificationSettings 
      };
      console.log('Updated notification settings:', user.settings.notificationSettings); // Debug log
    }
    
    if (privacySettings) {
      user.settings.privacySettings = { 
        ...user.settings.privacySettings, 
        ...privacySettings 
      };
      console.log('Updated privacy settings:', user.settings.privacySettings); // Debug log
    }

    await user.save();
    console.log('Settings saved successfully for user:', user._id); // Debug log

    res.json({ 
      success: true, 
      message: 'Settings saved successfully',
      settings: user.settings 
    });
  } catch (err) {
    console.error('Save settings error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to save settings: ' + err.message 
    });
  }
};

exports.getUserSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({ 
      success: true, 
      settings: user.settings 
    });
  } catch (err) {
    console.error('Get settings error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get settings' 
    });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Delete profile picture if exists
    if (user.profilePicture && user.profilePicture !== 'assets/default-avatar.png') {
      const picturePath = path.join(__dirname, '..', user.profilePicture);
      if (fs.existsSync(picturePath)) {
        fs.unlinkSync(picturePath);
      }
    }

    // Delete user account
    await User.findByIdAndDelete(req.user._id);

    res.json({ 
      success: true, 
      message: 'Account deleted successfully' 
    });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete account' 
    });
  }
}; 