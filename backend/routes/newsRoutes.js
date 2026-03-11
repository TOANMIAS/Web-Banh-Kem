/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/newsRoutes.js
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

// Mô tả: Lấy danh sách bài viết/tin tức công khai
router.get('/news', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT Id, Title, Summary, Content, Type, MediaUrl, ThumbnailUrl, SourceUrl, IsActive, CreatedDate, UpdatedDate
            FROM CakeNews
            WHERE IsActive = 1
            ORDER BY CreatedDate DESC, Id DESC
        `);
        res.json(result.recordset || []);
    } catch (err) {
        console.error('Fetch news failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách news cho giao diện admin
router.get('/admin/news', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT Id, Title, Summary, Content, Type, MediaUrl, ThumbnailUrl, SourceUrl, IsActive, CreatedDate, UpdatedDate
            FROM CakeNews
            ORDER BY CreatedDate DESC, Id DESC
        `);
        res.json(result.recordset || []);
    } catch (err) {
        console.error('Fetch admin news failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo bài viết/tin tức mới (admin)
router.post('/admin/news', async (req, res) => {
    try {
        const {title, summary, content, type, mediaUrl, thumbnailUrl, sourceUrl, isActive} = req.body;
        const normalizedTitle = title ? String(title).trim() : '';
        const normalizedType = type === 'video' ? 'video' : 'article';
        if (!normalizedTitle)
            return res.status(400).json({ error: 'title is required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('title', sql.NVarChar, normalizedTitle).input('summary', sql.NVarChar, summary || null).input('content', sql.NVarChar(sql.MAX), content || null).input('type', sql.NVarChar, normalizedType).input('mediaUrl', sql.NVarChar, mediaUrl || null).input('thumbnailUrl', sql.NVarChar, thumbnailUrl || null).input('sourceUrl', sql.NVarChar, sourceUrl || null).input('isActive', sql.Bit, isActive ? 1 : 0).query(`
                INSERT INTO CakeNews (Title, Summary, Content, Type, MediaUrl, ThumbnailUrl, SourceUrl, IsActive, CreatedDate)
                OUTPUT INSERTED.*
                VALUES (@title, @summary, @content, @type, @mediaUrl, @thumbnailUrl, @sourceUrl, @isActive, GETDATE())
            `);
        res.status(201).json(result.recordset && result.recordset[0] ? result.recordset[0] : null);
    } catch (err) {
        console.error('Create news failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật bài viết theo id (admin)
router.put('/admin/news/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {title, summary, content, type, mediaUrl, thumbnailUrl, sourceUrl, isActive} = req.body;
        const normalizedType = type === 'video' ? 'video' : type === 'article' ? 'article' : null;
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('title', sql.NVarChar, title || null).input('summary', sql.NVarChar, summary || null).input('content', sql.NVarChar(sql.MAX), content || null).input('type', sql.NVarChar, normalizedType).input('mediaUrl', sql.NVarChar, mediaUrl || null).input('thumbnailUrl', sql.NVarChar, thumbnailUrl || null).input('sourceUrl', sql.NVarChar, sourceUrl || null).input('isActive', sql.Bit, typeof isActive === 'boolean' ? isActive ? 1 : 0 : null).query(`
                UPDATE CakeNews
                SET Title = ISNULL(@title, Title),
                    Summary = @summary,
                    Content = @content,
                    Type = ISNULL(@type, Type),
                    MediaUrl = @mediaUrl,
                    ThumbnailUrl = @thumbnailUrl,
                    SourceUrl = @sourceUrl,
                    IsActive = ISNULL(@isActive, IsActive),
                    UpdatedDate = GETDATE()
                WHERE Id = @id
            `);
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update news failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa bài viết theo id (admin)
router.delete('/admin/news/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeNews WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete news failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
