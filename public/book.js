document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 1. LOAD EVENTS FIRST
        const eventSelect = document.getElementById('bEvent');
        // This clears out any existing options and sets a default prompt
        eventSelect.innerHTML = '<option value="" disabled selected>Select an Event...</option>'; 
        
        const eventRes = await fetch('/api/events');
        const events = await eventRes.json();
        
        events.forEach(e => {
            // Optional Pro-Tip: Only show events that are not sold out!
            if (e.RemainingCapacity > 0) {
                eventSelect.innerHTML += `<option value="${e.EventID}">${e.EventName} (${e.RemainingCapacity} left)</option>`;
            }
        });

        // 2. LOAD DYNAMIC PRICES SECOND
        const typeSelect = document.getElementById('bType');
        // THIS IS THE FIX: This line completely deletes your old hardcoded HTML prices
        typeSelect.innerHTML = ''; 
        
        const priceRes = await fetch('/api/prices');
        const prices = await priceRes.json();
        
        prices.forEach(p => {
            typeSelect.innerHTML += `<option value="${p.TypeName}">${p.TypeName} (Rs. ${p.BasePrice})</option>`;
        });

    } catch (err) {
        console.error("Error loading booking dropdowns:", err);
    }
});

// 3. HANDLE THE BOOKING SUBMISSION
const form = document.querySelector('form'); // Grabs the booking form
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
      // Inside public/book.js -> form.addEventListener('submit')
const payload = {
    name: document.getElementById('bName').value,
    email: document.getElementById('bEmail').value,
    eventID: document.getElementById('bEvent').value,
    type: document.getElementById('bType').value,
    
    // THE FIX: Since it is a dropdown list, grab the .value ('0' or '1')
    refreshment: parseInt(document.getElementById('bRef').value) 
};

        try {
            const res = await fetch('/api/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (res.ok) {
                // Shows the new Event-Specific Ticket Number!
                alert(`🎉 Booking Successful!\n\nYour Event Ticket Number is: #${data.eventTicketNo}\n(Please save this number for entry)`);
                form.reset(); // Clears the form for the next user
                location.reload(); // Reloads to update the tickets left
            } else {
                alert("Error: " + data.error);
            }
        } catch (err) {
            alert("System error. Please check if the server is running.");
        }
    });
}