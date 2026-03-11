/* Create promotion tables */

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CakePromotion')
BEGIN
    CREATE TABLE CakePromotion (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Code NVARCHAR(50) NOT NULL,
        Title NVARCHAR(200) NULL,
        Type NVARCHAR(20) NOT NULL,
        Value DECIMAL(18,2) NOT NULL,
        StartDate DATETIME NULL,
        EndDate DATETIME NULL,
        IsActive BIT NOT NULL CONSTRAINT DF_CakePromotion_IsActive DEFAULT(1),
        UsageLimit INT NULL,
        CreatedDate DATETIME NOT NULL CONSTRAINT DF_CakePromotion_CreatedDate DEFAULT(GETDATE())
    );

    CREATE UNIQUE INDEX UX_CakePromotion_Code ON CakePromotion(Code);
END

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CakePromotionProduct')
BEGIN
    CREATE TABLE CakePromotionProduct (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        PromotionId INT NOT NULL,
        ProductId INT NULL,
        VariantId INT NULL,
        CONSTRAINT FK_CakePromotionProduct_Promotion FOREIGN KEY (PromotionId) REFERENCES CakePromotion(Id) ON DELETE CASCADE
    );

    CREATE INDEX IX_CakePromotionProduct_PromotionId ON CakePromotionProduct(PromotionId);
    CREATE INDEX IX_CakePromotionProduct_ProductId ON CakePromotionProduct(ProductId);
    CREATE INDEX IX_CakePromotionProduct_VariantId ON CakePromotionProduct(VariantId);
END
