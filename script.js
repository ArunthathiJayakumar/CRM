// Demo button functionality
const demoButtons = document.querySelectorAll('.btn-secondary');
demoButtons.forEach(button => {
    if (button.textContent.includes('Watch Demo') || button.textContent.includes('Schedule Demo')) {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('📹 Demo video coming soon! Contact us for a personalized tour at demo@portalcrm.com');
        });
    }
});

// Login Modal Functions
function openLoginModal() {
    document.getElementById('loginModal').classList.add('show');
}

function closeLoginModal() {
    document.getElementById('loginModal').classList.remove('show');
}

// Handle login form submission
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Get users from localStorage
    const storedUsers = localStorage.getItem('crmUsers');
    let users = [];
    
    if (storedUsers) {
        users = JSON.parse(storedUsers);
    } else {
        // Default admin user
        users = [
            {
                id: 'USR-001',
                name: 'Admin User',
                email: 'admin@dhanavruksha.com',
                role: 'admin',
                password: 'admin123'
            }
        ];
    }
    
    // Find user by email and password
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Update last login
        user.lastLogin = new Date().toISOString();
        localStorage.setItem('crmUsers', JSON.stringify(users));
        
        // Store current user session
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(user));
        }
        
        closeLoginModal();
        showNotification(`Welcome back, ${user.name}!`, 'success');
        
        // Redirect based on role after 1 second
        setTimeout(() => {
            if (user.role === 'admin') {
                window.location.href = 'user-management.html';
            } else if (user.role === 'sales') {
                window.location.href = 'sales-pipeline.html';
            } else {
                window.location.href = 'tasks.html';
            }
        }, 1500);
    } else {
        showNotification('Invalid email or password. Please try again.', 'error');
    }
}

// Check if user is already logged in
function checkUserSession() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        showNotification(`Welcome back, ${user.name}!`, 'success');
    }
}

// Initialize login check
document.addEventListener('DOMContentLoaded', () => {
    checkUserSession();
});

// Close modal when clicking outside
window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    if (event.target === loginModal) {
        closeLoginModal();
    }
}
