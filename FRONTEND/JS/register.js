// Registration functionality
class RegisterManager {
    constructor() {
        this.apiUrl = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.form = document.getElementById('registerForm');
        this.messageDiv = document.getElementById('registerMessage');
        this.submitBtn = this.form.querySelector('.login-btn');
        
        this.form.addEventListener('submit', (e) => this.handleRegister(e));
        
        // Check if user is already logged in
        this.checkAuthStatus();
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const formData = new FormData(this.form);
        const username = formData.get('username');
        const email = formData.get('email');
        const phone = formData.get('phone');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        // Validation
        if (!username || !email || !phone || !password || !confirmPassword) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showMessage('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showMessage('Password must be at least 6 characters long', 'error');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showMessage('Please enter a valid email address', 'error');
            return;
        }
        
        this.setLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    email,
                    phone,
                    password
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Registration successful! Please login.', 'success');
                
                // Redirect to login page after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                this.showMessage(data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showMessage('Network error. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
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
            this.submitBtn.innerHTML = '<i class="fas fa-spinner"></i> Creating Account...';
            this.submitBtn.disabled = true;
        } else {
            this.submitBtn.classList.remove('loading');
            this.submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Register';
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

// Initialize register manager when page loads
document.addEventListener('DOMContentLoaded', () => {
    new RegisterManager();
}); 