const express = require('express');
const { sql, poolPromise } = require('./db');
const app = express();

app.use(express.json());
app.use(express.static('public')); 

// 1. Get Events (Now uses our View!)
app.get('/api/events', async (req, res) => {
    try {
        const pool = await poolPromise;
        // The View handles all the complex JOIN logic automatically
        const result = await pool.request().query('SELECT * FROM vw_EventDashboard');
        res.json(result.recordset);
    } catch(err) { res.status(500).send(err.message); }
});

// Replace your existing /api/book route with this
app.post('/api/book', async (req, res) => {
    const { name, email, eventID, type, refreshment } = req.body;
    try {
        // Inside server.js -> app.post('/api/book')
const pool = await poolPromise;
const result = await pool.request()
    .input('FullName', sql.NVarChar, name)
    .input('Email', sql.NVarChar, email)
    .input('EventID', sql.Int, eventID)
    .input('TicketType', sql.NVarChar, type)
    .input('HasRefreshment', sql.Bit, refreshment) // Explicitly maps to SQL BIT
    .execute('sp_BookTicket');
            
        // Now sending back the specific Event Ticket Number!
        res.status(201).json({ 
            systemID: result.recordset[0].TicketID,
            eventTicketNo: result.recordset[0].EventTicketNo 
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.patch('/api/validate', async (req, res) => {
    const { eventID, ticketNo } = req.body;
    
    // Safety check to ensure parameters aren't undefined
    if (!eventID || !ticketNo) {
        return res.status(400).json({ error: "Missing Event Selection or Ticket Number." });
    }

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('EventID', sql.Int, eventID)
            .input('EventTicketNo', sql.Int, ticketNo)
            .execute('sp_ValidateTicket');
            
        // Check if SQL returned any rows
        if (result.recordset.length === 0) {
            return res.status(404).json({ error: "No data returned from ticket verification." });
        }

        // THE FIX: Pass the raw row data directly to the web app
        // This includes FullName, TicketType, and RefreshmentStatus ('Yes' / 'No')
        res.status(200).json({ 
            success: true, 
            attendee: result.recordset[0] 
        });

    } catch (err) {
        // Captures your database THROW exceptions ('ALREADY USED', etc.)
        res.status(400).json({ error: err.message });
    }
});
// 4. Attendance Stats (Now uses our View!)
app.get('/api/attendance', async (req, res) => {
    try {
        const pool = await poolPromise;
        // Grabbing aggregated data from the View
        const stats = await pool.request().query(`
            SELECT SUM(TicketsSold) as TotalBooked, SUM(TotalCheckedIn) as TotalCheckedIn 
            FROM vw_EventDashboard
        `);
        const list = await pool.request().query(`
            SELECT t.TicketID, u.FullName, e.EventName, t.IsCheckedIn 
            FROM Tickets t JOIN Users u ON t.UserID = u.UserID JOIN Events e ON t.EventID = e.EventID
            ORDER BY t.BookingDate DESC
        `);
        res.json({ stats: stats.recordset[0], tickets: list.recordset });
    } catch(err) { res.status(500).send(err.message); }
});

// 5. Organizer Metadata
app.get('/api/metadata', async (req, res) => {
    const pool = await poolPromise;
    const venues = await pool.request().query('SELECT * FROM Venues');
    const orgs = await pool.request().query('SELECT * FROM Organizers');
    res.json({ venues: venues.recordset, organizers: orgs.recordset });
});
// Add this route near your other GET routes
app.get('/api/analytics', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM vw_RevenueAnalytics');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Create Event
app.post('/api/events', async (req, res) => {
    const pool = await poolPromise;
    await pool.request()
        .input('n', req.body.name).input('d', req.body.date).input('v', req.body.venue)
        .input('o', req.body.org).input('t', req.body.tickets)
        .query('INSERT INTO Events (EventName, EventDate, VenueID, OrgID, TotalTickets) VALUES (@n, @d, @v, @o, @t)');
    res.sendStatus(201);
});
app.get('/api/prices', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM TicketPricing');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});
// Add this route to server.js
app.get('/api/event-attendance', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM vw_EventAttendance');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.delete('/api/events/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('EventID', sql.Int, req.params.id)
            .execute('sp_EndAndPurgeEvent');
        
        res.status(200).json({ message: "Event and all related data purged successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Add this near your other GET routes
app.get('/api/attendance-log', async (req, res) => {
    try {
        const pool = await poolPromise;
        // This query joins 4 tables to get the full story of the check-in!
        const query = `
            SELECT TOP 50
                U.FullName,
                E.EventName,
                T.EventTicketNo,
                A.ActionTime
            FROM SecurityAudit A
            JOIN Tickets T ON A.TicketID = T.TicketID
            JOIN Users U ON T.UserID = U.UserID
            JOIN Events E ON T.EventID = E.EventID
            ORDER BY A.ActionTime DESC;
        `;
        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});
app.listen(3000, () => console.log('🚀 Server running on http://localhost:3000'));