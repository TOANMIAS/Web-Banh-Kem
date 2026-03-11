/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/ingredientsRoutes.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

const express = require('express');
const { connectToDatabase, sql } = require('../db');
const router = express.Router();

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sendOrderNotificationEmail, sendOrderStatusUpdateEmail, formatCurrency } = require('../utils/email');

// Mô tả: Lấy danh sách nguyên liệu công khai
router.get('/ingredients', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, IngredientName, Unit FROM CakeIngredient ORDER BY IngredientName');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch public ingredients failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách nguyên liệu cho admin
router.get('/admin/ingredients', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, IngredientName, Unit FROM CakeIngredient ORDER BY IngredientName');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch ingredients failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo nguyên liệu mới (admin)
router.post('/admin/ingredients', async (req, res) => {
    try {
        const {ingredientName, unit} = req.body;
        if (!ingredientName)
            return res.status(400).json({ error: 'ingredientName is required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('ingredientName', sql.NVarChar, ingredientName).input('unit', sql.NVarChar, unit || null).query(`INSERT INTO CakeIngredient (IngredientName, Unit)
                    OUTPUT INSERTED.Id, INSERTED.IngredientName, INSERTED.Unit
                    VALUES (@ingredientName, @unit)`);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create ingredient failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật nguyên liệu theo id (admin)
router.put('/admin/ingredients/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {ingredientName, unit} = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('ingredientName', sql.NVarChar, ingredientName).input('unit', sql.NVarChar, unit).query(`UPDATE CakeIngredient
                    SET IngredientName = ISNULL(@ingredientName, IngredientName),
                        Unit = ISNULL(@unit, Unit)
                    WHERE Id = @id`);
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update ingredient failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa nguyên liệu (nếu không đang được sử dụng)
router.delete('/admin/ingredients/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeIngredient WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete ingredient failed:', err);
        res.status(400).json({ error: 'Cannot delete ingredient in use' });
    }
});

module.exports = router;
