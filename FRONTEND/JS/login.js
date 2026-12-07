// Login functionality
class LoginManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.form = document.getElementById('loginForm');
        this.messageDiv = document.getElementById('loginMessage');
        this.submitBtn = this.form.querySelector('.login-btn');
        
        this.form.addEventListener('submit', (e) => this.handleLogin(e));
        
        // Check if user is already logged in
        this.checkAuthStatus();
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(this.form);
        const email = formData.get('email');
        const password = formData.get('password');
        
        if (!email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }
        
        this.setLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Store token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                this.showMessage('Login successful! Redirecting...', 'success');
                
                // Redirect to home page after 1 second
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                this.showMessage(data.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('Network error. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    showMessage(message, type = 'info') {
        this.messageDiv.textContent = message;
        this.messageDiv.className = `message ${type}`;
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            this.messageDiv.style.display = 'none';
        }, 5000);
    }

    setLoading(loading) {
        if (loading) {
            this.submitBtn.classList.add('loading');
            this.submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Logging in...';
            this.submitBtn.disabled = true;
        } else {
            this.submitBtn.classList.remove('loading');
            this.submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            this.submitBtn.disabled = false;
        }
    }

    checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            // User is already logged in, redirect to home
            window.location.href = 'index.html';
        }
    }
}

// Initialize login manager when page loads
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});

// Forgot password functionality
document.getElementById('forgotPassword')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Forgot password functionality will be implemented soon!');
}); 