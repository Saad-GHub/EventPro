document.addEventListener('DOMContentLoaded', async () => {
    const res = await fetch('/api/events');
    const events = await res.json();
    const grid = document.getElementById('eventsGrid');
    
    events.forEach(e => {
        grid.innerHTML += `
            <div class="card" style="margin-bottom:0; transition: transform 0.3s;">
                <h3 style="color: var(--primary);">${e.EventName}</h3>
                <p>📍 ${e.VenueName}</p>
                <p>📅 ${new Date(e.EventDate).toDateString()}</p>
                <!-- Notice we use RemainingCapacity here now! -->
                <p style="margin-top: 1rem; font-weight: bold;">Tickets Left: ${e.RemainingCapacity}</p>
            </div>
        `;
    });
});
let allEvents = [];

async function loadEvents() {
    const res = await fetch('/api/events');
    allEvents = await res.json();
    displayEvents(allEvents);
}

function displayEvents(events) {
    const grid = document.getElementById('eventsGrid');
    grid.innerHTML = '';
    
    events.forEach(e => {
        // AUTOMATED STATUS BADGE LOGIC
        const isSoldOut = e.RemainingCapacity <= 0;
        const statusHTML = isSoldOut 
            ? '<span class="badge red" style="font-size: 0.8rem; padding: 2px 6px; background: #fee2e2; color: #991b1b; border-radius: 4px; margin-left: 10px;">SOLD OUT</span>' 
            : `<span class="badge green" style="font-size: 0.8rem; padding: 2px 6px; background: #dcfce7; color: #166534; border-radius: 4px; margin-left: 10px;">${e.RemainingCapacity} Left</span>`;

        // THE BUTTON LOGIC
        // If sold out, show a disabled grey button. If available, show the blue Book button.
        const actionButton = isSoldOut
            ? `<button style="background: #ccc; color: #666; padding: 8px 16px; border: none; border-radius: 4px; cursor: not-allowed; font-weight: bold;">Sold Out</button>`
            : `<a href="book.html" style="background: #2563eb; color: white; text-decoration: none; padding: 8px 16px; border-radius: 4px; font-weight: bold; transition: background 0.3s;">Book Ticket</a>`;

        // THE NEW CARD HTML WITH FLEXBOX
       // Replace the innerHTML template inside your events.forEach loop in home.js
grid.innerHTML += `
    <div class="card" style="
        opacity: ${isSoldOut ? '0.75' : '1'}; 
        display: flex; 
        flex-direction: column; 
        justify-content: space-between; 
        padding: 20px; 
        border-radius: 12px; 
        background: rgba(255, 255, 255, 0.9); 
        backdrop-filter: blur(5px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        border: 1px solid rgba(255, 255, 255, 0.6);
        min-height: 200px;
    ">
        
        <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px;">
                <h3 style="color: #1e293b; margin: 0; font-size: 1.25rem; font-weight: 700; line-height: 1.3;">
                    ${e.EventName}
                </h3>
                <div style="flex-shrink: 0;">
                    ${statusHTML}
                </div>
            </div>
            
            <p style="margin: 6px 0; color: #4b5563; font-size: 0.95rem; display: flex; align-items: center; gap: 6px;">
                📍 ${e.VenueName}
            </p>
            <p style="margin: 6px 0; color: #6b7280; font-size: 0.9rem; display: flex; align-items: center; gap: 6px;">
                📅 ${new Date(e.EventDate).toDateString()}
            </p>
        </div>

        <div style="margin-top: 18px; width: 100%;">
            ${isSoldOut
                ? `<button disabled style="width: 100%; text-align: center; background: #e2e8f0; color: #94a3b8; padding: 10px; border: none; border-radius: 6px; font-weight: 600; cursor: not-allowed; font-size: 0.95rem;">Sold Out</button>`
                : `<a href="book.html" style="display: block; text-align: center; background: #4F46E5; color: white; text-decoration: none; padding: 10px; border-radius: 6px; font-weight: 600; font-size: 0.95rem; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2); transition: background 0.2s;">Book Ticket</a>`
            }
        </div>
        
    </div>
`;
    });
}

// SEARCH FILTER LOGIC
function filterEvents() {
    const term = document.getElementById('eventSearch').value.toLowerCase();
    const filtered = allEvents.filter(e => 
        e.EventName.toLowerCase().includes(term) || 
        e.VenueName.toLowerCase().includes(term)
    );
    displayEvents(filtered);
}

document.addEventListener('DOMContentLoaded', loadEvents);