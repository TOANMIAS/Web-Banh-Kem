/* Seed default ingredients */

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Bột mì đa dụng')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Bột mì đa dụng', N'gram');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Đường cát')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Đường cát', N'gram');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Trứng gà')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Trứng gà', N'quả');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Sữa tươi')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Sữa tươi', N'ml');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Bơ lạt')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Bơ lạt', N'gram');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Whipping cream')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Whipping cream', N'ml');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Chocolate đen')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Chocolate đen', N'gram');
END

IF NOT EXISTS (SELECT 1 FROM CakeIngredient WHERE IngredientName = N'Bột nở')
BEGIN
    INSERT INTO CakeIngredient (IngredientName, Unit)
    VALUES (N'Bột nở', N'gram');
END
