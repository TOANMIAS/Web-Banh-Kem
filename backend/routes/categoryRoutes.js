/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/categoryRoutes.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

const express = require('express');
const { connectToDatabase, sql } = require('../db');
const router = express.Router();

// Mô tả: Lấy danh sách danh mục công khai
router.get('/categories', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT * FROM CakeCategory');
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách danh mục cho giao diện admin
router.get('/admin/categories', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, CategoryName, Slug, ImageUrl, CreatedDate FROM CakeCategory ORDER BY Id');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch admin categories failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo danh mục mới (admin)
router.post('/admin/categories', async (req, res) => {
    try {
        const {categoryName, slug, imageUrl} = req.body;
        if (!categoryName)
            return res.status(400).json({ error: 'categoryName is required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('categoryName', sql.NVarChar, categoryName).input('slug', sql.NVarChar, slug || null).input('parentCategoryId', sql.Int, parentCategoryId || null).input('imageUrl', sql.NVarChar, imageUrl || null).query(`INSERT INTO CakeCategory (CategoryName, Slug, ImageUrl, CreatedDate)
                    OUTPUT INSERTED.Id, INSERTED.CategoryName, INSERTED.Slug, INSERTED.INSERTED.ImageUrl, INSERTED.CreatedDate
                    VALUES (@categoryName, @slug, @@imageUrl, GETDATE())`);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create category failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật danh mục theo id (admin)
router.put('/admin/categories/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {categoryName, slug, imageUrl} = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('categoryName', sql.NVarChar, categoryName).input('slug', sql.NVarChar, slug).input('parentCategoryId', sql.Int, parentCategoryId).input('imageUrl', sql.NVarChar, imageUrl).query(`UPDATE CakeCategory
                    SET CategoryName = ISNULL(@categoryName, CategoryName),
                        Slug = ISNULL(@slug, Slug),
                        ParentCategoryId = @parentCategoryId,
                        ImageUrl = ISNULL(@imageUrl, ImageUrl)
                    WHERE Id = @id`);
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update category failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa danh mục và các sản phẩm liên quan (admin)
router.delete('/admin/categories/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            const getProdsReq = new sql.Request(transaction).input('categoryId', sql.Int, id);
            const prods = await getProdsReq.query('SELECT Id FROM CakeProduct WHERE CategoryId = @categoryId');
            const productIds = prods.recordset.map(p => p.Id);
            if (productIds.length > 0) {
                const placeholders = productIds.map((_, i) => `@pid${ i }`).join(',');
                const delOrderItemReq = new sql.Request(transaction);
                productIds.forEach((pid, i) => delOrderItemReq.input(`pid${ i }`, sql.Int, pid));
                await delOrderItemReq.query(`DELETE FROM OrderItem WHERE ProductId IN (${ placeholders })`);
                const delReviewReq = new sql.Request(transaction);
                productIds.forEach((pid, i) => delReviewReq.input(`pid${ i }`, sql.Int, pid));
                await delReviewReq.query(`DELETE FROM Review WHERE ProductId IN (${ placeholders })`);
            }
            const delProdsReq = new sql.Request(transaction).input('categoryId', sql.Int, id);
            await delProdsReq.query('DELETE FROM CakeProduct WHERE CategoryId = @categoryId');
            const delCatReq = new sql.Request(transaction).input('id', sql.Int, id);
            const result = await delCatReq.query('DELETE FROM CakeCategory WHERE Id = @id');
            await transaction.commit();
            res.json({ deleted: result.rowsAffected[0] || 0 });
        } catch (transErr) {
            await transaction.rollback();
            throw transErr;
        }
    } catch (err) {
        console.error('Delete category failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
