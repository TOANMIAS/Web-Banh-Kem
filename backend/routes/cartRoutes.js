/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/cartRoutes.js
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

// Mô tả: Lấy giỏ hàng theo userId, tạo giỏ mới nếu chưa có
router.get('/cart', async (req, res) => {
    if (!process.env.DB_SERVER)
        return res.json({
            cartId: null,
            userId: null,
            items: []
        });
    try {
        const userId = req.query.userId ? parseInt(String(req.query.userId), 10) : null;
        if (!userId)
            return res.status(400).json({ error: 'userId is required' });
        const pool = await connectToDatabase();
        let cartRes = await pool.request().input('userId', sql.Int, userId).query('SELECT TOP 1 Id, UserId, CreatedDate FROM CakeCart WHERE UserId = @userId');
        let cartId = null;
        if (!cartRes.recordset || cartRes.recordset.length === 0) {
            const created = await pool.request().input('userId', sql.Int, userId).query('INSERT INTO CakeCart (UserId, CreatedDate) OUTPUT INSERTED.Id VALUES (@userId, GETDATE())');
            cartId = created.recordset && created.recordset[0] && created.recordset[0].Id;
        } else {
            cartId = cartRes.recordset[0].Id;
        }
        const itemsRes = await pool.request().input('cartId', sql.Int, cartId).query(`
            SELECT ci.Id, ci.CartId, ci.ProductId, ci.Quantity, p.CakeName, p.ShortDescription, p.IsActive,
                   v.Id AS VariantId, v.Price, v.Stock, i.ImageUrl
            FROM CakeCartItem ci
            LEFT JOIN CakeProduct p ON ci.ProductId = p.Id
            LEFT JOIN CakeVariant v ON v.CakeId = p.Id
            LEFT JOIN CakeProductImage i ON i.ProductId = p.Id
            WHERE ci.CartId = @cartId
        `);
        const items = (itemsRes.recordset || []).map(r => ({
            id: r.Id,
            productId: r.ProductId,
            quantity: r.Quantity,
            productName: r.CakeName,
            price: r.Price != null ? Number(r.Price) : null,
            variantId: r.VariantId,
            image: r.ImageUrl || null,
            stock: r.Stock != null ? Number(r.Stock) : null
        }));
        res.json({
            cartId,
            userId,
            items
        });
    } catch (err) {
        console.error('Fetch cart failed:', err && err.message ? err.message : err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Thêm item vào giỏ hoặc tăng số lượng nếu đã tồn tại
router.post('/cart/items', async (req, res) => {
    try {
        const {cartId, productId, quantity} = req.body;
        if (!cartId || !productId || !quantity)
            return res.status(400).json({ error: 'cartId, productId and quantity are required' });
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const existing = await new sql.Request(trx).input('cartId', sql.Int, cartId).input('productId', sql.Int, productId).query('SELECT TOP 1 Id, Quantity FROM CakeCartItem WHERE CartId = @cartId AND ProductId = @productId');
            if (existing.recordset && existing.recordset.length > 0) {
                const id = existing.recordset[0].Id;
                const newQty = Number(existing.recordset[0].Quantity) + Number(quantity);
                await new sql.Request(trx).input('id', sql.Int, id).input('qty', sql.Int, newQty).query('UPDATE CakeCartItem SET Quantity = @qty WHERE Id = @id');
                await trx.commit();
                return res.json({
                    updated: true,
                    id,
                    quantity: newQty
                });
            }
            const ins = await new sql.Request(trx).input('cartId', sql.Int, cartId).input('productId', sql.Int, productId).input('quantity', sql.Int, quantity).query('INSERT INTO CakeCartItem (CartId, ProductId, Quantity) OUTPUT INSERTED.Id, INSERTED.CartId, INSERTED.ProductId, INSERTED.Quantity VALUES (@cartId, @productId, @quantity)');
            await trx.commit();
            return res.status(201).json(ins.recordset && ins.recordset[0]);
        } catch (inner) {
            await trx.rollback();
            throw inner;
        }
    } catch (err) {
        console.error('Add cart item failed:', err && err.message ? err.message : err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật số lượng item trong giỏ
router.put('/cart/items/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {quantity} = req.body;
        if (quantity == null)
            return res.status(400).json({ error: 'quantity is required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('qty', sql.Int, Number(quantity)).query('UPDATE CakeCartItem SET Quantity = @qty WHERE Id = @id');
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update cart item failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa item khỏi giỏ
router.delete('/cart/items/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeCartItem WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete cart item failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa toàn bộ giỏ hàng và các item liên quan
router.delete('/cart/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            await new sql.Request(trx).input('cartId', sql.Int, id).query('DELETE FROM CakeCartItem WHERE CartId = @cartId');
            const r = await new sql.Request(trx).input('id', sql.Int, id).query('DELETE FROM CakeCart WHERE Id = @id');
            await trx.commit();
            res.json({ deleted: r.rowsAffected.reduce((a, b) => a + b, 0) });
        } catch (inner) {
            await trx.rollback();
            throw inner;
        }
    } catch (err) {
        console.error('Clear cart failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
