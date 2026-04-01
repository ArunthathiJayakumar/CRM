// Client Information Management JavaScript

let clients = [];
let uploadedFile = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadClients();
    displayClients();
    updateSummary();
});

// Preview uploaded file
function previewFile() {
    const fileInput = document.getElementById('proposalUpload');
    const filePreview = document.getElementById('filePreview');
    
    if (fileInput.files && fileInput.files[0]) {
        uploadedFile = fileInput.files[0];
        const fileName = uploadedFile.name;
        const fileSize = (uploadedFile.size / 1024).toFixed(2); // KB
        
        let icon = 'fa-file';
        if (fileName.endsWith('.pdf')) icon = 'fa-file-pdf';
        else if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) icon = 'fa-file-word';
        else if (fileName.endsWith('.jpg') || fileName.endsWith('.png')) icon = 'fa-file-image';
        
        filePreview.innerHTML = `
            <i class="fas ${icon}"></i>
            <strong>${fileName}</strong> (${fileSize} KB)
        `;
        filePreview.classList.add('show');
    }
}

// Clear file preview
function clearFilePreview() {
    uploadedFile = null;
    const fileInput = document.getElementById('proposalUpload');
    const filePreview = document.getElementById('filePreview');
    
    if (fileInput) fileInput.value = '';
    if (filePreview) filePreview.classList.remove('show');
}

// Add new client
function addClient(event) {
    event.preventDefault();
    
    const clientName = document.getElementById('clientName').value.trim();
    const meetingNotes = document.getElementById('meetingNotes').value.trim();
    
    // Create client object
    const client = {
        id: generateClientId(),
        name: clientName,
        meetingNotes: meetingNotes,
        proposal: uploadedFile ? {
            name: uploadedFile.name,
            size: uploadedFile.size,
            type: uploadedFile.type,
            data: null // Will be populated if FileReader is used
        } : null,
        addedDate: new Date().toISOString()
    };
    
    // If file was uploaded, convert to base64 for storage
    if (uploadedFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            client.proposal.data = e.target.result;
            
            // Save to array and localStorage
            clients.push(client);
            saveClients();
            
            // Reset form and refresh display
            document.getElementById('clientForm').reset();
            clearFilePreview();
            displayClients();
            updateSummary();
            
            showNotification('Client added successfully!', 'success');
        };
        reader.readAsDataURL(uploadedFile);
    } else {
        // No file, just save directly
        clients.push(client);
        saveClients();
        
        // Reset form
        document.getElementById('clientForm').reset();
        clearFilePreview();
        
        // Refresh display
        displayClients();
        updateSummary();
        
        showNotification('Client added successfully!', 'success');
    }
}

// Generate unique client ID
function generateClientId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `CLT-${timestamp}-${random}`;
}

// Save clients to localStorage
function saveClients() {
    localStorage.setItem('clientInformation', JSON.stringify(clients));
}

// Load clients from localStorage
function loadClients() {
    const stored = localStorage.getItem('clientInformation');
    if (stored) {
        clients = JSON.parse(stored);
    }
}

// Display clients in table
function displayClients() {
    const tbody = document.getElementById('clientTableBody');
    
    if (clients.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 3rem; color: #888;">
                    <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                    No clients added yet. Add your first client using the form above.
                </td>
            </tr>
        `;
        return;
    }
    
    // Sort by date (most recent first)
    const sortedClients = [...clients].sort((a, b) => 
        new Date(b.addedDate) - new Date(a.addedDate)
    );
    
    tbody.innerHTML = sortedClients.map((client, index) => {
        const shortId = client.id.split('-')[1];
        const date = new Date(client.addedDate);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        return `
            <tr>
                <td class="client-id">#${index + 1}</td>
                <td class="client-name">${client.name}</td>
                <td class="meeting-notes">${escapeHtml(client.meetingNotes)}</td>
                <td class="proposal-cell">
                    ${client.proposal ? `
                        <a href="${client.proposal.data}" download="${client.proposal.name}" class="proposal-link">
                            <i class="fas fa-download"></i>
                            <span>${truncateFileName(client.proposal.name, 20)}</span>
                        </a>
                    ` : '<span class="no-proposal">No Proposal</span>'}
                </td>
                <td class="added-date">${formattedDate}</td>
                <td class="actions">
                    <button class="btn-action btn-view" onclick="viewClient('${client.id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteClient('${client.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// View client details
function viewClient(clientId) {
    const client = clients.find(c => c.id === clientId);
    if (!client) return;
    
    const date = new Date(client.addedDate);
    const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    let details = `CLIENT INFORMATION\n`;
    details += `${'='.repeat(50)}\n\n`;
    details += `Client ID: ${client.id}\n`;
    details += `Client Name: ${client.name}\n`;
    details += `Added Date: ${formattedDate}\n\n`;
    details += `MEETING NOTES\n`;
    details += `${'-'.repeat(50)}\n`;
    details += `${client.meetingNotes}\n\n`;
    
    if (client.proposal) {
        details += `PROPOSAL\n`;
        details += `${'-'.repeat(50)}\n`;
        details += `File Name: ${client.proposal.name}\n`;
        details += `File Size: ${(client.proposal.size / 1024).toFixed(2)} KB\n`;
        details += `File Type: ${client.proposal.type || 'Unknown'}\n`;
    } else {
        details += `PROPOSAL\n`;
        details += `${'-'.repeat(50)}\n`;
        details += `No proposal uploaded\n`;
    }
    
    alert(details);
}

// Delete client
function deleteClient(clientId) {
    if (confirm('Are you sure you want to delete this client? This action cannot be undone.')) {
        clients = clients.filter(c => c.id !== clientId);
        saveClients();
        displayClients();
        updateSummary();
        showNotification('Client deleted successfully!', 'success');
    }
}

// Update summary cards
function updateSummary() {
    const totalClients = clients.length;
    const withProposals = clients.filter(c => c.proposal !== null).length;
    
    // Count clients added in the last 7 days
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentAdditions = clients.filter(c => 
        new Date(c.addedDate) >= oneWeekAgo
    ).length;
    
    document.getElementById('totalClients').textContent = totalClients;
    document.getElementById('withProposals').textContent = withProposals;
    document.getElementById('recentAdditions').textContent = recentAdditions;
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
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
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Utility: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}

// Utility: Truncate file name
function truncateFileName(name, maxLength) {
    if (name.length <= maxLength) return name;
    const ext = name.split('.').pop();
    const baseName = name.substring(0, maxLength - ext.length - 2);
    return `${baseName}...${ext}`;
}

console.log('Client Info JS loaded');
