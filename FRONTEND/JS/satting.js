// Settings management
class SettingsManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.checkAuthStatus();
        this.loadCurrentSettings();
        this.setupEventListeners();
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
            const usernameInput = document.getElementById('username');
            if (usernameInput) {
                usernameInput.placeholder = `Current: ${user.username}`;
            }
        }
    }

    // Get current user from localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Setup event listeners
    setupEventListeners() {
        // Theme change
        const themeSelect = document.getElementById('theme');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.changeTheme(e.target.value);
            });
        }

        // Notifications toggle
        const notificationsCheckbox = document.getElementById('notifications');
        if (notificationsCheckbox) {
            notificationsCheckbox.addEventListener('change', (e) => {
                this.toggleNotifications(e.target.checked);
            });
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

    // Change theme
    changeTheme(theme) {
        // Remove existing theme class
        document.body.classList.remove("light", "dark", "neon");

        // Add selected theme
        document.body.classList.add(theme);

        // Save in localStorage for persistence
        localStorage.setItem("theme", theme);
        
        alert(`🎨 Theme switched to: ${theme}`);
    }

    // Toggle notifications
    toggleNotifications(enabled) {
        localStorage.setItem('notifications', enabled);
        alert(`🔔 Notifications ${enabled ? "enabled" : "disabled"}`);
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

// Initialize settings manager
const settingsManager = new SettingsManager();

// Global functions for HTML onclick events
window.changeUsername = () => settingsManager.changeUsername();
window.changeTheme = () => settingsManager.changeTheme(document.getElementById('theme').value);
window.logout = () => settingsManager.logout();
window.deleteAccount = () => settingsManager.deleteAccount();

// Load stored theme on page load
window.addEventListener("DOMContentLoaded", () => {
    const storedTheme = localStorage.getItem("theme") || "light";
    const themeSelect = document.getElementById("theme");
    if (themeSelect) {
        themeSelect.value = storedTheme;
        document.body.classList.add(storedTheme);
    }

    // Load notification preference
    const notificationsEnabled = localStorage.getItem('notifications') !== 'false';
    const notificationsCheckbox = document.getElementById('notifications');
    if (notificationsCheckbox) {
        notificationsCheckbox.checked = notificationsEnabled;
    }
});