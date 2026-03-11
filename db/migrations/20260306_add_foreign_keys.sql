-- Thêm liên kết cho CakePromotionProduct -> CakeProduct & CakeVariant
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakePromotionProduct_Product')
BEGIN
    ALTER TABLE dbo.CakePromotionProduct
    ADD CONSTRAINT FK_CakePromotionProduct_Product FOREIGN KEY (ProductId) REFERENCES dbo.CakeProduct(Id) ON DELETE NO ACTION;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakePromotionProduct_Variant')
BEGIN
    ALTER TABLE dbo.CakePromotionProduct
    ADD CONSTRAINT FK_CakePromotionProduct_Variant FOREIGN KEY (VariantId) REFERENCES dbo.CakeVariant(Id) ON DELETE NO ACTION;
END

-- Thêm liên kết phân cấp danh mục cho CakeCategory -> CakeCategory
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'CakeCategory' AND COLUMN_NAME = 'ParentCategoryId')
BEGIN
    ALTER TABLE dbo.CakeCategory ADD ParentCategoryId INT NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeCategory_Parent')
BEGIN
    ALTER TABLE dbo.CakeCategory
    ADD CONSTRAINT FK_CakeCategory_Parent FOREIGN KEY (ParentCategoryId) REFERENCES dbo.CakeCategory(Id) ON DELETE NO ACTION;
END

-- Thêm liên kết cho CakeNews -> CakeCategory
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'CakeNews' AND COLUMN_NAME = 'CategoryId')
BEGIN
    ALTER TABLE dbo.CakeNews ADD CategoryId INT NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeNews_Category')
BEGIN
    ALTER TABLE dbo.CakeNews
    ADD CONSTRAINT FK_CakeNews_Category FOREIGN KEY (CategoryId) REFERENCES dbo.CakeCategory(Id) ON DELETE SET NULL;
END

-- Thêm liên kết cho CakeBanner -> Promotion, Product, Category
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'PromotionId')
BEGIN
    ALTER TABLE dbo.CakeBanner ADD PromotionId INT NULL, ProductId INT NULL, CategoryId INT NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeBanner_Promotion')
BEGIN
    ALTER TABLE dbo.CakeBanner
    ADD CONSTRAINT FK_CakeBanner_Promotion FOREIGN KEY (PromotionId) REFERENCES dbo.CakePromotion(Id) ON DELETE SET NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeBanner_Product')
BEGIN
    ALTER TABLE dbo.CakeBanner
    ADD CONSTRAINT FK_CakeBanner_Product FOREIGN KEY (ProductId) REFERENCES dbo.CakeProduct(Id) ON DELETE SET NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeBanner_Category')
BEGIN
    ALTER TABLE dbo.CakeBanner
    ADD CONSTRAINT FK_CakeBanner_Category FOREIGN KEY (CategoryId) REFERENCES dbo.CakeCategory(Id) ON DELETE SET NULL;
END

-- Thêm liên kết cho CakeContact -> CakeUser
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'CakeContact' AND COLUMN_NAME = 'UserId')
BEGIN
    ALTER TABLE dbo.CakeContact ADD UserId INT NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_CakeContact_User')
BEGIN
    ALTER TABLE dbo.CakeContact
    ADD CONSTRAINT FK_CakeContact_User FOREIGN KEY (UserId) REFERENCES dbo.CakeUser(Id) ON DELETE SET NULL;
END

-- Các foreign keys cho CakeNewsletterSubscriber & CakeSubscriberVoucher đã tồn tại (đã được tạo khi create table).
