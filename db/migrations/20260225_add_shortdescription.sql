-- Migration: add ShortDescription column to CakeProduct
-- Run this script in your SQL Server (e.g., SSMS or sqlcmd)
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeProduct' AND COLUMN_NAME = 'ShortDescription'
)
BEGIN
    ALTER TABLE dbo.CakeProduct ADD ShortDescription NVARCHAR(MAX) NULL;
END
