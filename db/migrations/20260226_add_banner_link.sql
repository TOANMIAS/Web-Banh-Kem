-- Migration: add Link column to CakeBanner (nullable)
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'Link'
)
BEGIN
    ALTER TABLE dbo.CakeBanner ADD Link NVARCHAR(500) NULL;
END
