-- Add IsBestSeller column to CakeProduct if missing
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'CakeProduct' AND COLUMN_NAME = 'IsBestSeller'
)
BEGIN
    ALTER TABLE CakeProduct ADD IsBestSeller BIT NULL;
    UPDATE CakeProduct SET IsBestSeller = 0 WHERE IsBestSeller IS NULL;
END
