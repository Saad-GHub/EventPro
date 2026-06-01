USE EventProDB;
GO

-- Revenue analytics view
CREATE OR ALTER VIEW vw_RevenueAnalytics AS
SELECT 
    e.EventName,
    COUNT(t.TicketID) AS TotalTicketsSold,
    SUM(CASE WHEN t.TicketType = 'VIP' THEN 2000 ELSE 1000 END) + 
    SUM(CASE WHEN t.HasRefreshment = 1 THEN 500 ELSE 0 END) AS ProjectedRevenue
FROM Events e
LEFT JOIN Tickets t ON e.EventID = t.EventID
GROUP BY e.EventID, e.EventName;
GO

-- Ticket performance index
CREATE NONCLUSTERED INDEX IDX_Ticket_Optimization 
ON Tickets (TicketID) 
INCLUDE (IsCheckedIn, EventID, UserID);
GO