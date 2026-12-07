// Advanced Settings Management
class AdvancedSettingsManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.settings = {};
        this.init();
    }

    // Check authentication before initializing
    async checkAuthentication() {
        // Wait for authManager to be available
        let attempts = 0;
        while (!window.authManager && attempts < 10) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }

        if (!window.authManager) {
            console.error('AuthManager not available');
            return false;
        }

        if (!window.authManager.isLoggedIn()) {
            alert('❌ Please login to access settings!');
            window.location.href = 'login.html';
            return false;
        }

        // Verify token is valid
        const isTokenValid = await window.authManager.verifyToken();
        if (!isTokenValid) {
            alert('❌ Session expired. Please login again!');
            window.authManager.logout();
            return false;
        }

        return true;
    }

    async init() {
        // Check authentication first
        const isAuthenticated = await this.checkAuthentication();
        if (!isAuthenticated) {
            return;
        }

        this.loadCurrentSettings();
        this.setupEventListeners();
        this.updateNavigationUserInfo();
    }

    // Check if user is logged in
    checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }
    }

    // Load current user settings
    loadCurrentSettings() {
        const user = this.getCurrentUser();
        if (user) {
            // Load profile data
            this.loadProfileData(user);
            
            // Load saved settings from localStorage
            this.loadSavedSettings();
            
            // Update navigation user info
            this.updateNavigationUserInfo();
        }
    }

    // Load profile data
    loadProfileData(user) {
        // Username
        const usernameInput = document.getElementById('username');
        if (usernameInput) {
            usernameInput.placeholder = `Current: ${user.username}`;
        }

        // Profile picture
        const profilePic = document.getElementById('currentProfilePic');
        if (profilePic && user.profilePicture) {
            profilePic.src = user.profilePicture;
        }

        // Bio
        const bioInput = document.getElementById('bio');
        if (bioInput && user.bio) {
            bioInput.value = user.bio;
        }

        // Location
        const locationInput = document.getElementById('location');
        if (locationInput && user.location) {
            locationInput.value = user.location;
        }
    }

    // Load saved settings from localStorage
    loadSavedSettings() {
        // Game settings
        const gameVolume = localStorage.getItem('gameVolume') || 80;
        const musicVolume = localStorage.getItem('musicVolume') || 60;
        const sfxVolume = localStorage.getItem('sfxVolume') || 90;
        const gameSpeed = localStorage.getItem('gameSpeed') || 'normal';
        const difficulty = localStorage.getItem('difficulty') || 'medium';
        const autoSave = localStorage.getItem('autoSave') !== 'false';

        // Visual settings
        const theme = localStorage.getItem('theme') || 'light';
        const animationSpeed = localStorage.getItem('animationSpeed') || 'normal';
        const particleEffects = localStorage.getItem('particleEffects') !== 'false';
        const screenShake = localStorage.getItem('screenShake') !== 'false';

        // Notification settings
        const gameInvites = localStorage.getItem('gameInvites') !== 'false';
        const friendRequests = localStorage.getItem('friendRequests') !== 'false';
        const tournamentAlerts = localStorage.getItem('tournamentAlerts') !== 'false';
        const achievementAlerts = localStorage.getItem('achievementAlerts') !== 'false';
        const dailyRewards = localStorage.getItem('dailyRewards') !== 'false';
        const emailNotifications = localStorage.getItem('emailNotifications') === 'true';

        // Privacy settings
        const profileVisibility = localStorage.getItem('profileVisibility') || 'public';
        const onlineStatus = localStorage.getItem('onlineStatus') || 'visible';
        const gameHistory = localStorage.getItem('gameHistory') || 'public';
        const allowFriendRequests = localStorage.getItem('allowFriendRequests') !== 'false';

        // Apply settings to UI
        this.applySettingsToUI({
            gameVolume, musicVolume, sfxVolume, gameSpeed, difficulty, autoSave,
            theme, animationSpeed, particleEffects, screenShake,
            gameInvites, friendRequests, tournamentAlerts, achievementAlerts, dailyRewards, emailNotifications,
            profileVisibility, onlineStatus, gameHistory, allowFriendRequests
        });
    }

    // Apply settings to UI
    applySettingsToUI(settings) {
        // Game settings
        if (document.getElementById('gameVolume')) {
            document.getElementById('gameVolume').value = settings.gameVolume;
            document.querySelector('#gameVolume + .volume-value').textContent = settings.gameVolume + '%';
        }
        if (document.getElementById('musicVolume')) {
            document.getElementById('musicVolume').value = settings.musicVolume;
            document.querySelector('#musicVolume + .volume-value').textContent = settings.musicVolume + '%';
        }
        if (document.getElementById('sfxVolume')) {
            document.getElementById('sfxVolume').value = settings.sfxVolume;
            document.querySelector('#sfxVolume + .volume-value').textContent = settings.sfxVolume + '%';
        }
        if (document.getElementById('gameSpeed')) {
            document.getElementById('gameSpeed').value = settings.gameSpeed;
        }
        if (document.getElementById('difficulty')) {
            document.getElementById('difficulty').value = settings.difficulty;
        }
        if (document.getElementById('autoSave')) {
            document.getElementById('autoSave').checked = settings.autoSave;
        }

        // Visual settings
        if (document.getElementById('animationSpeed')) {
            document.getElementById('animationSpeed').value = settings.animationSpeed;
        }
        if (document.getElementById('particleEffects')) {
            document.getElementById('particleEffects').checked = settings.particleEffects;
        }
        if (document.getElementById('screenShake')) {
            document.getElementById('screenShake').checked = settings.screenShake;
        }

        // Notification settings
        if (document.getElementById('gameInvites')) {
            document.getElementById('gameInvites').checked = settings.gameInvites;
        }
        if (document.getElementById('friendRequests')) {
            document.getElementById('friendRequests').checked = settings.friendRequests;
        }
        if (document.getElementById('tournamentAlerts')) {
            document.getElementById('tournamentAlerts').checked = settings.tournamentAlerts;
        }
        if (document.getElementById('achievementAlerts')) {
            document.getElementById('achievementAlerts').checked = settings.achievementAlerts;
        }
        if (document.getElementById('dailyRewards')) {
            document.getElementById('dailyRewards').checked = settings.dailyRewards;
        }
        if (document.getElementById('emailNotifications')) {
            document.getElementById('emailNotifications').checked = settings.emailNotifications;
        }

        // Privacy settings
        if (document.getElementById('profileVisibility')) {
            document.getElementById('profileVisibility').value = settings.profileVisibility;
        }
        if (document.getElementById('onlineStatus')) {
            document.getElementById('onlineStatus').value = settings.onlineStatus;
        }
        if (document.getElementById('gameHistory')) {
            document.getElementById('gameHistory').value = settings.gameHistory;
        }
        if (document.getElementById('allowFriendRequests')) {
            document.getElementById('allowFriendRequests').checked = settings.allowFriendRequests;
        }

        // Apply theme
        this.applyTheme(settings.theme);
    }

    // Setup event listeners
    setupEventListeners() {
        // Profile picture upload
        const profilePictureInput = document.getElementById('profilePictureInput');
        if (profilePictureInput) {
            profilePictureInput.addEventListener('change', (e) => {
                this.handleProfilePictureUpload(e.target.files[0]);
            });
        }

        // Current picture click
        const currentPicture = document.querySelector('.current-picture');
        if (currentPicture) {
            currentPicture.addEventListener('click', () => {
                document.getElementById('profilePictureInput').click();
            });
        }

        // Settings change events
        this.setupSettingsChangeEvents();
    }

    // Setup volume sliders
    setupVolumeSliders() {
        const volumeSliders = ['gameVolume', 'musicVolume', 'sfxVolume'];
        
        volumeSliders.forEach(id => {
            const slider = document.getElementById(id);
            if (slider) {
                slider.addEventListener('input', (e) => {
                    const value = e.target.value;
                    const valueDisplay = e.target.nextElementSibling;
                    if (valueDisplay) {
                        valueDisplay.textContent = value + '%';
                    }
                    localStorage.setItem(id, value);
                });
            }
        });
    }

    // Setup theme selector
    setupThemeSelector() {
        const themeOptions = document.querySelectorAll('.theme-option');
        themeOptions.forEach(option => {
            option.addEventListener('click', () => {
                const theme = option.dataset.theme;
                this.applyTheme(theme);
                
                // Update active state
                themeOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
            });
        });
    }

    // Apply theme
    applyTheme(theme) {
        document.body.classList.remove('light', 'dark', 'neon', 'gaming');
        document.body.classList.add(theme);
        localStorage.setItem('theme', theme);
    }

    // Setup settings change events
    setupSettingsChangeEvents() {
        // Game settings
        const gameSettings = ['gameSpeed', 'difficulty', 'autoSave'];
        gameSettings.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => {
                    localStorage.setItem(id, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
                });
            }
        });

        // Visual settings
        const visualSettings = ['animationSpeed', 'particleEffects', 'screenShake'];
        visualSettings.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => {
                    localStorage.setItem(id, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
                });
            }
        });

        // Notification settings
        const notificationSettings = ['gameInvites', 'friendRequests', 'tournamentAlerts', 'achievementAlerts', 'dailyRewards', 'emailNotifications'];
        notificationSettings.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => {
                    localStorage.setItem(id, e.target.checked);
                });
            }
        });

        // Privacy settings
        const privacySettings = ['profileVisibility', 'onlineStatus', 'gameHistory', 'allowFriendRequests'];
        privacySettings.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => {
                    localStorage.setItem(id, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
                });
            }
        });
    }

    // Handle profile picture upload
    async handleProfilePictureUpload(file) {
        if (!file) return;

        // Validate file
        if (!this.validateImageFile(file)) {
            alert('Please select a valid image file (JPG, PNG, GIF) under 5MB');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('profilePicture', file);

            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/settings/upload-profile-picture`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                
                // Update profile picture in UI
                const profilePic = document.getElementById('currentProfilePic');
                if (profilePic) {
                    profilePic.src = data.profilePictureUrl;
                }

                // Update localStorage
                const user = this.getCurrentUser();
                user.profilePicture = data.profilePictureUrl;
                localStorage.setItem('user', JSON.stringify(user));

                alert('✅ Profile picture updated successfully!');
            } else {
                throw new Error('Failed to upload profile picture');
            }
        } catch (error) {
            console.error('Profile picture upload error:', error);
            alert('❌ Failed to upload profile picture. Please try again.');
        }
    }

    // Validate image file
    validateImageFile(file) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        const maxSize = 5 * 1024 * 1024; // 5MB

        return validTypes.includes(file.type) && file.size <= maxSize;
    }

    // Get current user from localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Update navigation user info
    updateNavigationUserInfo() {
        const user = this.getCurrentUser();
        if (user) {
            const userName = document.getElementById('userName');
            const userAvatar = document.getElementById('userAvatar');
            const userBalance = document.getElementById('userBalance');
            
            if (userName && user.username) {
                userName.textContent = user.username;
            }
            
            if (userAvatar && user.username) {
                userAvatar.textContent = user.username.charAt(0).toUpperCase();
            }
            
            if (userBalance && user.walletBalance !== undefined) {
                userBalance.textContent = `₹ ${user.walletBalance.toFixed(2)}`;
            }
        }
    }

    // Change username
    async changeUsername() {
        const newUsername = document.getElementById("username").value.trim();
        if (!newUsername) {
            alert("⚠ Please enter a valid username!");
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/settings/update-username`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username: newUsername })
            });

            if (response.ok) {
                const data = await response.json();
                // Update localStorage
                const user = this.getCurrentUser();
                user.username = newUsername;
                localStorage.setItem('user', JSON.stringify(user));
                
                alert("✅ Username updated successfully!");
                location.reload();
            } else {
                const error = await response.json();
                alert(`❌ ${error.message || 'Failed to update username'}`);
            }
        } catch (error) {
            console.error('Username update error:', error);
            alert("❌ Failed to update username. Please try again.");
        }
    }

    // Update bio
    async updateBio() {
        const bio = document.getElementById("bio").value.trim();
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/settings/update-bio`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ bio })
            });

            if (response.ok) {
                // Update localStorage
                const user = this.getCurrentUser();
                user.bio = bio;
                localStorage.setItem('user', JSON.stringify(user));
                
                alert("✅ Bio updated successfully!");
            } else {
                const error = await response.json();
                alert(`❌ ${error.message || 'Failed to update bio'}`);
            }
        } catch (error) {
            console.error('Bio update error:', error);
            alert("❌ Failed to update bio. Please try again.");
        }
    }

    // Update location
    async updateLocation() {
        const location = document.getElementById("location").value.trim();
        
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/settings/update-location`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ location })
            });

            if (response.ok) {
                // Update localStorage
                const user = this.getCurrentUser();
                user.location = location;
                localStorage.setItem('user', JSON.stringify(user));
                
                alert("✅ Location updated successfully!");
            } else {
                const error = await response.json();
                alert(`❌ ${error.message || 'Failed to update location'}`);
            }
        } catch (error) {
            console.error('Location update error:', error);
            alert("❌ Failed to update location. Please try again.");
        }
    }

    // Save all settings
    async saveAllSettings() {
        try {
            // Check if user is logged in
            if (!window.authManager || !window.authManager.isLoggedIn()) {
                alert("❌ Please login first!");
                window.location.href = 'login.html';
                return;
            }

            // Verify token is still valid
            const isTokenValid = await window.authManager.verifyToken();
            if (!isTokenValid) {
                alert("❌ Session expired. Please login again!");
                window.authManager.logout();
                return;
            }

            const token = window.authManager.getToken();
            const settings = this.collectAllSettings();
            console.log('Saving settings:', settings); // Debug log
            
            const response = await fetch(`${this.apiUrl}/settings/save-all`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });

            console.log('Response status:', response.status); // Debug log

            if (response.status === 401) {
                alert("❌ Session expired. Please login again!");
                window.authManager.logout();
                return;
            }

            if (response.ok) {
                const data = await response.json();
                console.log('Settings saved:', data); // Debug log
                alert("✅ All settings saved successfully!");
                
                // Update localStorage with saved settings
                this.saveSettingsToLocalStorage(settings);
            } else {
                const error = await response.json();
                console.error('Server error:', error); // Debug log
                alert(`❌ ${error.message || 'Failed to save settings'}`);
            }
        } catch (error) {
            console.error('Save settings error:', error);
            
            if (error.message.includes('Authentication failed') || error.message.includes('No authentication token')) {
                alert("❌ Please login first!");
                window.location.href = 'login.html';
                return;
            }
            
            // If backend is not available, save to localStorage only
            if (error.message.includes('fetch')) {
                const settings = this.collectAllSettings();
                this.saveSettingsToLocalStorage(settings);
                alert("⚠️ Backend not available. Settings saved locally only.");
            } else {
                alert("❌ Failed to save settings. Please try again.");
            }
        }
    }

    // Save settings to localStorage
    saveSettingsToLocalStorage(settings) {
        // Save game settings
        if (settings.gameSettings) {
            Object.keys(settings.gameSettings).forEach(key => {
                localStorage.setItem(key, settings.gameSettings[key]);
            });
        }
        
        // Save visual settings
        if (settings.visualSettings) {
            Object.keys(settings.visualSettings).forEach(key => {
                localStorage.setItem(key, settings.visualSettings[key]);
            });
        }
        
        // Save notification settings
        if (settings.notificationSettings) {
            Object.keys(settings.notificationSettings).forEach(key => {
                localStorage.setItem(key, settings.notificationSettings[key]);
            });
        }
        
        // Save privacy settings
        if (settings.privacySettings) {
            Object.keys(settings.privacySettings).forEach(key => {
                localStorage.setItem(key, settings.privacySettings[key]);
            });
        }
    }

    // Collect all settings
    collectAllSettings() {
        const settings = {
            gameSettings: {
                gameVolume: parseInt(document.getElementById('gameVolume')?.value) || 80,
                musicVolume: parseInt(document.getElementById('musicVolume')?.value) || 60,
                sfxVolume: parseInt(document.getElementById('sfxVolume')?.value) || 90,
                gameSpeed: document.getElementById('gameSpeed')?.value || 'normal',
                difficulty: document.getElementById('difficulty')?.value || 'medium',
                autoSave: document.getElementById('autoSave')?.checked || false
            },
            visualSettings: {
                theme: localStorage.getItem('theme') || 'light',
                animationSpeed: document.getElementById('animationSpeed')?.value || 'normal',
                particleEffects: document.getElementById('particleEffects')?.checked || false,
                screenShake: document.getElementById('screenShake')?.checked || false
            },
            notificationSettings: {
                gameInvites: document.getElementById('gameInvites')?.checked || false,
                friendRequests: document.getElementById('friendRequests')?.checked || false,
                tournamentAlerts: document.getElementById('tournamentAlerts')?.checked || false,
                achievementAlerts: document.getElementById('achievementAlerts')?.checked || false,
                dailyRewards: document.getElementById('dailyRewards')?.checked || false,
                emailNotifications: document.getElementById('emailNotifications')?.checked || false
            },
            privacySettings: {
                profileVisibility: document.getElementById('profileVisibility')?.value || 'public',
                onlineStatus: document.getElementById('onlineStatus')?.value || 'visible',
                gameHistory: document.getElementById('gameHistory')?.value || 'public',
                allowFriendRequests: document.getElementById('allowFriendRequests')?.checked || false
            }
        };

        console.log('Collected settings:', settings); // Debug log
        return settings;
    }

    // Reset all settings
    resetSettings() {
        const confirmReset = confirm("⚠ Are you sure you want to reset all settings to default? This action cannot be undone!");
        if (!confirmReset) return;

        // Clear all localStorage settings
        const settingsToClear = [
            'gameVolume', 'musicVolume', 'sfxVolume', 'gameSpeed', 'difficulty', 'autoSave',
            'theme', 'animationSpeed', 'particleEffects', 'screenShake',
            'gameInvites', 'friendRequests', 'tournamentAlerts', 'achievementAlerts', 'dailyRewards', 'emailNotifications',
            'profileVisibility', 'onlineStatus', 'gameHistory', 'allowFriendRequests'
        ];

        settingsToClear.forEach(setting => {
            localStorage.removeItem(setting);
        });

        alert("✅ All settings have been reset to default!");
        location.reload();
    }

    // Cancel changes
    cancelChanges() {
        const confirmCancel = confirm("Are you sure you want to cancel? All unsaved changes will be lost.");
        if (confirmCancel) {
            window.location.href = 'profile.html';
        }
    }

    // Logout
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert("You have been logged out successfully!");
        window.location.href = "login.html";
    }

    // Delete account
    async deleteAccount() {
        const confirmDelete = confirm("⚠ Are you sure you want to delete your account permanently? This action cannot be undone!");
        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/settings/delete-account`, {
                method: "DELETE",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                alert("🗑 Account deleted successfully!");
                window.location.href = "register.html";
            } else {
                const error = await response.json();
                alert(`❌ ${error.message || 'Failed to delete account'}`);
            }
        } catch (error) {
            console.error('Delete account error:', error);
            alert("❌ Failed to delete account. Please try again.");
        }
    }
}

// Test function to check settings save
window.testSettingsSave = async function() {
    const settingsManager = new AdvancedSettingsManager();
    const settings = settingsManager.collectAllSettings();
    console.log('Test settings:', settings);
    
    try {
        // Check if user is logged in
        if (!window.authManager || !window.authManager.isLoggedIn()) {
            alert('❌ Please login first!');
            window.location.href = 'login.html';
            return;
        }

        // Verify token is still valid
        const isTokenValid = await window.authManager.verifyToken();
        if (!isTokenValid) {
            alert('❌ Session expired. Please login again!');
            window.authManager.logout();
            return;
        }

        const token = window.authManager.getToken();
        
        const response = await fetch('http://localhost:5000/api/settings/save-all', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(settings)
        });
        
        console.log('Test response status:', response.status);
        
        if (response.status === 401) {
            alert('❌ Session expired. Please login again!');
            window.authManager.logout();
            return;
        }
        
        const data = await response.json();
        console.log('Test response data:', data);
        
        if (response.ok) {
            alert('✅ Test successful! Settings saved.');
        } else {
            alert(`❌ Test failed: ${data.message}`);
        }
    } catch (error) {
        console.error('Test error:', error);
        
        if (error.message.includes('Authentication failed') || error.message.includes('No authentication token')) {
            alert('❌ Please login first!');
            window.location.href = 'login.html';
            return;
        }
        
        alert(`❌ Test error: ${error.message}`);
    }
};

// Initialize advanced settings manager
const advancedSettingsManager = new AdvancedSettingsManager();

// Global functions for HTML onclick events
window.changeUsername = () => advancedSettingsManager.changeUsername();
window.updateBio = () => advancedSettingsManager.updateBio();
window.updateLocation = () => advancedSettingsManager.updateLocation();
window.saveAllSettings = () => advancedSettingsManager.saveAllSettings();
window.resetSettings = () => advancedSettingsManager.resetSettings();
window.cancelChanges = () => advancedSettingsManager.cancelChanges();
window.logout = () => advancedSettingsManager.logout();
window.deleteAccount = () => advancedSettingsManager.deleteAccount(); 