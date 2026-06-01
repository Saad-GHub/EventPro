document.addEventListener('DOMContentLoaded', async () => {
    // 1. Load active events into the dropdown
    try {
        const res = await fetch('/api/events');
        const events = await res.json();
        const eventSelect = document.getElementById('vEvent');
        eventSelect.innerHTML = '<option value="" disabled selected>Select Current Event...</option>';
        
        events.forEach(e => {
            eventSelect.innerHTML += `<option value="${e.EventID}">${e.EventName}</option>`;
        });
    } catch (err) {
        console.error("Error loading events:", err);
    }
});

// 2. Handle Validation Submit
document.getElementById('validateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const payload = {
        eventID: document.getElementById('vEvent').value,
        ticketNo: document.getElementById('vTicketNo').value
    };

    const resultDiv = document.getElementById('validationResult');
    resultDiv.innerHTML = 'Checking...'; // Loading state

    try {
        const res = await fetch('/api/validate', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.ok) {
    // THE FIX: Check for our custom database string 'Yes'
    const hasFood = data.attendee.RefreshmentStatus === 'Yes';
    
    let refreshmentText = hasFood 
        ? "🍔 Refreshment Included" 
        : "❌ No Food";
        
    let badgeColor = hasFood ? "#166534" : "#991b1b"; // Deep green for food, red for none

    resultDiv.innerHTML = `
        <div style="background: #dcfce7; color: #166534; padding: 15px; border-radius: 8px; border: 2px solid #22c55e;">
            <h3 style="margin:0;">✅ ACCESS GRANTED</h3>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${data.attendee.FullName}</p>
            <p style="margin: 5px 0;"><strong>Type:</strong> ${data.attendee.TicketType}</p>
            <p style="margin: 5px 0; font-weight: bold; color: ${badgeColor};">${refreshmentText}</p>
        </div>
    `;
    document.getElementById('vTicketNo').value = ''; // Clear out input
} else {
            // Failed! Red badge with the SQL Error Message
            resultDiv.innerHTML = `
                <div style="background: #fee2e2; color: #991b1b; padding: 15px; border-radius: 8px; border: 2px solid #ef4444;">
                    <strong>${data.error}</strong>
                </div>
            `;
        }
    } catch (err) {
        resultDiv.innerHTML = `<span style="color: red;">System Connection Error</span>`;
    }
});