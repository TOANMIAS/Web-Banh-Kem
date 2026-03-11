/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/promotionsRoutes.js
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

// Mô tả: Lấy danh sách khuyến mãi (admin)
router.get('/admin/promotions', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT * FROM CakePromotion ORDER BY Id DESC');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch promotions failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo khuyến mãi mới (admin)
router.post('/admin/promotions', async (req, res) => {
    try {
        const {code, title, type, value, startDate, endDate, isActive, usageLimit, isWelcomeVoucher} = req.body;
        const normalizedCode = code ? String(code).trim().toUpperCase() : '';
        if (!normalizedCode || !type || value == null)
            return res.status(400).json({ error: 'code, type and value are required' });
        const pool = await connectToDatabase();
        const result = await pool.request().input('code', sql.NVarChar, normalizedCode).input('title', sql.NVarChar, title || null).input('type', sql.NVarChar, type).input('value', sql.Decimal(18, 2), value).input('startDate', sql.DateTime, startDate || null).input('endDate', sql.DateTime, endDate || null).input('isActive', sql.Bit, isActive ? 1 : 0).input('usageLimit', sql.Int, usageLimit || null).input('isWelcomeVoucher', sql.Bit, isWelcomeVoucher ? 1 : 0).query(`INSERT INTO CakePromotion (Code, Title, Type, Value, StartDate, EndDate, IsActive, UsageLimit, CreatedDate)
                    OUTPUT INSERTED.*
                    VALUES (@code, @title, @type, @value, @startDate, @endDate, @isActive, @usageLimit, GETDATE())`);
        if (result.recordset && result.recordset[0]) {
            try {
                await pool.request().input('id', sql.Int, result.recordset[0].Id).input('isWelcomeVoucher', sql.Bit, isWelcomeVoucher ? 1 : 0).query('UPDATE CakePromotion SET IsWelcomeVoucher = @isWelcomeVoucher WHERE Id = @id');
                result.recordset[0].IsWelcomeVoucher = isWelcomeVoucher ? 1 : 0;
            } catch (_) {
            }
        }
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create promotion failed:', err);
        if (err && (err.number === 2627 || err.number === 2601)) {
            return res.status(400).json({ error: 'Mã voucher đã tồn tại' });
        }
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Cập nhật khuyến mãi theo id (admin)
router.put('/admin/promotions/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {code, title, type, value, startDate, endDate, isActive, usageLimit, isWelcomeVoucher} = req.body;
        const normalizedCode = code ? String(code).trim().toUpperCase() : null;
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).input('code', sql.NVarChar, normalizedCode).input('title', sql.NVarChar, title).input('type', sql.NVarChar, type).input('value', sql.Decimal(18, 2), value).input('startDate', sql.DateTime, startDate).input('endDate', sql.DateTime, endDate).input('isActive', sql.Bit, typeof isActive === 'boolean' ? isActive ? 1 : 0 : null).input('usageLimit', sql.Int, usageLimit).query(`UPDATE CakePromotion
                    SET Code = ISNULL(@code, Code),
                        Title = ISNULL(@title, Title),
                        Type = ISNULL(@type, Type),
                        Value = ISNULL(@value, Value),
                        StartDate = @startDate,
                        EndDate = @endDate,
                        IsActive = ISNULL(@isActive, IsActive),
                        UsageLimit = @usageLimit
                    WHERE Id = @id`);
        if (typeof isWelcomeVoucher === 'boolean') {
            try {
                await pool.request().input('id', sql.Int, id).input('isWelcomeVoucher', sql.Bit, isWelcomeVoucher ? 1 : 0).query('UPDATE CakePromotion SET IsWelcomeVoucher = @isWelcomeVoucher WHERE Id = @id');
            } catch (_) {
            }
        }
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update promotion failed:', err);
        if (err && (err.number === 2627 || err.number === 2601)) {
            return res.status(400).json({ error: 'Mã voucher đã tồn tại' });
        }
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Xóa khuyến mãi theo id (admin)
router.delete('/admin/promotions/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakePromotion WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete promotion failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Gán khuyến mãi cho sản phẩm/variant (admin)
router.post('/admin/promotions/:id/assign', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    const {productIds, variantIds} = req.body;
    try {
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            await new sql.Request(transaction).input('promoId', sql.Int, id).query('DELETE FROM CakePromotionProduct WHERE PromotionId = @promoId');
            if (Array.isArray(productIds)) {
                for (const pid of productIds) {
                    await new sql.Request(transaction).input('promoId', sql.Int, id).input('productId', sql.Int, pid).query('INSERT INTO CakePromotionProduct (PromotionId, ProductId, VariantId) VALUES (@promoId, @productId, NULL)');
                }
            }
            if (Array.isArray(variantIds)) {
                for (const vid of variantIds) {
                    await new sql.Request(transaction).input('promoId', sql.Int, id).input('variantId', sql.Int, vid).query('INSERT INTO CakePromotionProduct (PromotionId, ProductId, VariantId) VALUES (@promoId, NULL, @variantId)');
                }
            }
            await transaction.commit();
            res.json({ updated: (Array.isArray(productIds) ? productIds.length : 0) + (Array.isArray(variantIds) ? variantIds.length : 0) });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Assign promotion failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Lấy danh sách sản phẩm/variant đã gán cho khuyến mãi
router.get('/admin/promotions/:id/assign', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('promoId', sql.Int, id).query('SELECT ProductId, VariantId FROM CakePromotionProduct WHERE PromotionId = @promoId');
        const productIds = Array.from(new Set((result.recordset || []).map(r => Number(r.ProductId)).filter(v => Number.isInteger(v) && v > 0)));
        const variantIds = Array.from(new Set((result.recordset || []).map(r => Number(r.VariantId)).filter(v => Number.isInteger(v) && v > 0)));
        res.json({
            productIds,
            variantIds
        });
    } catch (err) {
        console.error('Fetch promotion assignments failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Kiểm tra tính hợp lệ của mã khuyến mãi cho giỏ hàng
router.post('/promotions/validate', async (req, res) => {
    try {
        const {code, items, email, userId} = req.body;
        if (!code)
            return res.status(400).json({ error: 'code is required' });
        const pool = await connectToDatabase();
        const promoRes = await pool.request().input('code', sql.NVarChar, code).query('SELECT * FROM CakePromotion WHERE Code = @code');
        if (!promoRes.recordset || promoRes.recordset.length === 0)
            return res.status(404).json({
                valid: false,
                reason: 'Mã không tồn tại'
            });
        const promo = promoRes.recordset[0];
        const now = new Date();
        if (!promo.IsActive)
            return res.json({
                valid: false,
                reason: 'Mã đã bị vô hiệu'
            });
        if (promo.StartDate && new Date(promo.StartDate) > now)
            return res.json({
                valid: false,
                reason: 'Mã chưa đến hạn sử dụng'
            });
        if (promo.EndDate && new Date(promo.EndDate) < now)
            return res.json({
                valid: false,
                reason: 'Mã đã hết hạn'
            });
        if (promo.UsageLimit != null && Number(promo.UsageLimit) <= 0)
            return res.json({
                valid: false,
                reason: 'Mã đã hết lượt sử dụng'
            });
        if (promo.IsWelcomeVoucher) {
            const parsedUserId = Number(userId || 0);
            if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
                return res.json({
                    valid: false,
                    reason: 'Voucher khách mới yêu cầu đăng nhập'
                });
            }
            const orderCountRes = await pool.request().input('userId', sql.Int, parsedUserId).query('SELECT COUNT(1) AS Cnt FROM CakeOrder WHERE UserId = @userId');
            const orderCount = Number(orderCountRes.recordset && orderCountRes.recordset[0] ? orderCountRes.recordset[0].Cnt : 0);
            if (orderCount > 0)
                return res.json({
                    valid: false,
                    reason: 'Voucher này chỉ áp dụng cho đơn hàng đầu tiên'
                });
            const normalizedEmail = email ? String(email).trim().toLowerCase() : null;
            if (!normalizedEmail)
                return res.json({
                    valid: false,
                    reason: 'Không xác định email khách hàng'
                });
            const assignRes = await pool.request().input('email', sql.NVarChar, normalizedEmail).input('promoId', sql.Int, promo.Id).query(`
                    SELECT TOP 1 sv.Id
                    FROM CakeSubscriberVoucher sv
                    JOIN CakeNewsletterSubscriber ns ON ns.Id = sv.SubscriberId
                    WHERE ns.Email = @email
                      AND sv.PromotionId = @promoId
                      AND sv.IsUsed = 0
                    ORDER BY sv.AssignedDate DESC
                `);
            if (!assignRes.recordset || assignRes.recordset.length === 0) {
                return res.json({
                    valid: false,
                    reason: 'Voucher chưa được cấp cho email này'
                });
            }
        }
        let applicableTotal = 0;
        if (!Array.isArray(items) || items.length === 0) {
            return res.json({
                valid: false,
                reason: 'Giỏ hàng rỗng'
            });
        }
        const mapRes = await pool.request().input('promoId', sql.Int, promo.Id).query('SELECT ProductId, VariantId FROM CakePromotionProduct WHERE PromotionId = @promoId');
        const maps = mapRes.recordset || [];
        const hasSpecific = maps.length > 0;
        for (const it of items) {
            const pid = it.productId || null;
            const vid = it.variantId || null;
            const qty = Number(it.quantity || 1);
            const price = Number(it.price || it.unitPrice || 0);
            if (!hasSpecific) {
                applicableTotal += price * qty;
            } else {
                const match = maps.find(m => m.ProductId && m.ProductId === pid || m.VariantId && m.VariantId === vid);
                if (match)
                    applicableTotal += price * qty;
            }
        }
        if (applicableTotal <= 0)
            return res.json({
                valid: false,
                reason: 'Mã không áp dụng cho sản phẩm trong giỏ hàng'
            });
        let discount = 0;
        if (promo.Type === 'percent') {
            discount = Number(promo.Value) * applicableTotal / 100;
        } else {
            discount = Number(promo.Value);
            if (discount > applicableTotal)
                discount = applicableTotal;
        }
        res.json({
            valid: true,
            discount: Number(discount.toFixed(2)),
            applicableTotal
        });
    } catch (err) {
        console.error('Validate promotion failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Đánh dấu mã khuyến mãi đã được sử dụng (giảm usage limit)
router.post('/promotions/use', async (req, res) => {
    try {
        const {code} = req.body;
        if (!code)
            return res.status(400).json({ error: 'code is required' });
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const promoRes = await new sql.Request(trx).input('code', sql.NVarChar, code).query('SELECT Id, UsageLimit FROM CakePromotion WHERE Code = @code');
            if (!promoRes.recordset || promoRes.recordset.length === 0) {
                await trx.rollback();
                return res.status(404).json({ error: 'Promotion not found' });
            }
            const promo = promoRes.recordset[0];
            if (promo.UsageLimit == null) {
                await trx.commit();
                return res.json({
                    success: true,
                    remaining: null
                });
            }
            if (promo.UsageLimit <= 0) {
                await trx.rollback();
                return res.status(400).json({ error: 'Promotion usage limit exceeded' });
            }
            const upd = await new sql.Request(trx).input('id', sql.Int, promo.Id).query('UPDATE CakePromotion SET UsageLimit = UsageLimit - 1 WHERE Id = @id; SELECT UsageLimit FROM CakePromotion WHERE Id = @id');
            await trx.commit();
            const remaining = upd.recordset && upd.recordset.length ? upd.recordset[0].UsageLimit : null;
            return res.json({
                success: true,
                remaining
            });
        } catch (inner) {
            await trx.rollback();
            throw inner;
        }
    } catch (err) {
        console.error('Use promotion failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;
