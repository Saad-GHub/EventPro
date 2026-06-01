USE EventProDB;
GO

-- Add event-specific ticket number column
ALTER TABLE Tickets ADD EventTicketNo INT;
GO

-- Backfill existing tickets with per-event sequential numbers
WITH TicketSequence AS (
    SELECT TicketID, ROW_NUMBER() OVER(PARTITION BY EventID ORDER BY BookingDate ASC) as SeqNum
    FROM Tickets
)
UPDATE T
SET T.EventTicketNo = TS.SeqNum
FROM Tickets T
JOIN TicketSequence TS ON T.TicketID = TS.TicketID;
GO

-- Book ticket and assign next event-specific ticket number
CREATE OR ALTER PROCEDURE sp_BookTicket
    @FullName NVARCHAR(100),
    @Email NVARCHAR(100),
    @EventID INT,
    @TicketType NVARCHAR(50),
    @HasRefreshment BIT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Calculate final ticket price
        DECLARE @BasePrice DECIMAL(10,2);
        SELECT @BasePrice = BasePrice FROM TicketPricing WHERE TypeName = @TicketType;
        DECLARE @FinalPrice DECIMAL(10,2) = @BasePrice + (CASE WHEN @HasRefreshment = 1 THEN 500 ELSE 0 END);

        -- Ensure event has available capacity
        DECLARE @CurrentCapacity INT;
        SELECT @CurrentCapacity = TotalTickets FROM Events WHERE EventID = @EventID;
        IF @CurrentCapacity <= 0 THROW 50001, 'Event is sold out.', 1;

        -- Reuse existing user or create a new one
        DECLARE @UserID INT;
        SELECT @UserID = UserID FROM Users WHERE Email = @Email;
        IF @UserID IS NULL
        BEGIN
            INSERT INTO Users (FullName, Email) VALUES (@FullName, @Email);
            SET @UserID = SCOPE_IDENTITY();
        END

        -- Get next ticket number within the selected event
        DECLARE @NextTicketNo INT;
        SELECT @NextTicketNo = ISNULL(MAX(EventTicketNo), 0) + 1 
        FROM Tickets 
        WHERE EventID = @EventID;

        -- Insert ticket record
        INSERT INTO Tickets (EventID, UserID, TicketType, HasRefreshment, PricePaid, EventTicketNo)
        VALUES (@EventID, @UserID, @TicketType, @HasRefreshment, @FinalPrice, @NextTicketNo);
        
        DECLARE @SystemTicketID INT = SCOPE_IDENTITY();

        -- Decrease remaining ticket count
        UPDATE Events SET TotalTickets = TotalTickets - 1 WHERE EventID = @EventID;

        COMMIT TRANSACTION;
        
        -- Return generated ticket identifiers
        SELECT @SystemTicketID AS TicketID, @NextTicketNo AS EventTicketNo;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END;
GO