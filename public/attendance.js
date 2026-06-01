async function loadDetailedAttendance() {
    const res = await fetch('/api/event-attendance');
    const data = await res.json();
    
    const grid = document.getElementById('eventStatsGrid');
    grid.innerHTML = ''; // Clear existing

    data.forEach(event => {
        // Color coding the attendance rate
        let rateColor = event.AttendanceRate > 75 ? 'green' : (event.AttendanceRate > 40 ? 'orange' : 'red');

        grid.innerHTML += `
            <div class="card" style="border-top: 5px solid ${rateColor};">
                <h3 style="margin-bottom: 5px;">${event.EventName}</h3>
                <p style="font-size: 0.8rem; color: gray; margin-bottom: 10px;">📍 ${event.VenueName}</p>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <p><strong>${event.TotalArrived}</strong> / ${event.TotalBookings}</p>
                        <p style="font-size: 0.7rem;">Guests Present</p>
                    </div>
                    <div style="text-align: right;">
                        <h2 style="color: ${rateColor}">${event.AttendanceRate}%</h2>
                    </div>
                </div>
                <div style="background: #eee; height: 8px; border-radius: 4px; margin-top: 10px; overflow: hidden;">
                    <div style="background: ${rateColor}; width: ${event.AttendanceRate}%; height: 100%;"></div>
                </div>
            </div>
        `;
    });
}

// Ensure this runs on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDetailedAttendance();
    // Keep your existing attendance list table loader here too
});
// 1. New function to fetch and build the log
async function loadLiveLog() {
    try {
        const res = await fetch('/api/attendance-log');
        const logs = await res.json();
        
        const tbody = document.querySelector('#logTable tbody');
        if (!tbody) return; // Failsafe
        
        tbody.innerHTML = ''; // Clear loading state

        logs.forEach(log => {
            // Format the SQL timestamp into a readable 12-hour clock time
            const timeString = new Date(log.ActionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            tbody.innerHTML += `
                <tr>
                    <td style="color: #16a34a; font-weight: bold;">${timeString}</td>
                    <td>${log.FullName}</td>
                    <td>${log.EventName}</td>
                    <td>#${log.EventTicketNo}</td>
                </tr>
            `;
        });

        if (logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center;">No check-ins yet.</td></tr>`;
        }

    } catch (err) {
        console.error("Error loading live log:", err);
    }
}

// 2. Update your existing listener to call BOTH functions
document.addEventListener('DOMContentLoaded', () => {
    loadDetailedAttendance(); // The progress bars we built earlier
    loadLiveLog();            // The new live table
});
// 1. New function to fetch and build the log
async function loadLiveLog() {
    try {
        const res = await fetch('/api/attendance-log');
        const logs = await res.json();
        
        const tbody = document.querySelector('#logTable tbody');
        if (!tbody) return; // Failsafe
        
        tbody.innerHTML = ''; // Clear loading state

        logs.forEach(log => {
            // Format the SQL timestamp into a readable 12-hour clock time
            const timeString = new Date(log.ActionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            tbody.innerHTML += `
                <tr>
                    <td style="color: #16a34a; font-weight: bold;">${timeString}</td>
                    <td>${log.FullName}</td>
                    <td>${log.EventName}</td>
                    <td>#${log.EventTicketNo}</td>
                </tr>
            `;
        });

        if (logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center;">No check-ins yet.</td></tr>`;
        }

    } catch (err) {
        console.error("Error loading live log:", err);
    }
}

// 2. Update your existing listener to call BOTH functions
document.addEventListener('DOMContentLoaded', () => {
    loadDetailedAttendance(); // The progress bars we built earlier
    loadLiveLog();            // The new live table
});