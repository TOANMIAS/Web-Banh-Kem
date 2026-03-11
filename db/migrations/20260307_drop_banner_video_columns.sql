-- Migration: Drop unused banner video columns
-- Safe because app code no longer references these columns.

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'VideoDescription'
)
BEGIN
    ALTER TABLE dbo.CakeBanner DROP COLUMN VideoDescription;
END
GO

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'VideoTitle'
)
BEGIN
    ALTER TABLE dbo.CakeBanner DROP COLUMN VideoTitle;
END
GO

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'VideoUrl'
)
BEGIN
    ALTER TABLE dbo.CakeBanner DROP COLUMN VideoUrl;
END
GO
