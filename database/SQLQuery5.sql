USE EventProDB;
GO

CREATE OR ALTER PROCEDURE sp_EndAndPurgeEvent
    @EventID INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Remove SecurityAudit entries for tickets that belong to the specified event
        DELETE FROM SecurityAudit
        WHERE TicketID IN (SELECT TicketID FROM Tickets WHERE EventID = @EventID);

        -- Remove Tickets associated with the specified event
        DELETE FROM Tickets
        WHERE EventID = @EventID;

        -- Remove the Event record for the specified EventID
        DELETE FROM Events
        WHERE EventID = @EventID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO