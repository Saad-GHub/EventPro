USE EventProDB;
GO

-- View: per-event attendance summary
CREATE OR ALTER VIEW vw_EventAttendance AS
SELECT 
    e.EventID,
    e.EventName,
    v.VenueName,
    COUNT(t.TicketID) AS TotalBookings,
    SUM(CAST(t.IsCheckedIn AS INT)) AS TotalArrived,
    CASE 
        WHEN COUNT(t.TicketID) = 0 THEN 0 
        ELSE CAST((CAST(SUM(CAST(t.IsCheckedIn AS INT)) AS FLOAT) / COUNT(t.TicketID)) * 100 AS DECIMAL(5,2)) 
    END AS AttendanceRate
FROM Events e
LEFT JOIN Tickets t ON e.EventID = t.EventID
JOIN Venues v ON e.VenueID = v.VenueID
GROUP BY e.EventID, e.EventName, v.VenueName;
GO