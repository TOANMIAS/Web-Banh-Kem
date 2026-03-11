/* Welcome voucher flow for first-time newsletter subscribers */

IF COL_LENGTH('CakePromotion', 'IsWelcomeVoucher') IS NULL
BEGIN
    ALTER TABLE CakePromotion
    ADD IsWelcomeVoucher BIT NOT NULL CONSTRAINT DF_CakePromotion_IsWelcomeVoucher DEFAULT(0);
END

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CakeNewsletterSubscriber')
BEGIN
    CREATE TABLE CakeNewsletterSubscriber (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Email NVARCHAR(255) NOT NULL,
        CreatedDate DATETIME NOT NULL CONSTRAINT DF_CakeNewsletterSubscriber_CreatedDate DEFAULT(GETDATE())
    );

    CREATE UNIQUE INDEX UX_CakeNewsletterSubscriber_Email ON CakeNewsletterSubscriber(Email);
END

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'CakeSubscriberVoucher')
BEGIN
    CREATE TABLE CakeSubscriberVoucher (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        SubscriberId INT NOT NULL,
        PromotionId INT NOT NULL,
        IsUsed BIT NOT NULL CONSTRAINT DF_CakeSubscriberVoucher_IsUsed DEFAULT(0),
        AssignedDate DATETIME NOT NULL CONSTRAINT DF_CakeSubscriberVoucher_AssignedDate DEFAULT(GETDATE()),
        UsedDate DATETIME NULL,
        UsedOrderId INT NULL,
        CONSTRAINT FK_CakeSubscriberVoucher_Subscriber FOREIGN KEY (SubscriberId) REFERENCES CakeNewsletterSubscriber(Id) ON DELETE CASCADE,
        CONSTRAINT FK_CakeSubscriberVoucher_Promotion FOREIGN KEY (PromotionId) REFERENCES CakePromotion(Id) ON DELETE CASCADE
    );

    CREATE INDEX IX_CakeSubscriberVoucher_SubscriberId ON CakeSubscriberVoucher(SubscriberId);
    CREATE INDEX IX_CakeSubscriberVoucher_PromotionId ON CakeSubscriberVoucher(PromotionId);
    CREATE INDEX IX_CakeSubscriberVoucher_UsedOrderId ON CakeSubscriberVoucher(UsedOrderId);
END
