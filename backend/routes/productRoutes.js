/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/productRoutes.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

const express = require('express');
const { connectToDatabase, sql } = require('../db');
const router = express.Router();

// Mô tả: Trả về danh sách sản phẩm kèm thông tin giá, ảnh, đánh giá và khuyến mãi
router.get('/products', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT 
                p.Id,
                p.CakeName,
                p.Description,
                p.ShortDescription,
                p.CategoryId,
                p.IsActive,
                p.IsBestSeller,
                p.CreatedDate,
                c.CategoryName,
                    MIN(v.Price) AS Price,
                    MIN(v.Stock) AS Stock,
                    MIN(i.ImageUrl) AS ImageUrl,
                    AVG(CAST(r.Rating AS FLOAT)) AS AvgRating,
                    COUNT(r.Id) AS ReviewsCount
            FROM CakeProduct p
            LEFT JOIN CakeCategory c ON p.CategoryId = c.Id
            LEFT JOIN CakeVariant v ON v.CakeId = p.Id
            LEFT JOIN CakeProductImage i ON i.ProductId = p.Id
            LEFT JOIN CakeReview r ON r.ProductId = p.Id
            WHERE p.IsActive = 1
            GROUP BY p.Id, p.CakeName, p.Description, p.ShortDescription, p.CategoryId, p.IsActive, p.IsBestSeller, p.CreatedDate, c.CategoryName
        `);
        const promoTableCheck = await pool.request().query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME IN (\'CakePromotion\',\'CakePromotionProduct\')');
        const promoTableNames = new Set((promoTableCheck.recordset || []).map(r => String(r.TABLE_NAME || '')));
        const hasPromoTables = promoTableNames.has('CakePromotion') && promoTableNames.has('CakePromotionProduct');
        let promoRows = [];
        if (hasPromoTables) {
            const promoResult = await pool.request().query(`
                SELECT
                    pr.Id AS PromotionId,
                    pr.Code,
                    pr.Title,
                    pr.Type,
                    pr.Value,
                    pp.ProductId,
                    pp.VariantId,
                    v.CakeId AS VariantCakeId
                FROM CakePromotion pr
                LEFT JOIN CakePromotionProduct pp ON pp.PromotionId = pr.Id
                LEFT JOIN CakeVariant v ON v.Id = pp.VariantId
                WHERE pr.IsActive = 1
                  AND (pr.StartDate IS NULL OR pr.StartDate <= GETDATE())
                  AND (pr.EndDate IS NULL OR pr.EndDate >= GETDATE())
                  AND (pr.UsageLimit IS NULL OR pr.UsageLimit > 0)
            `);
            promoRows = promoResult.recordset || [];
        }
        const products = result.recordset.map(p => {
            const basePrice = Number(p.Price || 0);
            const productId = Number(p.Id);
            let bestPromo = null;
            let bestDiscount = 0;
            for (const promo of promoRows) {
                const appliesGlobally = promo.ProductId == null && promo.VariantId == null && promo.VariantCakeId == null;
                const appliesByProduct = promo.ProductId != null && Number(promo.ProductId) === productId;
                const appliesByVariant = promo.VariantCakeId != null && Number(promo.VariantCakeId) === productId;
                if (!appliesGlobally && !appliesByProduct && !appliesByVariant)
                    continue;
                let discount = 0;
                if (String(promo.Type) === 'percent') {
                    discount = Number(promo.Value || 0) * basePrice / 100;
                } else {
                    discount = Number(promo.Value || 0);
                }
                if (discount > basePrice)
                    discount = basePrice;
                if (discount > bestDiscount) {
                    bestDiscount = discount;
                    bestPromo = promo;
                }
            }
            const promoPrice = bestPromo ? Number((basePrice - bestDiscount).toFixed(2)) : null;
            return {
                id: p.Id.toString(),
                name: p.CakeName,
                description: p.Description,
                shortDescription: p.ShortDescription || null,
                price: basePrice,
                originalPrice: bestPromo ? basePrice : null,
                promoPrice,
                promoDiscount: bestPromo ? Number(bestDiscount.toFixed(2)) : null,
                promoCode: bestPromo ? bestPromo.Code : null,
                promoType: bestPromo ? bestPromo.Type : null,
                promoValue: bestPromo ? Number(bestPromo.Value || 0) : null,
                promoTitle: bestPromo ? bestPromo.Title || null : null,
                image: p.ImageUrl || 'https://via.placeholder.com/300',
                category: p.CategoryName || 'Khác',
                categoryId: p.CategoryId,
                createdAt: p.CreatedDate,
                stock: p.Stock != null ? Number(p.Stock) : 0,
                rating: p.AvgRating != null ? Number(Number(p.AvgRating).toFixed(1)) : 0,
                reviewsCount: p.ReviewsCount != null ? Number(p.ReviewsCount) : 0,
                isBestSeller: Boolean(p.IsBestSeller)
            };
        });
        res.json(products);
    } catch (err) {
        console.error('Fetch products failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách thành phần (ingredients) cho sản phẩm
router.get('/products/:id/ingredients', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('productId', sql.Int, id).query(`
                SELECT pi.Id, pi.ProductId, pi.IngredientId, pi.Quantity,
                       i.IngredientName, i.Unit
                FROM CakeProductIngredient pi
                JOIN CakeIngredient i ON i.Id = pi.IngredientId
                WHERE pi.ProductId = @productId
                ORDER BY i.IngredientName
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch product ingredients failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật danh sách thành phần cho sản phẩm (admin)
router.post('/admin/products/:id/ingredients', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    const rawItems = Array.isArray(req.body.ingredientItems) ? req.body.ingredientItems : [];
    const ingredientItems = rawItems.map(item => ({
        ingredientId: Number(item?.ingredientId),
        quantity: item?.quantity == null || item?.quantity === '' ? null : Number(item.quantity)
    })).filter(item => Number.isInteger(item.ingredientId) && item.ingredientId > 0).filter((item, idx, arr) => arr.findIndex(x => x.ingredientId === item.ingredientId) === idx);
    try {
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeProductIngredient WHERE ProductId = @productId');
            for (const item of ingredientItems) {
                await new sql.Request(transaction).input('productId', sql.Int, id).input('ingredientId', sql.Int, item.ingredientId).input('quantity', sql.Decimal(18, 2), item.quantity).query('INSERT INTO CakeProductIngredient (ProductId, IngredientId, Quantity) VALUES (@productId, @ingredientId, @quantity)');
            }
            await transaction.commit();
            res.json({ updated: ingredientItems.length });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update product ingredients failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa sản phẩm và các bản ghi liên quan (ảnh, variant, review, cart)
router.delete('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            const orderTableCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME IN (\'CakeOrderItem\',\'CakeOrderDetail\')');
            if (orderTableCheck.recordset && orderTableCheck.recordset.length > 0) {
                const orderTable = orderTableCheck.recordset[0].TABLE_NAME;
                try {
                    await new sql.Request(transaction).input('productId', sql.Int, id).query(`DELETE FROM ${ orderTable } WHERE ProductId = @productId`);
                } catch (e) {
                    try {
                        await new sql.Request(transaction).input('cakeId', sql.Int, id).query(`DELETE FROM ${ orderTable } WHERE CakeId = @cakeId`);
                    } catch (e2) {
                    }
                }
            }
            const reviewCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME IN (\'CakeReview\',\'Review\')');
            if (reviewCheck.recordset && reviewCheck.recordset.length > 0) {
                const reviewTable = reviewCheck.recordset[0].TABLE_NAME;
                await new sql.Request(transaction).input('productId', sql.Int, id).query(`DELETE FROM ${ reviewTable } WHERE ProductId = @productId`);
            }
            const cartCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = \'CakeCartItem\'');
            if (cartCheck.recordset && cartCheck.recordset.length > 0) {
                await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeCartItem WHERE ProductId = @productId');
            }
            const imageCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = \'CakeProductImage\'');
            if (imageCheck.recordset && imageCheck.recordset.length > 0) {
                await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeProductImage WHERE ProductId = @productId');
            }
            const ingredientMapCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = \'CakeProductIngredient\'');
            if (ingredientMapCheck.recordset && ingredientMapCheck.recordset.length > 0) {
                await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeProductIngredient WHERE ProductId = @productId');
            }
            const variantCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = \'CakeVariant\'');
            if (variantCheck.recordset && variantCheck.recordset.length > 0) {
                await new sql.Request(transaction).input('cakeId', sql.Int, id).query('DELETE FROM CakeVariant WHERE CakeId = @cakeId');
            }
            const result = await new sql.Request(transaction).input('id', sql.Int, id).query('DELETE FROM CakeProduct WHERE Id = @id');
            await transaction.commit();
            const deleted = Array.isArray(result.rowsAffected) ? result.rowsAffected[0] : result.rowsAffected || 0;
            res.json({ deleted });
        } catch (transErr) {
            await transaction.rollback();
            throw transErr;
        }
    } catch (err) {
        console.error('Delete product error:', err);
        res.status(500).json({
            error: 'Server Error',
            details: err.message
        });
    }
});

// Mô tả: Tạo sản phẩm mới kèm variant, ảnh và danh sách thành phần
router.post('/products', async (req, res) => {
    try {
        const {name, description, price, image, categoryId, isActive, stock, isBestSeller} = req.body;
        const ingredientItems = Array.isArray(req.body.ingredientItems) ? req.body.ingredientItems : [];
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            const insertProductReq = new sql.Request(transaction).input('name', sql.NVarChar, name).input('description', sql.NVarChar, description || null).input('shortDescription', sql.NVarChar, req.body.shortDescription || null).input('categoryId', sql.Int, categoryId).input('isActive', sql.Bit, isActive ? 1 : 0).input('isBestSeller', sql.Bit, isBestSeller ? 1 : 0);
            const productResult = await insertProductReq.query(`
                INSERT INTO CakeProduct (CakeName, Description, ShortDescription, CategoryId, IsActive, IsBestSeller, CreatedDate)
                OUTPUT INSERTED.Id, INSERTED.CakeName, INSERTED.Description, INSERTED.ShortDescription, INSERTED.CategoryId, INSERTED.IsActive, INSERTED.IsBestSeller
                VALUES (@name, @description, @shortDescription, @categoryId, @isActive, @isBestSeller, GETDATE())
            `);
            const product = productResult.recordset && productResult.recordset[0];
            if (product && price != null) {
                const insertVariantReq = new sql.Request(transaction).input('cakeId', sql.Int, product.Id).input('price', sql.Decimal(18, 2), price).input('stock', sql.Int, stock || 0);
                await insertVariantReq.query(`
                    INSERT INTO CakeVariant (CakeId, Size, Price, Stock)
                    VALUES (@cakeId, N'Default', @price, @stock)
                `);
            }
            if (product && ingredientItems.length > 0) {
                const uniqueIngredientItems = ingredientItems.map(item => ({
                    ingredientId: Number(item?.ingredientId),
                    quantity: item?.quantity == null || item?.quantity === '' ? null : Number(item.quantity)
                })).filter(item => Number.isInteger(item.ingredientId) && item.ingredientId > 0).filter((item, idx, arr) => arr.findIndex(x => x.ingredientId === item.ingredientId) === idx);
                for (const item of uniqueIngredientItems) {
                    await new sql.Request(transaction).input('productId', sql.Int, product.Id).input('ingredientId', sql.Int, item.ingredientId).input('quantity', sql.Decimal(18, 2), item.quantity).query('INSERT INTO CakeProductIngredient (ProductId, IngredientId, Quantity) VALUES (@productId, @ingredientId, @quantity)');
                }
            }
            if (product) {
                const imagesToInsert = [];
                const seenUrls = new Set();
                if (Array.isArray(req.body.images) && req.body.images.length > 0) {
                    for (const url of req.body.images) {
                        if (url && typeof url === 'string' && !seenUrls.has(url)) {
                            imagesToInsert.push(url);
                            seenUrls.add(url);
                        }
                    }
                }
                if (image && typeof image === 'string' && !seenUrls.has(image)) {
                    imagesToInsert.push(image);
                    seenUrls.add(image);
                }
                for (const imgUrl of imagesToInsert) {
                    if (imgUrl) {
                        try {
                            await new sql.Request(transaction).input('productId', sql.Int, product.Id).input('imageUrl', sql.NVarChar, imgUrl).query('INSERT INTO CakeProductImage (ProductId, ImageUrl) VALUES (@productId, @imageUrl)');
                            console.log('Inserted product image:', {
                                productId: product.Id,
                                imageUrl: imgUrl
                            });
                        } catch (imgErr) {
                            console.error('Failed to insert product image:', imgErr && imgErr.message ? imgErr.message : imgErr);
                        }
                    }
                }
            }
            await transaction.commit();
            return res.status(201).json({
                id: product ? product.Id : null,
                CakeName: product ? product.CakeName : name,
                Description: product ? product.Description : description,
                CategoryId: product ? product.CategoryId : categoryId,
                IsActive: product ? product.IsActive : isActive ? 1 : 0,
                IsBestSeller: product ? Boolean(product.IsBestSeller) : Boolean(isBestSeller),
                Price: price || null,
                ImageUrl: image || null,
                Stock: stock != null ? stock : null
            });
        } catch (innerErr) {
            await transaction.rollback();
            console.error('Inner error in product creation:', innerErr && innerErr.message ? innerErr.message : innerErr);
            throw innerErr;
        }
    } catch (err) {
        console.error('Create product failed:', err && err.message ? err.message : err);
        res.status(500).json({
            error: 'Server Error',
            details: err && err.message ? err.message : String(err)
        });
    }
});

// Mô tả: Cập nhật thông tin sản phẩm, variant, ảnh và thành phần
router.put('/products/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {name, description, shortDescription, price, image, categoryId, isActive, stock, isBestSeller} = req.body;
        const ingredientItems = Array.isArray(req.body.ingredientItems) ? req.body.ingredientItems : null;
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            const updProductReq = new sql.Request(transaction).input('id', sql.Int, id).input('name', sql.NVarChar, name).input('description', sql.NVarChar, description).input('shortDescription', sql.NVarChar, shortDescription).input('categoryId', sql.Int, categoryId).input('isActive', sql.Bit, typeof isActive === 'boolean' ? isActive ? 1 : 0 : null).input('isBestSeller', sql.Bit, typeof isBestSeller === 'boolean' ? isBestSeller ? 1 : 0 : null);
            const productResult = await updProductReq.query(`
                UPDATE CakeProduct
                SET CakeName   = ISNULL(@name, CakeName),
                    Description = ISNULL(@description, Description),
                    ShortDescription = ISNULL(@shortDescription, ShortDescription),
                    CategoryId  = ISNULL(@categoryId, CategoryId),
                    IsActive    = ISNULL(@isActive, IsActive),
                    IsBestSeller = ISNULL(@isBestSeller, IsBestSeller)
                WHERE Id = @id;
            `);
            let affected = productResult.rowsAffected.reduce((a, b) => a + b, 0);
            if (price != null || stock != null) {
                const updVariantReq = new sql.Request(transaction).input('cakeId', sql.Int, id).input('price', sql.Decimal(18, 2), price).input('stock', sql.Int, stock || 0);
                const variantResult = await updVariantReq.query(`
                    UPDATE CakeVariant SET Price = ISNULL(@price, Price), Stock = @stock WHERE CakeId = @cakeId;
                    IF (@@ROWCOUNT = 0)
                    BEGIN
                        INSERT INTO CakeVariant (CakeId, Size, Price, Stock)
                        VALUES (@cakeId, N'Default', @price, @stock);
                    END
                `);
                affected += variantResult.rowsAffected.reduce((a, b) => a + b, 0);
            }
            if (image) {
                const updImageReq = new sql.Request(transaction).input('productId', sql.Int, id).input('imageUrl', sql.NVarChar, image);
                const imageResult = await updImageReq.query(`
                    IF EXISTS (SELECT 1 FROM CakeProductImage WHERE ProductId = @productId)
                    BEGIN
                        UPDATE CakeProductImage SET ImageUrl = @imageUrl WHERE ProductId = @productId;
                    END
                    ELSE
                    BEGIN
                        INSERT INTO CakeProductImage (ProductId, ImageUrl)
                        VALUES (@productId, @imageUrl);
                    END
                `);
                console.log('Upsert product image:', {
                    productId: id,
                    imageUrl: image,
                    rowsAffected: imageResult.rowsAffected
                });
                affected += imageResult.rowsAffected.reduce((a, b) => a + b, 0);
            }
            if (Array.isArray(req.body.images)) {
                try {
                    await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeProductImage WHERE ProductId = @productId');
                    for (const imgUrl of req.body.images) {
                        await new sql.Request(transaction).input('productId', sql.Int, id).input('imageUrl', sql.NVarChar, imgUrl).query('INSERT INTO CakeProductImage (ProductId, ImageUrl) VALUES (@productId, @imageUrl)');
                    }
                } catch (e) {
                    console.error('Replace product images failed:', e);
                }
            }
            if (Array.isArray(ingredientItems)) {
                await new sql.Request(transaction).input('productId', sql.Int, id).query('DELETE FROM CakeProductIngredient WHERE ProductId = @productId');
                const uniqueIngredientItems = ingredientItems.map(item => ({
                    ingredientId: Number(item?.ingredientId),
                    quantity: item?.quantity == null || item?.quantity === '' ? null : Number(item.quantity)
                })).filter(item => Number.isInteger(item.ingredientId) && item.ingredientId > 0).filter((item, idx, arr) => arr.findIndex(x => x.ingredientId === item.ingredientId) === idx);
                for (const item of uniqueIngredientItems) {
                    await new sql.Request(transaction).input('productId', sql.Int, id).input('ingredientId', sql.Int, item.ingredientId).input('quantity', sql.Decimal(18, 2), item.quantity).query('INSERT INTO CakeProductIngredient (ProductId, IngredientId, Quantity) VALUES (@productId, @ingredientId, @quantity)');
                }
            }
            await transaction.commit();
            res.json({ updated: affected });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update product failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/products/:id/variants', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('cakeId', sql.Int, id).query('SELECT Id, CakeId, Size, Price, Stock FROM CakeVariant WHERE CakeId = @cakeId');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch variants failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/products/:id/reviews', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('productId', sql.Int, id).query(`SELECT r.Id, r.ProductId, r.UserId, u.Username, r.Rating, r.Comment, r.CreatedDate
                    FROM CakeReview r
                    LEFT JOIN CakeUser u ON r.UserId = u.Id
                    WHERE r.ProductId = @productId
                    ORDER BY r.CreatedDate DESC`);
        res.json(result.recordset || []);
    } catch (err) {
        console.error('Fetch product reviews failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.post('/products/:id/reviews', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {rating, comment, userId} = req.body;
        if (!rating || typeof rating !== 'number')
            return res.status(400).json({ error: 'rating is required and must be a number' });
        const pool = await connectToDatabase();
        const request = pool.request().input('productId', sql.Int, id).input('rating', sql.Int, rating).input('comment', sql.NVarChar(sql.MAX), comment || null);
        if (userId)
            request.input('userId', sql.Int, Number(userId));
        const insertSql = userId ? 'INSERT INTO CakeReview (ProductId, UserId, Rating, Comment, CreatedDate) VALUES (@productId, @userId, @rating, @comment, GETDATE())' : 'INSERT INTO CakeReview (ProductId, Rating, Comment, CreatedDate) VALUES (@productId, @rating, @comment, GETDATE())';
        const result = await request.query(insertSql);
        try {
            const statsReq = pool.request().input('productId', sql.Int, id);
            const statsRes = await statsReq.query('SELECT COUNT(*) AS ReviewsCount, AVG(CAST(Rating AS FLOAT)) AS AvgRating FROM CakeReview WHERE ProductId = @productId');
            const stats = statsRes.recordset && statsRes.recordset[0] ? statsRes.recordset[0] : {
                ReviewsCount: 0,
                AvgRating: null
            };
            const reviewsCount = Number(stats.ReviewsCount || 0);
            const rating = stats.AvgRating != null ? Number(Number(stats.AvgRating).toFixed(1)) : 0;
            return res.status(201).json({
                success: true,
                reviewsCount,
                rating
            });
        } catch (sErr) {
            console.error('Fetch review stats failed:', sErr);
            return res.status(201).json({ success: true });
        }
    } catch (err) {
        console.error('Create review failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.get('/products/:id/images', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('productId', sql.Int, id).query('SELECT Id, ImageUrl FROM CakeProductImage WHERE ProductId = @productId ORDER BY Id');
        res.json(result.recordset || []);
    } catch (err) {
        console.error('Fetch product images failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

router.post('/products/:id/variants', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {size, price, stock} = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request().input('cakeId', sql.Int, id).input('size', sql.NVarChar, size || 'Default').input('price', sql.Decimal(18, 2), price || 0).input('stock', sql.Int, stock || 0).query(`INSERT INTO CakeVariant (CakeId, Size, Price, Stock) OUTPUT INSERTED.Id, INSERTED.CakeId, INSERTED.Size, INSERTED.Price, INSERTED.Stock VALUES (@cakeId, @size, @price, @stock)`);
        res.status(201).json(result.recordset && result.recordset[0]);
    } catch (err) {
        console.error('Create variant failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
