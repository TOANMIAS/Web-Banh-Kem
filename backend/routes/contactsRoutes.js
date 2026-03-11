/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/contactsRoutes.js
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

// Mô tả: Tạo liên hệ/feedback từ khách hàng
router.post('/contact', async (req, res) => {
    try {
        const {fullName, email, message} = req.body;
        if (!email || !message)
            return res.status(400).json({ error: 'Email and message are required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('fullName', sql.NVarChar, fullName || null).input('email', sql.NVarChar, email).input('message', sql.NVarChar, message).query(`INSERT INTO CakeContact (FullName, Email, Message, CreatedDate)
                    OUTPUT INSERTED.Id, INSERTED.FullName, INSERTED.Email, INSERTED.Message, INSERTED.CreatedDate
                    VALUES (@fullName, @email, @message, GETDATE())`);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create contact failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách liên hệ cho admin
router.get('/admin/contacts', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, FullName, Email, Message, CreatedDate FROM CakeContact ORDER BY CreatedDate DESC');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch admin contacts failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa liên hệ theo id (admin)
router.delete('/admin/contacts/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeContact WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete contact failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
