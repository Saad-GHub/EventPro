// 1. Function to load Venues and Organizers into the dropdowns
async function loadDropdowns() {
    try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        
        const venueSelect = document.getElementById('oVenue');
        const orgSelect = document.getElementById('oOrg');
        
        // Clear existing options just in case
        venueSelect.innerHTML = '';
        orgSelect.innerHTML = '';

        data.venues.forEach(v => {
            venueSelect.innerHTML += `<option value="${v.VenueID}">${v.VenueName}</option>`;
        });
        
        data.organizers.forEach(o => {
            orgSelect.innerHTML += `<option value="${o.OrgID}">${o.OrgName}</option>`;
        });
    } catch (err) {
        console.error("Error loading metadata:", err);
    }
}

// 2. Function to load active events into the management table
async function loadManagementTable() {
    try {
        const res = await fetch('/api/events');
        const events = await res.json();
        const tbody = document.querySelector('#manageEventsTable tbody');
        
        if (!tbody) return; // Skip if table doesn't exist
        tbody.innerHTML = '';

        events.forEach(e => {
            tbody.innerHTML += `
                <tr>
                    <td>${e.EventName}</td>
                    <td>${new Date(e.EventDate).toDateString()}</td>
                    <td>
                        <button class="btn" style="background: #ef4444; padding: 5px 10px;" onclick="endEvent(${e.EventID})">End & Purge</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error("Error loading events:", err);
    }
}

// 3. Form Submit Logic (Publish Event)
const form = document.getElementById('orgForm');
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: document.getElementById('oName').value, 
            date: document.getElementById('oDate').value,
            venue: document.getElementById('oVenue').value, 
            org: document.getElementById('oOrg').value,
            tickets: document.getElementById('oTick').value
        };
        const res = await fetch('/api/events', { 
            method: 'POST', 
            headers: {'Content-Type': 'application/json'}, 
            body: JSON.stringify(payload) 
        });
        if(res.ok) { 
            alert("Event Published Successfully!"); 
            location.reload(); // Reload the page to update the table
        }
    });
}

// 4. Delete Logic
async function endEvent(id) {
    if (confirm("Are you absolutely sure? This will delete all tickets and attendance data for this event forever.")) {
        const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
        if (res.ok) {
            alert("Event purged from database.");
            location.reload(); 
        } else {
            alert("Error deleting event.");
        }
    }
}

// 5. RUN EVERYTHING WHEN THE PAGE LOADS
document.addEventListener('DOMContentLoaded', () => {
    loadDropdowns();
    loadManagementTable();
});