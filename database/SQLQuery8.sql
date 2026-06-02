USE EventProDB;
GO

/*
  View: vw_RevenueAnalytics
  Purpose: Provide per-event sales and revenue summary.
*/
CREATE OR ALTER VIEW vw_RevenueAnalytics AS
SELECT
    E.EventID,
    E.EventName,
    COUNT(T.TicketID) AS TotalTicketsSold,
    ISNULL(SUM(T.PricePaid), 0) AS ProjectedRevenue,
    SUM(CASE WHEN T.TicketType = 'Standard' THEN 1 ELSE 0 END) AS StandardTicketsSold,
    SUM(CASE WHEN T.TicketType = 'VIP' THEN 1 ELSE 0 END) AS VIPTicketsSold,
    SUM(CASE WHEN T.TicketType = 'VVIP' THEN 1 ELSE 0 END) AS VVIPTicketsSold
FROM Events E
LEFT JOIN Tickets T ON E.EventID = T.EventID
GROUP BY E.EventID, E.EventName;
GO