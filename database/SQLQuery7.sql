USE EventProDB;
GO

CREATE OR ALTER PROCEDURE sp_ValidateTicket
    @EventID INT,
    @EventTicketNo INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @SystemTicketID INT;
    DECLARE @IsCheckedIn BIT;

    -- Find the ticket that matches the event and ticket number.
    SELECT 
        @SystemTicketID = TicketID, 
        @IsCheckedIn = IsCheckedIn
    FROM Tickets
    WHERE EventID = @EventID AND EventTicketNo = @EventTicketNo;

    -- Reject invalid or already used tickets.
    IF @SystemTicketID IS NULL
        THROW 50002, '❌ Invalid Ticket: Ticket number not found for this event.', 1;

    IF @IsCheckedIn = 1
        THROW 50003, '⚠️ ALREADY USED: This ticket has already been checked in!', 1;

    -- Mark the ticket as checked in.
    UPDATE Tickets SET IsCheckedIn = 1 WHERE TicketID = @SystemTicketID;

    -- Return attendee details for verification.
    SELECT 
        U.FullName, 
        T.TicketType, 
        T.HasRefreshment
    FROM Tickets T
    JOIN Users U ON T.UserID = U.UserID
    WHERE T.TicketID = @SystemTicketID;
END;
GO