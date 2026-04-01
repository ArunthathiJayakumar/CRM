// Workflow Automation JavaScript

let automationRules = {
    autoAssign: false,
    reminders: true,
    statusUpdates: false
};

let automationLog = [];
let autoAssignments = [];
let scheduledNotifications = [];
let statusUpdates = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadAutomationSettings();
    displayAutomationStats();
    populateSalesExecutives();
    displayRecentActivities();
    startAutomationEngine();
});

// Load automation settings from localStorage
function loadAutomationSettings() {
    const stored = localStorage.getItem('automationRules');
    if (stored) {
        automationRules = JSON.parse(stored);
        
        // Update toggle switches
        document.getElementById('autoAssignToggle').checked = automationRules.autoAssign;
        document.getElementById('remindersToggle').checked = automationRules.reminders;
        document.getElementById('statusUpdateToggle').checked = automationRules.statusUpdates;
    }
    
    // Load log
    const storedLog = localStorage.getItem('automationLog');
    if (storedLog) {
        automationLog = JSON.parse(storedLog);
        displayLog();
    }
}

// Toggle automation feature
function toggleAutomation(feature) {
    automationRules[feature] = document.getElementById(`${feature}Toggle`).checked;
    localStorage.setItem('automationRules', JSON.stringify(automationRules));
    
    addLogEntry(feature, `${feature.charAt(0).toUpperCase() + feature.slice(1).replace(/([A-Z])/g, ' $1')} ${automationRules[feature] ? 'enabled' : 'disabled'}`);
    
    showNotification(
        `${feature.replace(/([A-Z])/g, ' $1')} ${automationRules[feature] ? 'enabled' : 'disabled'}`,
        'success'
    );
}

// Populate sales executives list
function populateSalesExecutives() {
    // Get users from user management
    const storedUsers = localStorage.getItem('crmUsers');
    let users = [];
    
    if (storedUsers) {
        users = JSON.parse(storedUsers);
    } else {
        // Default placeholder users
        users = [
            { id: 'user2', name: 'Sales Executive 1', role: 'sales' },
            { id: 'user3', name: 'Sales Executive 2', role: 'sales' }
        ];
    }
    
    const container = document.getElementById('salesExecutivesList');
    const salesExecs = users.filter(u => u.role === 'sales' || u.role === 'admin');
    
    if (salesExecs.length === 0) {
        container.innerHTML = '<p style="color: #888;">No sales executives found. Please create users with Sales Executive role.</p>';
        return;
    }
    
    container.innerHTML = salesExecs.map(user => `
        <label class="checkbox-label">
            <input type="checkbox" value="${user.id}" checked>
            <span>${user.name}</span>
        </label>
    `).join('');
}

// Display automation statistics
function displayAutomationStats() {
    const today = new Date().toDateString();
    
    const todaysAutoAssigns = autoAssignments.filter(a => 
        new Date(a.timestamp).toDateString() === today
    ).length;
    
    const todaysReminders = scheduledNotifications.filter(n => 
        new Date(n.timestamp).toDateString() === today
    ).length;
    
    const todaysStatusUpdates = statusUpdates.filter(s => 
        new Date(s.timestamp).toDateString() === today
    ).length;
    
    const activeRules = Object.values(automationRules).filter(v => v).length;
    
    document.getElementById('activeRules').textContent = activeRules;
    document.getElementById('autoAssigned').textContent = todaysAutoAssigns;
    document.getElementById('remindersSent').textContent = todaysReminders;
    document.getElementById('statusUpdates').textContent = todaysStatusUpdates;
}

// Add log entry
function addLogEntry(type, message) {
    const entry = {
        id: `LOG-${Date.now()}`,
        type: type,
        message: message,
        timestamp: new Date().toISOString()
    };
    
    automationLog.unshift(entry); // Add to beginning
    
    // Keep only last 100 entries
    if (automationLog.length > 100) {
        automationLog = automationLog.slice(0, 100);
    }
    
    localStorage.setItem('automationLog', JSON.stringify(automationLog));
    displayLog();
    displayAutomationStats();
}

// Display log
function displayLog() {
    const container = document.getElementById('automationLog');
    
    if (automationLog.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem;">No automation activities yet</p>';
        return;
    }
    
    container.innerHTML = automationLog.map(entry => `
        <div class="log-entry ${entry.type}">
            <div class="log-icon">
                <i class="fas fa-${getLogIcon(entry.type)}"></i>
            </div>
            <div class="log-details">
                <div class="log-message">${entry.message}</div>
                <div class="log-time">${formatLogTime(entry.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

// Get icon for log type
function getLogIcon(type) {
    switch(type) {
        case 'auto-assign': return 'user-tag';
        case 'reminder': return 'bell';
        case 'status-update': return 'sync-alt';
        default: return 'bolt';
    }
}

// Format log time
function formatLogTime(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Filter log
function filterLog() {
    const filter = document.getElementById('logFilter').value;
    const container = document.getElementById('automationLog');
    
    let filtered = automationLog;
    if (filter !== 'all') {
        filtered = automationLog.filter(entry => entry.type === filter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem;">No activities found</p>';
        return;
    }
    
    container.innerHTML = filtered.map(entry => `
        <div class="log-entry ${entry.type}">
            <div class="log-icon">
                <i class="fas fa-${getLogIcon(entry.type)}"></i>
            </div>
            <div class="log-details">
                <div class="log-message">${entry.message}</div>
                <div class="log-time">${formatLogTime(entry.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

// Clear log
function clearLog() {
    if (confirm('Are you sure you want to clear the automation log?')) {
        automationLog = [];
        localStorage.removeItem('automationLog');
        displayLog();
        showNotification('Automation log cleared', 'success');
    }
}

// Display recent activities
function displayRecentActivities() {
    // Recent auto-assignments
    const recentAssignsContainer = document.getElementById('recentAutoAssigns');
    if (autoAssignments.length === 0) {
        recentAssignsContainer.innerHTML = '<p style="color: #888; font-size: 0.9rem;">No auto-assignments yet</p>';
    } else {
        recentAssignsContainer.innerHTML = autoAssignments.slice(0, 5).map(assign => `
            <div class="item-row">
                <i class="fas fa-user-tag"></i>
                <div class="item-content">
                    <div class="item-title">${assign.leadName} → ${assign.assigneeName}</div>
                    <div class="item-time">${formatLogTime(assign.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Upcoming notifications
    const upcomingNotifContainer = document.getElementById('upcomingNotifications');
    if (scheduledNotifications.length === 0) {
        upcomingNotifContainer.innerHTML = '<p style="color: #888; font-size: 0.9rem;">No scheduled notifications</p>';
    } else {
        upcomingNotifContainer.innerHTML = scheduledNotifications.slice(0, 5).map(notif => `
            <div class="item-row">
                <i class="fas fa-bell"></i>
                <div class="item-content">
                    <div class="item-title">${notif.title}</div>
                    <div class="item-time">${formatLogTime(notif.scheduledTime)}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Recent status updates
    const recentStatusContainer = document.getElementById('recentStatusUpdates');
    if (statusUpdates.length === 0) {
        recentStatusContainer.innerHTML = '<p style="color: #888; font-size: 0.9rem;">No automatic status updates yet</p>';
    } else {
        recentStatusContainer.innerHTML = statusUpdates.slice(0, 5).map(update => `
            <div class="item-row">
                <i class="fas fa-sync-alt"></i>
                <div class="item-content">
                    <div class="item-title">${update.itemName}: ${update.oldStatus} → ${update.newStatus}</div>
                    <div class="item-time">${formatLogTime(update.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }
}

// Simulate auto-assignment (for demo)
function simulateAutoAssignment() {
    if (!automationRules.autoAssign) return;
    
    const leadNames = ['New Lead - ABC Corp', 'New Lead - XYZ Inc', 'Website Inquiry - John Doe'];
    const assigneeNames = ['Sales Exec 1', 'Sales Exec 2', 'Admin User'];
    
    const randomLead = leadNames[Math.floor(Math.random() * leadNames.length)];
    const randomAssignee = assigneeNames[Math.floor(Math.random() * assigneeNames.length)];
    
    const assignment = {
        id: `ASSIGN-${Date.now()}`,
        leadName: randomLead,
        assigneeName: randomAssignee,
        timestamp: new Date().toISOString()
    };
    
    autoAssignments.unshift(assignment);
    addLogEntry('auto-assign', `Auto-assigned "${randomLead}" to ${randomAssignee}`);
    displayRecentActivities();
    displayAutomationStats();
}

// Simulate reminder (for demo)
function simulateReminder() {
    if (!automationRules.reminders) return;
    
    const reminderTitles = [
        'Follow up with ABC Corp',
        'Call John Davidson',
        'Send proposal to XYZ Inc',
        'Meeting preparation - TechVision'
    ];
    
    const randomTitle = reminderTitles[Math.floor(Math.random() * reminderTitles.length)];
    
    const notification = {
        id: `NOTIF-${Date.now()}`,
        title: randomTitle,
        scheduledTime: new Date().toISOString(),
        timestamp: new Date().toISOString()
    };
    
    scheduledNotifications.unshift(notification);
    addLogEntry('reminder', `Sent reminder: "${randomTitle}"`);
    displayRecentActivities();
    displayAutomationStats();
    
    // Show browser notification
    showBrowserNotification(randomTitle, 'Task reminder due now');
}

// Show browser notification
function showBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🔔</text></svg>'
        });
    }
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Start automation engine (simulation)
function startAutomationEngine() {
    // Request notification permission
    requestNotificationPermission();
    
    // Simulate automation activities every 30 seconds
    setInterval(() => {
        if (Math.random() > 0.5) simulateAutoAssignment();
        if (Math.random() > 0.5) simulateReminder();
    }, 30000);
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    Object.assign(notification.style, {
        position: 'fixed',
        top: '100px',
        right: '20px',
        background: type === 'success' ? '#28a745' : '#17a2b8',
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        zIndex: '10000',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontWeight: '600',
        animation: 'slideInRight 0.3s ease',
        maxWidth: '400px'
    });
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

console.log('Workflow Automation JS loaded');
