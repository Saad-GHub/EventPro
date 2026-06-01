USE EventProDB;
GO

-- Create ticket pricing master table
CREATE TABLE TicketPricing (
    TypeID INT PRIMARY KEY IDENTITY(1,1),
    -- Allowed values example: Standard, VIP, VVIP
    TypeName NVARCHAR(50) UNIQUE NOT NULL,
    BasePrice DECIMAL(10,2) NOT NULL
);

-- Seed default pricing
INSERT INTO TicketPricing (TypeName, BasePrice) VALUES 
('Standard', 1000.00),
('VIP', 2500.00),
('VVIP', 5000.00);

-- Store booked price snapshot in Tickets
ALTER TABLE Tickets ADD PricePaid DECIMAL(10,2);
GO

-- Book ticket with current pricing and optional refreshment cost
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

        -- Fetch base price for selected ticket type
        DECLARE @BasePrice DECIMAL(10,2);
        SELECT @BasePrice = BasePrice FROM TicketPricing WHERE TypeName = @TicketType;

        -- Calculate final price
        DECLARE @FinalPrice DECIMAL(10,2) = @BasePrice + (CASE WHEN @HasRefreshment = 1 THEN 500 ELSE 0 END);

        -- Validate event capacity
        DECLARE @CurrentCapacity INT;
        SELECT @CurrentCapacity = TotalTickets FROM Events WHERE EventID = @EventID;
        IF @CurrentCapacity <= 0 THROW 50001, 'Event is sold out.', 1;

        -- Find existing user or create new user
        DECLARE @UserID INT;
        SELECT @UserID = UserID FROM Users WHERE Email = @Email;
        IF @UserID IS NULL
        BEGIN
            INSERT INTO Users (FullName, Email) VALUES (@FullName, @Email);
            SET @UserID = SCOPE_IDENTITY();
        END

        -- Create ticket with frozen price
        INSERT INTO Tickets (EventID, UserID, TicketType, HasRefreshment, PricePaid)
        VALUES (@EventID, @UserID, @TicketType, @HasRefreshment, @FinalPrice);

        -- Reduce available ticket count
        UPDATE Events SET TotalTickets = TotalTickets - 1 WHERE EventID = @EventID;

        COMMIT TRANSACTION;
        SELECT SCOPE_IDENTITY() AS TicketID;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END;