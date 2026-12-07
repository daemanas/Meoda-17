// Authentication utility functions
class AuthManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.checkAuthStatus();
        this.setupLogout();
    }

    // Check if user is logged in
    isLoggedIn() {
        const token = localStorage.getItem('token');
        return !!token;
    }

    // Get current user data
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Get auth token
    getToken() {
        return localStorage.getItem('token');
    }

    // Logout user
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }

    // Check auth status and update UI
    checkAuthStatus() {
        const authButtons = document.getElementById('authButtons');
        const userInfo = document.getElementById('userInfo');
        
        if (this.isLoggedIn()) {
            // User is logged in
            if (authButtons) {
                authButtons.innerHTML = `
                    <span class="user-welcome">Welcome, ${this.getCurrentUser()?.username || 'User'}</span>
                    <button class="btn-logout" onclick="authManager.logout()">Logout</button>
                `;
            }
            
            // Hide login/register pages if user is already logged in
            if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
                window.location.href = 'index.html';
            }
        } else {
            // User is not logged in
            if (authButtons) {
                authButtons.innerHTML = `
                    <a href="login.html" class="btn-login">Login</a>
                    <a href="register.html" class="btn-register">Register</a>
                `;
            }
            
            // Redirect to login if trying to access protected pages
            const protectedPages = ['wallet.html', 'profile.html', 'games.html', 'custom-room.html', 'settings.html'];
            const currentPage = window.location.pathname.split('/').pop();
            
            if (protectedPages.includes(currentPage)) {
                window.location.href = 'login.html';
            }
        }
    }

    // Setup logout functionality
    setupLogout() {
        // Add logout event listeners
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-logout')) {
                this.logout();
            }
        });
    }

    // Make authenticated API requests
    async makeAuthenticatedRequest(url, options = {}) {
        const token = this.getToken();
        
        if (!token) {
            throw new Error('No authentication token found');
        }

        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };

        const finalOptions = { ...defaultOptions, ...options };
        
        const response = await fetch(url, finalOptions);
        
        if (response.status === 401) {
            // Token expired or invalid
            this.logout();
            throw new Error('Authentication failed');
        }
        
        return response;
    }

    // Verify token with backend
    async verifyToken() {
        try {
            const response = await this.makeAuthenticatedRequest(`${this.apiUrl}/auth/verify`);
            return response.ok;
        } catch (error) {
            console.error('Token verification failed:', error);
            return false;
        }
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Export for use in other files
window.authManager = authManager; 