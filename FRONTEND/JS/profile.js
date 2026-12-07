// Profile management
class ProfileManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.checkAuthStatus();
        this.loadUserProfile();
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

    // Load user profile from API
    async loadUserProfile() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiUrl}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.displayUserProfile(data.user);
            } else {
                throw new Error('Failed to load profile');
            }
        } catch (error) {
            console.error('Profile loading error:', error);
            this.displayUserProfile(this.getCurrentUser());
        }
    }

    // Display user profile in UI
    displayUserProfile(user) {
        const profileInfo = document.querySelector('.profile-info');
        if (profileInfo && user) {
            profileInfo.innerHTML = `
                <p><strong>Username:</strong> ${user.username || 'N/A'}</p>
                <p><strong>Email:</strong> ${user.email || 'N/A'}</p>
                <p><strong>Wallet Balance:</strong> ₹${user.walletBalance || 0}</p>
                <p><strong>Total Games Played:</strong> ${user.totalGames || 0}</p>
                <p><strong>Games Won:</strong> ${user.gamesWon || 0}</p>
                <p><strong>Member Since:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
            `;
        }
    }

    // Get current user from localStorage
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Setup event listeners
    setupEventListeners() {
        // Logout button
        const logoutBtn = document.querySelector('.btn-secondary');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }

        // Edit profile button
        const editBtn = document.querySelector('.btn-primary a');
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'settings.html';
            });
        }
    }

    // Logout user
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert('You have been logged out successfully!');
        window.location.href = 'login.html';
    }
}

// Initialize profile manager when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ProfileManager();
});