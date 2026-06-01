-- Create the EventProDB database and switch to it
CREATE DATABASE EventProDB;
GO
USE EventProDB;
GO

-- Table: Venues
-- Stores venue information including capacity constraints
CREATE TABLE Venues (
    VenueID INT PRIMARY KEY IDENTITY(1,1),
    VenueName NVARCHAR(100) NOT NULL,
    Capacity INT CHECK (Capacity > 0)
);

-- Table: Organizers
-- Stores event organizer details
CREATE TABLE Organizers (
    OrgID INT PRIMARY KEY IDENTITY(1,1),
    OrgName NVARCHAR(100) NOT NULL
);

-- Table: Events
-- Stores events with remaining ticket count (TotalTickets)
CREATE TABLE Events (
    EventID INT PRIMARY KEY IDENTITY(1,1),
    EventName NVARCHAR(150) NOT NULL,
    EventDate DATE NOT NULL,
    TotalTickets INT CHECK (TotalTickets >= 0),
    VenueID INT FOREIGN KEY REFERENCES Venues(VenueID),
    OrgID INT FOREIGN KEY REFERENCES Organizers(OrgID)
);

-- Table: Users
-- Stores registered users; Email must be unique
CREATE TABLE Users (
    UserID INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL
);

-- Table: Tickets
-- Each ticket references an event and a user. TicketID starts at 1000.
CREATE TABLE Tickets (
    TicketID INT PRIMARY KEY IDENTITY(1000,1),
    EventID INT FOREIGN KEY REFERENCES Events(EventID),
    UserID INT FOREIGN KEY REFERENCES Users(UserID),
    TicketType NVARCHAR(50) NOT NULL, 
    HasRefreshment BIT DEFAULT 0,
    BookingDate DATETIME DEFAULT GETDATE(),
    IsCheckedIn BIT DEFAULT 0
);

-- Table: SecurityAudit
-- Tracks security-related actions such as check-ins
CREATE TABLE SecurityAudit (
    AuditID INT PRIMARY KEY IDENTITY(1,1),
    ActionType NVARCHAR(50),
    TicketID INT,
    ActionTime DATETIME DEFAULT GETDATE()
);
GO

-- Indexes to improve lookup performance
CREATE NONCLUSTERED INDEX IDX_UserEmail ON Users(Email);
CREATE NONCLUSTERED INDEX IDX_TicketCheckIn ON Tickets(TicketID, IsCheckedIn);
GO

-- Trigger: trg_AuditCheckIn
-- Inserts a record into SecurityAudit when a ticket's IsCheckedIn flag is set
CREATE TRIGGER trg_AuditCheckIn
ON Tickets
AFTER UPDATE
AS
BEGIN
    IF UPDATE(IsCheckedIn)
    BEGIN
        INSERT INTO SecurityAudit (ActionType, TicketID)
        SELECT 'TICKET CHECKED IN', inserted.TicketID
        FROM inserted
        WHERE inserted.IsCheckedIn = 1;
    END
END;
GO

-- View: vw_EventDashboard
-- Aggregates event metrics: remaining capacity, tickets sold, and checked-in count
CREATE VIEW vw_EventDashboard AS
SELECT 
    e.EventID,
    e.EventName,
    e.EventDate,
    v.VenueName,
    o.OrgName,
    e.TotalTickets AS RemainingCapacity,
    COUNT(t.TicketID) AS TicketsSold,
    SUM(CAST(t.IsCheckedIn AS INT)) AS TotalCheckedIn
FROM Events e
JOIN Venues v ON e.VenueID = v.VenueID
JOIN Organizers o ON e.OrgID = o.OrgID
LEFT JOIN Tickets t ON e.EventID = t.EventID
GROUP BY e.EventID, e.EventName, e.EventDate, v.VenueName, o.OrgName, e.TotalTickets;
GO

-- Stored Procedure: sp_BookTicket
-- Books a ticket for a user (creates user if not exists), decrements remaining tickets,
-- and returns the new TicketID. Uses transaction handling and throws on failure.
CREATE PROCEDURE sp_BookTicket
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

        DECLARE @CurrentCapacity INT;
        SELECT @CurrentCapacity = TotalTickets FROM Events WHERE EventID = @EventID;
        IF @CurrentCapacity <= 0
            THROW 50001, 'Event is sold out.', 1;

        DECLARE @UserID INT;
        SELECT @UserID = UserID FROM Users WHERE Email = @Email;
        
        IF @UserID IS NULL
        BEGIN
            -- Create new user when email not found
            INSERT INTO Users (FullName, Email) VALUES (@FullName, @Email);
            SET @UserID = SCOPE_IDENTITY();
        END

        DECLARE @NewTicketID INT;
        INSERT INTO Tickets (EventID, UserID, TicketType, HasRefreshment)
        VALUES (@EventID, @UserID, @TicketType, @HasRefreshment);
        SET @NewTicketID = SCOPE_IDENTITY();

        -- Decrement remaining tickets for the event
        UPDATE Events SET TotalTickets = TotalTickets - 1 WHERE EventID = @EventID;

        COMMIT TRANSACTION;

        SELECT @NewTicketID AS TicketID;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Seed some initial data for Venues and Organizers
INSERT INTO Venues (VenueName, Capacity) VALUES ('Grand Tech Hall', 500), ('Startup Lounge', 50);
INSERT INTO Organizers (OrgName) VALUES ('Data Science Society'), ('IST Admin');