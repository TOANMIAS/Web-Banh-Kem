/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/bannersRoutes.js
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

// Mô tả: Lấy danh sách banner công khai
router.get('/banners', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT * FROM CakeBanner WHERE IsActive = 1');
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách banner cho giao diện admin
router.get('/admin/banners', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, Title, ImageUrl, Link, IsActive FROM CakeBanner ORDER BY Id');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch admin banners failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo banner mới (admin)
router.post('/admin/banners', async (req, res) => {
    try {
        const {title, imageUrl, link, isActive} = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request().input('title', sql.NVarChar, title || null).input('imageUrl', sql.NVarChar, imageUrl || null).input('link', sql.NVarChar, link || null).input('isActive', sql.Bit, isActive ? 1 : 0).query(`INSERT INTO CakeBanner (Title, ImageUrl, Link, IsActive)
                    OUTPUT INSERTED.Id, INSERTED.Title, INSERTED.ImageUrl, INSERTED.Link, INSERTED.IsActive
                    VALUES (@title, @imageUrl, @link, @isActive)`);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create banner failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật banner theo id (admin)
router.put('/admin/banners/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {title, imageUrl, link, isActive} = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('title', sql.NVarChar, title).input('imageUrl', sql.NVarChar, imageUrl).input('link', sql.NVarChar, link).input('isActive', sql.Bit, typeof isActive === 'boolean' ? isActive ? 1 : 0 : null).query(`UPDATE CakeBanner
                    SET Title = ISNULL(@title, Title),
                        ImageUrl = ISNULL(@imageUrl, ImageUrl),
                        Link = ISNULL(@link, Link),
                        IsActive = ISNULL(@isActive, IsActive)
                    WHERE Id = @id`);
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update banner failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa banner theo id (admin)
router.delete('/admin/banners/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeBanner WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete banner failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
