USE [CAKE_SHOP_DB]
GO

CREATE TABLE [dbo].[CakeBanner] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Title] nvarchar(200) NULL,
  [ImageUrl] nvarchar(300) NULL,
  [IsActive] bit NULL DEFAULT ((1)),
  [Link] nvarchar(500) NULL,
  [PromotionId] int NULL,
  [ProductId] int NULL,
  [CategoryId] int NULL,
  CONSTRAINT [PK__CakeBann__3214EC07F76FE1E2] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeCart] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [UserId] int NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeCart__3214EC076D58EACA] PRIMARY KEY ([Id]),
  CONSTRAINT [UQ__CakeCart__1788CC4D47F637DC] UNIQUE ([UserId])
);
GO

CREATE TABLE [dbo].[CakeCartItem] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [CartId] int NOT NULL,
  [ProductId] int NOT NULL,
  [Quantity] int NULL,
  CONSTRAINT [PK__CakeCart__3214EC07F05DCEDA] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeCategory] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [CategoryName] nvarchar(200) NOT NULL,
  [Slug] nvarchar(200) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  [ImageUrl] nvarchar(500) NULL,
  [ParentCategoryId] int NULL,
  CONSTRAINT [PK__CakeCate__3214EC072E804729] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeContact] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [FullName] nvarchar(150) NULL,
  [Email] nvarchar(150) NULL,
  [Message] nvarchar(max) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  [UserId] int NULL,
  CONSTRAINT [PK__CakeCont__3214EC07E9FE5E77] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeIngredient] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [IngredientName] nvarchar(200) NULL,
  [Unit] nvarchar(50) NULL,
  CONSTRAINT [PK__CakeIngr__3214EC078AFCFE22] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeNews] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Title] nvarchar(255) NOT NULL,
  [Summary] nvarchar(1000) NULL,
  [Content] nvarchar(max) NULL,
  [Type] nvarchar(20) NOT NULL DEFAULT ('article'),
  [MediaUrl] nvarchar(1000) NULL,
  [ThumbnailUrl] nvarchar(1000) NULL,
  [SourceUrl] nvarchar(1000) NULL,
  [IsActive] bit NOT NULL DEFAULT ((1)),
  [CreatedDate] datetime NOT NULL DEFAULT (getdate()),
  [UpdatedDate] datetime NULL,
  [CategoryId] int NULL,
  CONSTRAINT [PK__CakeNews__3214EC078DA1F7B6] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeNewsletterSubscriber] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Email] nvarchar(255) NOT NULL,
  [CreatedDate] datetime NOT NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeNews__3214EC07201EB7D5] PRIMARY KEY ([Id]),
  CONSTRAINT [UX_CakeNewsletterSubscriber_Email] UNIQUE ([Email])
);
GO

CREATE TABLE [dbo].[CakeOrder] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [UserId] int NOT NULL,
  [CustomerName] nvarchar(150) NULL,
  [Phone] nvarchar(20) NULL,
  [Email] nvarchar(150) NULL,
  [Address] nvarchar(255) NULL,
  [Total] decimal(18, 2) NULL,
  [Status] nvarchar(50) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeOrde__3214EC0755513DB9] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeOrderDetail] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [OrderId] int NOT NULL,
  [CakeVariantId] int NOT NULL,
  [Quantity] int NULL,
  [Price] decimal(18, 2) NULL,
  CONSTRAINT [PK__CakeOrde__3214EC074AF9705E] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakePayment] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [OrderId] int NOT NULL,
  [PaymentMethod] nvarchar(50) NULL,
  [PaymentDate] datetime NULL DEFAULT (getdate()),
  [Status] nvarchar(50) NULL,
  CONSTRAINT [PK__CakePaym__3214EC07CA590D33] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakePermission] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Code] nvarchar(50) NOT NULL,
  [Description] nvarchar(200) NULL,
  CONSTRAINT [PK__CakePerm__3214EC07E0C92560] PRIMARY KEY ([Id]),
  CONSTRAINT [UQ__CakePerm__A25C5AA72F4CD684] UNIQUE ([Code])
);
GO

CREATE TABLE [dbo].[CakeProduct] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [CakeName] nvarchar(200) NOT NULL,
  [Description] nvarchar(max) NULL,
  [CategoryId] int NOT NULL,
  [IsActive] bit NULL DEFAULT ((1)),
  [CakeCode] nvarchar(50) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  [ShortDescription] nvarchar(max) NULL,
  [IsBestSeller] bit NULL,
  CONSTRAINT [PK__CakeProd__3214EC07EFE5B0CC] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeProductImage] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [ProductId] int NOT NULL,
  [ImageUrl] nvarchar(300) NULL,
  CONSTRAINT [PK__CakeProd__3214EC0740825A92] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeProductIngredient] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [ProductId] int NOT NULL,
  [IngredientId] int NOT NULL,
  [Quantity] decimal(18, 2) NULL,
  CONSTRAINT [PK__CakeProd__3214EC07DE74364F] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakePromotion] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Code] nvarchar(50) NOT NULL,
  [Title] nvarchar(200) NULL,
  [Type] nvarchar(20) NOT NULL,
  [Value] decimal(18, 2) NOT NULL,
  [StartDate] datetime NULL,
  [EndDate] datetime NULL,
  [IsActive] bit NOT NULL DEFAULT ((1)),
  [UsageLimit] int NULL,
  [CreatedDate] datetime NOT NULL DEFAULT (getdate()),
  [IsWelcomeVoucher] bit NOT NULL DEFAULT ((0)),
  CONSTRAINT [PK__CakeProm__3214EC07A592DC9B] PRIMARY KEY ([Id]),
  CONSTRAINT [UX_CakePromotion_Code] UNIQUE ([Code])
);
GO

CREATE TABLE [dbo].[CakePromotionProduct] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [PromotionId] int NOT NULL,
  [ProductId] int NULL,
  [VariantId] int NULL,
  CONSTRAINT [PK__CakeProm__3214EC07E01FFFA4] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeReview] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [ProductId] int NULL,
  [UserId] int NULL,
  [Rating] int NULL,
  [Comment] nvarchar(max) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeRevi__3214EC07BD7B6D9A] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeRole] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [RoleName] nvarchar(50) NOT NULL,
  [Description] nvarchar(200) NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeRole__3214EC078B2201AF] PRIMARY KEY ([Id]),
  CONSTRAINT [UQ__CakeRole__8A2B616084BAE338] UNIQUE ([RoleName])
);
GO

CREATE TABLE [dbo].[CakeRolePermission] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [RoleId] int NOT NULL,
  [PermissionId] int NOT NULL,
  CONSTRAINT [PK__CakeRole__3214EC07773D6F74] PRIMARY KEY ([Id]),
  CONSTRAINT [UQ_RolePermission] UNIQUE ([RoleId], [PermissionId])
);
GO

CREATE TABLE [dbo].[CakeShipping] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [OrderId] int NOT NULL,
  [Address] nvarchar(255) NULL,
  [Phone] nvarchar(20) NULL,
  [ShippingStatus] nvarchar(50) NULL,
  CONSTRAINT [PK__CakeShip__3214EC07FCFF2D0F] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeSubscriberVoucher] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [SubscriberId] int NOT NULL,
  [PromotionId] int NOT NULL,
  [IsUsed] bit NOT NULL DEFAULT ((0)),
  [AssignedDate] datetime NOT NULL DEFAULT (getdate()),
  [UsedDate] datetime NULL,
  [UsedOrderId] int NULL,
  CONSTRAINT [PK__CakeSubs__3214EC074FDA9323] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeUser] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [Username] nvarchar(100) NOT NULL,
  [PasswordHash] varbinary(256) NOT NULL,
  [PasswordSalt] varbinary(256) NOT NULL,
  [FullName] nvarchar(150) NULL,
  [Email] nvarchar(150) NULL,
  [Phone] nvarchar(20) NULL,
  [Address] nvarchar(255) NULL,
  [RoleId] int NOT NULL,
  [CreatedDate] datetime NULL DEFAULT (getdate()),
  CONSTRAINT [PK__CakeUser__3214EC0719470C5D] PRIMARY KEY ([Id]),
  CONSTRAINT [UQ__CakeUser__536C85E4137C4AEA] UNIQUE ([Username]),
  CONSTRAINT [UQ__CakeUser__A9D10534AF6E0FE0] UNIQUE ([Email])
);
GO

CREATE TABLE [dbo].[CakeVariant] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [CakeId] int NOT NULL,
  [Size] nvarchar(50) NULL,
  [Price] decimal(18, 2) NULL,
  [DiscountPrice] decimal(18, 2) NULL,
  [Stock] int NULL DEFAULT ((0)),
  CONSTRAINT [PK__CakeVari__3214EC07D2AE0DBD] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[CakeVerifyCode] (
  [Id] int IDENTITY(1,1) NOT NULL,
  [UserId] int NULL,
  [Token] nvarchar(100) NULL,
  [Expired] datetime NULL,
  [IsVerified] bit NULL DEFAULT ((0)),
  CONSTRAINT [PK__CakeVeri__3214EC0753E94092] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [dbo].[sysdiagrams] (
  [name] sysname NOT NULL,
  [principal_id] int NOT NULL,
  [diagram_id] int IDENTITY(1,1) NOT NULL,
  [version] int NULL,
  [definition] varbinary(max) NULL,
  CONSTRAINT [PK__sysdiagr__C2B05B616C20FE6A] PRIMARY KEY ([diagram_id]),
  CONSTRAINT [UK_principal_name] UNIQUE ([principal_id], [name])
);
GO

-- Foreign keys
ALTER TABLE [dbo].[CakeCart] ADD CONSTRAINT [FK__CakeCart__UserId__6D0D32F4] FOREIGN KEY ([UserId]) REFERENCES [dbo].[CakeUser] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeCartItem] ADD CONSTRAINT [FK__CakeCartI__CartI__6E01572D] FOREIGN KEY ([CartId]) REFERENCES [dbo].[CakeCart] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeCartItem] ADD CONSTRAINT [FK__CakeCartI__Produ__6EF57B66] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]);
GO
ALTER TABLE [dbo].[CakeOrderDetail] ADD CONSTRAINT [FK__CakeOrder__CakeV__71D1E811] FOREIGN KEY ([CakeVariantId]) REFERENCES [dbo].[CakeVariant] ([Id]);
GO
ALTER TABLE [dbo].[CakeOrderDetail] ADD CONSTRAINT [FK__CakeOrder__Order__72C60C4A] FOREIGN KEY ([OrderId]) REFERENCES [dbo].[CakeOrder] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeOrder] ADD CONSTRAINT [FK__CakeOrder__UserI__70DDC3D8] FOREIGN KEY ([UserId]) REFERENCES [dbo].[CakeUser] ([Id]);
GO
ALTER TABLE [dbo].[CakePayment] ADD CONSTRAINT [FK__CakePayme__Order__73BA3083] FOREIGN KEY ([OrderId]) REFERENCES [dbo].[CakeOrder] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeProductIngredient] ADD CONSTRAINT [FK__CakeProdu__Ingre__76969D2E] FOREIGN KEY ([IngredientId]) REFERENCES [dbo].[CakeIngredient] ([Id]);
GO
ALTER TABLE [dbo].[CakeProductImage] ADD CONSTRAINT [FK__CakeProdu__Produ__75A278F5] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeProductIngredient] ADD CONSTRAINT [FK__CakeProdu__Produ__778AC167] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeReview] ADD CONSTRAINT [FK__CakeRevie__Produ__787EE5A0] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]);
GO
ALTER TABLE [dbo].[CakeReview] ADD CONSTRAINT [FK__CakeRevie__UserI__797309D9] FOREIGN KEY ([UserId]) REFERENCES [dbo].[CakeUser] ([Id]);
GO
ALTER TABLE [dbo].[CakeRolePermission] ADD CONSTRAINT [FK__CakeRoleP__Permi__7A672E12] FOREIGN KEY ([PermissionId]) REFERENCES [dbo].[CakePermission] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeRolePermission] ADD CONSTRAINT [FK__CakeRoleP__RoleI__7B5B524B] FOREIGN KEY ([RoleId]) REFERENCES [dbo].[CakeRole] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeShipping] ADD CONSTRAINT [FK__CakeShipp__Order__7C4F7684] FOREIGN KEY ([OrderId]) REFERENCES [dbo].[CakeOrder] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeUser] ADD CONSTRAINT [FK__CakeUser__RoleId__7D439ABD] FOREIGN KEY ([RoleId]) REFERENCES [dbo].[CakeRole] ([Id]);
GO
ALTER TABLE [dbo].[CakeVariant] ADD CONSTRAINT [FK__CakeVaria__CakeI__7E37BEF6] FOREIGN KEY ([CakeId]) REFERENCES [dbo].[CakeProduct] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeVerifyCode] ADD CONSTRAINT [FK__CakeVerif__UserI__7F2BE32F] FOREIGN KEY ([UserId]) REFERENCES [dbo].[CakeUser] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeBanner] ADD CONSTRAINT [FK_CakeBanner_Category] FOREIGN KEY ([CategoryId]) REFERENCES [dbo].[CakeCategory] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakeBanner] ADD CONSTRAINT [FK_CakeBanner_Product] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakeBanner] ADD CONSTRAINT [FK_CakeBanner_Promotion] FOREIGN KEY ([PromotionId]) REFERENCES [dbo].[CakePromotion] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakeCategory] ADD CONSTRAINT [FK_CakeCategory_Parent] FOREIGN KEY ([ParentCategoryId]) REFERENCES [dbo].[CakeCategory] ([Id]);
GO
ALTER TABLE [dbo].[CakeContact] ADD CONSTRAINT [FK_CakeContact_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[CakeUser] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakeNews] ADD CONSTRAINT [FK_CakeNews_Category] FOREIGN KEY ([CategoryId]) REFERENCES [dbo].[CakeCategory] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakeProduct] ADD CONSTRAINT [FK_CakeProduct_Category] FOREIGN KEY ([CategoryId]) REFERENCES [dbo].[CakeCategory] ([Id]);
GO
ALTER TABLE [dbo].[CakePromotionProduct] ADD CONSTRAINT [FK_CakePromotionProduct_Product] FOREIGN KEY ([ProductId]) REFERENCES [dbo].[CakeProduct] ([Id]) ON DELETE SET_NULL;
GO
ALTER TABLE [dbo].[CakePromotionProduct] ADD CONSTRAINT [FK_CakePromotionProduct_Promotion] FOREIGN KEY ([PromotionId]) REFERENCES [dbo].[CakePromotion] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakePromotionProduct] ADD CONSTRAINT [FK_CakePromotionProduct_Variant] FOREIGN KEY ([VariantId]) REFERENCES [dbo].[CakeVariant] ([Id]);
GO
ALTER TABLE [dbo].[CakeSubscriberVoucher] ADD CONSTRAINT [FK_CakeSubscriberVoucher_Promotion] FOREIGN KEY ([PromotionId]) REFERENCES [dbo].[CakePromotion] ([Id]) ON DELETE CASCADE;
GO
ALTER TABLE [dbo].[CakeSubscriberVoucher] ADD CONSTRAINT [FK_CakeSubscriberVoucher_Subscriber] FOREIGN KEY ([SubscriberId]) REFERENCES [dbo].[CakeNewsletterSubscriber] ([Id]) ON DELETE CASCADE;
GO
