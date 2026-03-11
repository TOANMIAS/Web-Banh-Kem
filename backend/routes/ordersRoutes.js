/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/routes/ordersRoutes.js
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

// Mô tả: Chuẩn hóa trạng thái để tránh lệch giữa UI và DB
const normalizeOrderStatus = status => {
    const raw = String(status || '').trim();
    if (!raw)
        return 'Đang chờ';
    const lower = raw.toLowerCase();
    if (lower === 'đang chờ')
        return 'Đang chờ';
    if (lower === 'đang làm')
        return 'Đang làm';
    if (lower === 'giao hàng')
        return 'Giao hàng';
    if (lower === 'hoàn thành' || lower === 'đã hoàn thành')
        return 'Đã hoàn thành';
    if (lower === 'đã hủy')
        return 'Đã hủy';
    return raw;
};

// Mô tả: Kiểm tra trạng thái hoàn thành
const isOrderCompletedStatus = status => normalizeOrderStatus(status) === 'Đã hoàn thành';

// Mô tả: Middleware kiểm tra DB cho endpoint đơn hàng
router.get('/orders', (req, res, next) => {
    if (!process.env.DB_SERVER)
        return res.json([]);
    next();
});

// Mô tả: Lấy danh sách đơn hàng (có filter theo userId hoặc email)
router.get('/orders', async (req, res) => {
    if (!process.env.DB_SERVER)
        return res.json([]);
    try {
        const pool = await connectToDatabase();
        const userId = req.query.userId ? parseInt(String(req.query.userId), 10) : null;
        const email = req.query.email ? String(req.query.email) : null;
        let baseSql = `SELECT o.*, u.Username as CustomerName, u.Email as CustomerEmail FROM CakeOrder o LEFT JOIN CakeUser u ON o.UserId = u.Id`;
        const params = [];
        if (userId) {
            baseSql += ` WHERE o.UserId = @userId`;
        } else if (email) {
            baseSql += ` WHERE (o.Email = @email OR u.Email = @email)`;
        }
        baseSql += ` ORDER BY o.Id DESC`;
        const reqDb = pool.request();
        if (userId)
            reqDb.input('userId', sql.Int, userId);
        if (email)
            reqDb.input('email', sql.NVarChar, email);
        const result = await reqDb.query(baseSql);
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch orders failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Tạo đơn hàng mới, xử lý voucher, payment và stock
router.post('/orders', async (req, res) => {
    const {customerName, phone, address, items, total, userId, email, paymentMethod, promotionCode, promotionDiscount} = req.body;
    if (!Array.isArray(items) || items.length === 0)
        return res.status(400).json({ error: 'Items are required' });
    if (!process.env.DB_SERVER) {
        console.warn('Attempt to create order but DB is not configured');
        return res.status(503).json({ error: 'Database not configured. Set DB_SERVER and other DB_* env variables to enable order creation.' });
    }
    const pool = await connectToDatabase();
    const transaction = new sql.Transaction(pool);
    try {
        const step = name => console.log(`[create-order] ${ new Date().toISOString() } ${ name }`);
        await transaction.begin();
        step('transaction.begin ok');
        step('query CakeOrder columns');
        const orderColsResult = await pool.request().query('SELECT COLUMN_NAME, IS_NULLABLE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = \'CakeOrder\'');
        const orderCols = (orderColsResult.recordset || []).map(r => ({ name: (r.COLUMN_NAME || r.Column_Name || '').toString() }));
        const includeEmail = orderCols.some(c => /email/i.test(c.name));
        const parsedUserId = Number(userId);
        if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
            await transaction.rollback();
            return res.status(401).json({ error: 'Vui lòng đăng nhập hoặc đăng ký để thanh toán.' });
        }
        step('query user by userId');
        const userCheck = await pool.request().input('uid', sql.Int, parsedUserId).query('SELECT TOP 1 Id, Email, FullName, Username FROM CakeUser WHERE Id = @uid');
        if (!userCheck.recordset || userCheck.recordset.length === 0) {
            await transaction.rollback();
            return res.status(401).json({ error: 'Tài khoản không hợp lệ, vui lòng đăng nhập lại.' });
        }
        const safeUserId = Number(userCheck.recordset[0].Id);
        const resolvedCustomerName = customerName || userCheck.recordset[0].FullName || userCheck.recordset[0].Username || null;
        const resolvedNotificationEmail = (email ? String(email).trim() : null) || userCheck.recordset[0].Email || null;
        let validatedPromoCode = null;
        let validatedDiscount = 0;
        let subscriberVoucherIdToUse = null;
        const normalizedPromoCode = promotionCode ? String(promotionCode).trim().toUpperCase() : '';
        if (normalizedPromoCode) {
            const promoRes = await new sql.Request(transaction).input('code', sql.NVarChar, normalizedPromoCode).query('SELECT * FROM CakePromotion WHERE Code = @code');
            if (!promoRes.recordset || promoRes.recordset.length === 0) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi không tồn tại' });
            }
            const promo = promoRes.recordset[0];
            const now = new Date();
            if (!promo.IsActive) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi đã bị vô hiệu' });
            }
            if (promo.StartDate && new Date(promo.StartDate) > now) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi chưa đến hạn sử dụng' });
            }
            if (promo.EndDate && new Date(promo.EndDate) < now) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi đã hết hạn' });
            }
            if (promo.UsageLimit != null && Number(promo.UsageLimit) <= 0) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi đã hết lượt sử dụng' });
            }
            if (promo.IsWelcomeVoucher) {
                const firstOrderCheck = await new sql.Request(transaction).input('userId', sql.Int, safeUserId).query('SELECT COUNT(1) AS Cnt FROM CakeOrder WHERE UserId = @userId');
                const userOrderCount = Number(firstOrderCheck.recordset && firstOrderCheck.recordset[0] ? firstOrderCheck.recordset[0].Cnt : 0);
                if (userOrderCount > 0) {
                    await transaction.rollback();
                    return res.status(400).json({ error: 'Voucher này chỉ áp dụng cho đơn hàng đầu tiên' });
                }
                const normalizedEmail = resolvedNotificationEmail ? String(resolvedNotificationEmail).trim().toLowerCase() : null;
                if (!normalizedEmail) {
                    await transaction.rollback();
                    return res.status(400).json({ error: 'Không xác định email nhận voucher' });
                }
                const assignRes = await new sql.Request(transaction).input('email', sql.NVarChar, normalizedEmail).input('promoId', sql.Int, promo.Id).query(`
                        SELECT TOP 1 sv.Id
                        FROM CakeSubscriberVoucher sv
                        JOIN CakeNewsletterSubscriber ns ON ns.Id = sv.SubscriberId
                        WHERE ns.Email = @email
                          AND sv.PromotionId = @promoId
                          AND sv.IsUsed = 0
                        ORDER BY sv.AssignedDate DESC
                    `);
                if (!assignRes.recordset || assignRes.recordset.length === 0) {
                    await transaction.rollback();
                    return res.status(400).json({ error: 'Voucher chưa được cấp cho tài khoản/email này' });
                }
                subscriberVoucherIdToUse = Number(assignRes.recordset[0].Id);
            }
            const mapRes = await new sql.Request(transaction).input('promoId', sql.Int, promo.Id).query('SELECT ProductId, VariantId FROM CakePromotionProduct WHERE PromotionId = @promoId');
            const maps = mapRes.recordset || [];
            const hasSpecific = maps.length > 0;
            let applicableTotal = 0;
            for (const it of items) {
                const pid = Number(it.productId || 0) || null;
                const vid = Number(it.variantId || 0) || null;
                const qty = Number(it.quantity || 1);
                const price = Number(it.price || it.unitPrice || 0);
                if (!hasSpecific) {
                    applicableTotal += price * qty;
                } else {
                    const match = maps.find(m => m.ProductId && Number(m.ProductId) === pid || m.VariantId && Number(m.VariantId) === vid);
                    if (match)
                        applicableTotal += price * qty;
                }
            }
            if (applicableTotal <= 0) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Mã khuyến mãi không áp dụng cho giỏ hàng này' });
            }
            if (promo.Type === 'percent') {
                validatedDiscount = Number(promo.Value) * applicableTotal / 100;
            } else {
                validatedDiscount = Number(promo.Value);
                if (validatedDiscount > applicableTotal)
                    validatedDiscount = applicableTotal;
            }
            validatedDiscount = Number(validatedDiscount.toFixed(2));
            const clientDiscount = Number(promotionDiscount || 0);
            if (Math.abs(clientDiscount - validatedDiscount) > 1) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Giá trị giảm giá không hợp lệ, vui lòng áp dụng lại mã.' });
            }
            if (promo.UsageLimit != null) {
                await new sql.Request(transaction).input('id', sql.Int, promo.Id).query('UPDATE CakePromotion SET UsageLimit = UsageLimit - 1 WHERE Id = @id');
            }
            validatedPromoCode = normalizedPromoCode;
        }
        const orderReq = new sql.Request(transaction).input('customerName', sql.NVarChar, resolvedCustomerName).input('phone', sql.NVarChar, phone || null).input('address', sql.NVarChar, address || null).input('total', sql.Decimal(18, 2), total || 0).input('status', sql.NVarChar, 'Đang chờ').input('userId', sql.Int, safeUserId);
        if (includeEmail)
            orderReq.input('email', sql.NVarChar, resolvedNotificationEmail || null);
        const cols = [
            'CustomerName',
            'Phone',
            'Address',
            'Total',
            'Status',
            'UserId'
        ];
        const vals = [
            '@customerName',
            '@phone',
            '@address',
            '@total',
            '@status',
            '@userId'
        ];
        if (includeEmail) {
            cols.push('Email');
            vals.push('@email');
        }
        const insertSql = `INSERT INTO CakeOrder (${ cols.join(',') }, CreatedDate) OUTPUT INSERTED.Id VALUES (${ vals.join(',') }, GETDATE())`;
        step('insert CakeOrder');
        const orderInsert = await orderReq.query(insertSql);
        const orderId = orderInsert.recordset && orderInsert.recordset[0] && orderInsert.recordset[0].Id;
        if (!orderId)
            throw new Error('Failed to create order');
        try {
            const shippingTableCheck = await new sql.Request(transaction).query(`
                SELECT 1
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
            `);
            if (shippingTableCheck.recordset && shippingTableCheck.recordset.length > 0) {
                const shippingColsRes = await new sql.Request(transaction).query(`
                    SELECT COLUMN_NAME
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
                `);
                const shippingCols = new Set((shippingColsRes.recordset || []).map(c => String(c.COLUMN_NAME || '').toLowerCase()));
                if (shippingCols.has('orderid')) {
                    const insertCols = ['OrderId'];
                    const insertVals = ['@orderId'];
                    const shippingReq = new sql.Request(transaction).input('orderId', sql.Int, orderId);
                    if (shippingCols.has('address')) {
                        insertCols.push('Address');
                        insertVals.push('@address');
                        shippingReq.input('address', sql.NVarChar, address || null);
                    }
                    if (shippingCols.has('phone')) {
                        insertCols.push('Phone');
                        insertVals.push('@phone');
                        shippingReq.input('phone', sql.NVarChar, phone || null);
                    }
                    if (shippingCols.has('shippingstatus')) {
                        insertCols.push('ShippingStatus');
                        insertVals.push('N\'Đang giao\'');
                    }
                    await shippingReq.query(`INSERT INTO CakeShipping (${ insertCols.join(', ') }) VALUES (${ insertVals.join(', ') })`);
                }
            }
        } catch (shippingErr) {
            await transaction.rollback();
            throw new Error(`Create shipping failed: ${ shippingErr && shippingErr.message ? shippingErr.message : shippingErr }`);
        }
        try {
            const paymentTableCheck = await new sql.Request(transaction).query(`
                SELECT 1
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
            `);
            if (paymentTableCheck.recordset && paymentTableCheck.recordset.length > 0) {
                const paymentColsRes = await new sql.Request(transaction).query(`
                    SELECT COLUMN_NAME
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
                `);
                const paymentCols = new Set((paymentColsRes.recordset || []).map(c => String(c.COLUMN_NAME || '').toLowerCase()));
                const normalizedMethod = String(paymentMethod || 'COD').trim().toUpperCase() === 'BANK_TRANSFER' ? 'Chuyển khoản' : 'COD';
                const paymentStatus = 'Chờ duyệt';
                const hasOrderId = paymentCols.has('orderid');
                const hasPaymentMethod = paymentCols.has('paymentmethod');
                const hasStatus = paymentCols.has('status');
                if (hasOrderId && hasPaymentMethod && hasStatus) {
                    const paymentReq = new sql.Request(transaction).input('orderId', sql.Int, orderId).input('paymentMethod', sql.NVarChar, normalizedMethod).input('status', sql.NVarChar, paymentStatus);
                    const insertCols = [
                        'OrderId',
                        'PaymentMethod',
                        'Status'
                    ];
                    const insertVals = [
                        '@orderId',
                        '@paymentMethod',
                        '@status'
                    ];
                    if (paymentCols.has('paymentdate')) {
                        insertCols.push('PaymentDate');
                        insertVals.push('GETDATE()');
                    }
                    const paymentInsertSql = `INSERT INTO CakePayment (${ insertCols.join(', ') }) VALUES (${ insertVals.join(', ') })`;
                    await paymentReq.query(paymentInsertSql);
                } else {
                    console.warn('CakePayment exists but required columns are missing; skip creating payment row.');
                }
            }
        } catch (payErr) {
            await transaction.rollback();
            throw new Error(`Create payment failed: ${ payErr && payErr.message ? payErr.message : payErr }`);
        }
        if (subscriberVoucherIdToUse) {
            await new sql.Request(transaction).input('voucherId', sql.Int, subscriberVoucherIdToUse).input('orderId', sql.Int, orderId).query('UPDATE CakeSubscriberVoucher SET IsUsed = 1, UsedDate = GETDATE(), UsedOrderId = @orderId WHERE Id = @voucherId');
        }
        for (const it of items) {
            const cakeId = Number(it.productId);
            const variantId = it.variantId != null ? Number(it.variantId) : null;
            const qty = Number(it.quantity || 0);
            if (isNaN(cakeId) || qty <= 0) {
                await transaction.rollback();
                return res.status(400).json({ error: 'Invalid item' });
            }
            let rowsAffected = 0;
            if (variantId) {
                step(`update stock by variant ${ variantId }`);
                const upd = await new sql.Request(transaction).input('vid', sql.Int, variantId).input('qty', sql.Int, qty).query('UPDATE CakeVariant SET Stock = Stock - @qty WHERE Id = @vid AND Stock >= @qty');
                rowsAffected = upd.rowsAffected.reduce((a, b) => a + b, 0);
            } else {
                step(`update stock default by product ${ cakeId }`);
                const updDefault = await new sql.Request(transaction).input('cakeId', sql.Int, cakeId).input('qty', sql.Int, qty).query('UPDATE TOP (1) CakeVariant SET Stock = Stock - @qty WHERE CakeId = @cakeId AND Size = N\'Default\' AND Stock >= @qty');
                rowsAffected = updDefault.rowsAffected.reduce((a, b) => a + b, 0);
                if (rowsAffected === 0) {
                    step(`update stock any by product ${ cakeId }`);
                    const updAny = await new sql.Request(transaction).input('cakeId', sql.Int, cakeId).input('qty', sql.Int, qty).query('UPDATE TOP (1) CakeVariant SET Stock = Stock - @qty WHERE CakeId = @cakeId AND Stock >= @qty');
                    rowsAffected = updAny.rowsAffected.reduce((a, b) => a + b, 0);
                }
            }
            if (rowsAffected === 0) {
                await transaction.rollback();
                return res.status(400).json({ error: `Insufficient stock for product ${ cakeId }` });
            }
            step('query order detail table name');
            const tableCheck = await new sql.Request(transaction).query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME IN (\'CakeOrderItem\',\'CakeOrderDetail\')');
            const tableName = tableCheck.recordset && tableCheck.recordset[0] && tableCheck.recordset[0].TABLE_NAME;
            if (tableName) {
                step(`query columns for ${ tableName }`);
                const colsRes = await new sql.Request(transaction).input('tableName', sql.NVarChar, tableName).query('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = @tableName');
                const existingCols = (colsRes.recordset || []).map(r => String(r.COLUMN_NAME || r.Column_Name || '').toLowerCase());
                const findCol = (regex, excludeRegex) => (colsRes.recordset || []).find(r => {
                    const name = String(r.COLUMN_NAME || r.Column_Name || '');
                    if (!name)
                        return false;
                    if (excludeRegex && excludeRegex.test(name))
                        return false;
                    return regex.test(name);
                });
                const orderColObj = findCol(/order/i, /created|updated|date|status|note|code/i);
                const productColObj = findCol(/product|cake(?!order)|item/i, /order|variant|price|amount|quantity|qty|created|updated|date|status|note|code/i);
                const qtyColObj = findCol(/quantity|qty|count/i);
                const variantColObj = findCol(/variant/i);
                const priceColObj = findCol(/price|amount|unitprice/i);
                const orderColName = orderColObj ? orderColObj.COLUMN_NAME || orderColObj.Column_Name : null;
                const productColName = productColObj ? productColObj.COLUMN_NAME || productColObj.Column_Name : null;
                const qtyColName = qtyColObj ? qtyColObj.COLUMN_NAME || qtyColObj.Column_Name : null;
                const variantColName = variantColObj ? variantColObj.COLUMN_NAME || variantColObj.Column_Name : null;
                const priceColName = priceColObj ? priceColObj.COLUMN_NAME || priceColObj.Column_Name : null;
                if (!orderColName || !qtyColName || !productColName && !variantColName) {
                    throw new Error(`Missing required order detail columns in ${ tableName }. Found: ${ existingCols.join(', ') }`);
                }
                const insertCols = [
                    orderColName,
                    qtyColName
                ];
                const insertParams = [
                    '@orderId',
                    '@quantity'
                ];
                const reqInsert = new sql.Request(transaction).input('orderId', sql.Int, orderId).input('quantity', sql.Int, qty);
                if (productColName) {
                    insertCols.push(productColName);
                    insertParams.push('@productId');
                    reqInsert.input('productId', sql.Int, cakeId);
                }
                if (variantColName) {
                    let resolvedVariantId = Number.isInteger(Number(variantId)) ? Number(variantId) : null;
                    if (!resolvedVariantId) {
                        step(`resolve variant by product ${ cakeId }`);
                        const variantPick = await new sql.Request(transaction).input('cakeId', sql.Int, cakeId).query('SELECT TOP 1 Id FROM CakeVariant WHERE CakeId = @cakeId ORDER BY CASE WHEN Size = N\'Default\' THEN 0 ELSE 1 END, Id');
                        if (variantPick.recordset && variantPick.recordset.length > 0) {
                            resolvedVariantId = Number(variantPick.recordset[0].Id);
                        }
                    }
                    if (!resolvedVariantId) {
                        throw new Error(`Cannot resolve variant for product ${ cakeId }`);
                    }
                    insertCols.push(variantColName);
                    insertParams.push('@variantId');
                    reqInsert.input('variantId', sql.Int, resolvedVariantId);
                }
                if (priceColName) {
                    insertCols.push(priceColName);
                    insertParams.push('@price');
                    reqInsert.input('price', sql.Decimal(18, 2), it.price || 0);
                }
                const insertSql = `INSERT INTO ${ tableName } (${ insertCols.join(',') }) VALUES (${ insertParams.join(',') })`;
                console.log('Order items insert:', {
                    tableName,
                    existingCols,
                    insertCols,
                    insertParams,
                    insertSql
                });
                try {
                    step(`insert ${ tableName }`);
                    await reqInsert.query(insertSql);
                } catch (e) {
                    console.error('Order items insert failed for table', tableName, 'with SQL:', insertSql, 'error:', e && e.message ? e.message : e);
                    throw e;
                }
            }
        }
        await transaction.commit();
        step('transaction.commit ok');
        if (resolvedNotificationEmail) {
            sendOrderNotificationEmail({
                to: resolvedNotificationEmail,
                orderId,
                customerName: resolvedCustomerName,
                items,
                total,
                phone,
                address
            }).catch(err => console.error('Order notification email error:', err));
        }
        res.status(201).json({
            id: orderId,
            paymentMethod: paymentMethod || 'COD',
            promotionCode: validatedPromoCode,
            discount: validatedDiscount
        });
    } catch (err) {
        try {
            await transaction.rollback();
        } catch (e) {
        }
        console.error('Create order failed:', err && err.stack ? err.stack : err);
        const msg = err && err.message ? err.message : 'Server Error';
        res.status(500).json({ error: msg });
    }
});

// Mô tả: Cập nhật trạng thái đơn hàng (admin) và gửi email thông báo
router.put('/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const {status} = req.body;
        const normalizedStatus = normalizeOrderStatus(status);
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const orderInfoRes = await new sql.Request(trx).input('id', sql.Int, id).query(`
                    SELECT TOP 1 o.Id, o.Status AS CurrentStatus, o.CustomerName,
                           u.Email AS CustomerEmail
                    FROM CakeOrder o
                    LEFT JOIN CakeUser u ON u.Id = o.UserId
                    WHERE o.Id = @id
                `);
            if (!orderInfoRes.recordset || orderInfoRes.recordset.length === 0) {
                await trx.rollback();
                return res.status(404).json({ error: 'Order not found' });
            }
            const orderInfo = orderInfoRes.recordset[0];
            const result = await new sql.Request(trx).input('id', sql.Int, id).input('status', sql.NVarChar, normalizedStatus).query('UPDATE CakeOrder SET Status = @status WHERE Id = @id');
            let paymentStatusAfterUpdate = null;
            if (isOrderCompletedStatus(normalizedStatus)) {
                const paymentTableCheck = await new sql.Request(trx).query(`
                    SELECT 1
                    FROM INFORMATION_SCHEMA.TABLES
                    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
                `);
                if (paymentTableCheck.recordset && paymentTableCheck.recordset.length > 0) {
                    const colsRes = await new sql.Request(trx).query(`
                        SELECT COLUMN_NAME
                        FROM INFORMATION_SCHEMA.COLUMNS
                        WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
                    `);
                    const cols = new Set((colsRes.recordset || []).map(c => String(c.COLUMN_NAME || '').toLowerCase()));
                    const paymentSql = cols.has('paymentdate') ? 'UPDATE CakePayment SET Status = N\'Đã thanh toán\', PaymentDate = GETDATE() WHERE OrderId = @orderId' : 'UPDATE CakePayment SET Status = N\'Đã thanh toán\' WHERE OrderId = @orderId';
                    await new sql.Request(trx).input('orderId', sql.Int, id).query(paymentSql);
                    paymentStatusAfterUpdate = 'Đã thanh toán';
                }
                try {
                    const shippingTableCheck2 = await new sql.Request(trx).query(`
                        SELECT 1
                        FROM INFORMATION_SCHEMA.TABLES
                        WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
                    `);
                    if (shippingTableCheck2.recordset && shippingTableCheck2.recordset.length > 0) {
                        const updateShippingRes = await new sql.Request(trx).input('orderId', sql.Int, id).query("UPDATE CakeShipping SET ShippingStatus = N'Đã giao' WHERE OrderId = @orderId");
                        const shippingUpdated = updateShippingRes.rowsAffected.reduce((a, b) => a + b, 0);
                        if (shippingUpdated === 0) {
                            await new sql.Request(trx).input('orderId', sql.Int, id).query("INSERT INTO CakeShipping (OrderId, ShippingStatus) VALUES (@orderId, N'Đã giao')");
                        }
                    }
                } catch (shipErr) {
                    console.error('Update shipping during order complete failed:', shipErr);
                }
            }
            await trx.commit();
            if (orderInfo.CustomerEmail && normalizeOrderStatus(orderInfo.CurrentStatus) !== normalizedStatus) {
                sendOrderStatusUpdateEmail({
                    to: orderInfo.CustomerEmail,
                    orderId: id,
                    customerName: orderInfo.CustomerName,
                    orderStatus: normalizedStatus,
                    paymentStatus: paymentStatusAfterUpdate || null
                }).catch(err => console.error('Send order status email failed:', err));
            }
            res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update order status failed:', err);
        res.status(500).json({ error: err && err.message ? err.message : 'Server Error' });
    }
});

// Mô tả: Khách hàng xác nhận đã nhận hàng
router.put('/orders/:id/confirm-received', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const userId = Number(req.body?.userId || 0);
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({ error: 'Vui lòng đăng nhập để xác nhận đã nhận hàng.' });
        }
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
                const orderRes = await new sql.Request(trx).input('id', sql.Int, id).input('userId', sql.Int, userId).query(`
                    SELECT TOP 1 o.Id, o.Status, o.CustomerName, o.Address, o.Phone, u.Email AS CustomerEmail
                    FROM CakeOrder o
                    LEFT JOIN CakeUser u ON u.Id = o.UserId
                    WHERE o.Id = @id AND o.UserId = @userId
                `);
            if (!orderRes.recordset || orderRes.recordset.length === 0) {
                await trx.rollback();
                return res.status(404).json({ error: 'Không tìm thấy đơn hàng thuộc tài khoản của bạn.' });
            }
            const current = normalizeOrderStatus(orderRes.recordset[0].Status);
            if (current !== 'Giao hàng') {
                await trx.rollback();
                return res.status(400).json({ error: 'Chỉ có thể xác nhận khi đơn đang ở trạng thái Giao hàng.' });
            }
            await new sql.Request(trx).input('id', sql.Int, id).query(`
                UPDATE CakeOrder
                SET CustomerConfirmed = 1,
                    CustomerConfirmedAt = GETDATE(),
                    Status = N'Đã hoàn thành',
                    CompletedAt = GETDATE()
                WHERE Id = @id
            `);

            const shippingTableCheck = await new sql.Request(trx).query(`
                SELECT 1
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
            `);
            if (shippingTableCheck.recordset && shippingTableCheck.recordset.length > 0) {
                const updateShipping = await new sql.Request(trx).input('orderId', sql.Int, id).query("UPDATE CakeShipping SET ShippingStatus = N'Đã giao' WHERE OrderId = @orderId");
                const shippingUpdated = updateShipping.rowsAffected.reduce((a, b) => a + b, 0);
                if (shippingUpdated === 0) {
                    await new sql.Request(trx).input('orderId', sql.Int, id).input('address', sql.NVarChar, orderRes.recordset[0].Address || null).input('phone', sql.NVarChar, orderRes.recordset[0].Phone || null).query(`
                        INSERT INTO CakeShipping (OrderId, Address, Phone, ShippingStatus)
                        VALUES (@orderId, @address, @phone, N'Đã giao')
                    `);
                }
            }

            const paymentTableCheck = await new sql.Request(trx).query(`
                SELECT 1
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
            `);
            if (paymentTableCheck.recordset && paymentTableCheck.recordset.length > 0) {
                const colsRes = await new sql.Request(trx).query(`
                    SELECT COLUMN_NAME
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
                `);
                const cols = new Set((colsRes.recordset || []).map(c => String(c.COLUMN_NAME || '').toLowerCase()));
                const paymentSql = cols.has('paymentdate') ? 'UPDATE CakePayment SET Status = N\'Đã thanh toán\', PaymentDate = GETDATE() WHERE OrderId = @orderId' : 'UPDATE CakePayment SET Status = N\'Đã thanh toán\' WHERE OrderId = @orderId';
                await new sql.Request(trx).input('orderId', sql.Int, id).query(paymentSql);
            }
            await trx.commit();
            const orderInfo = orderRes.recordset[0];
            if (orderInfo.CustomerEmail) {
                sendOrderStatusUpdateEmail({
                    to: orderInfo.CustomerEmail,
                    orderId: id,
                    customerName: orderInfo.CustomerName,
                    orderStatus: 'Đã hoàn thành',
                    paymentStatus: 'Đã thanh toán'
                }).catch(err => console.error('Send confirm-received email failed:', err));
            }
            res.json({
                updated: 1,
                status: 'Đã hoàn thành'
            });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Confirm received failed:', err);
        res.status(500).json({ error: err && err.message ? err.message : 'Server Error' });
    }
});

// Mô tả: Xóa đơn hàng và bản ghi chi tiết liên quan
router.delete('/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const tableCheck = await pool.request().query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_CATALOG=\'CAKE_SHOP_DB\' AND TABLE_NAME IN (\'CakeOrderItem\',\'CakeOrderDetail\',\'OrderDetail\')');
        const detailTable = tableCheck.recordset && tableCheck.recordset[0] ? tableCheck.recordset[0].TABLE_NAME : null;
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            if (detailTable) {
                const colsRes = await new sql.Request(transaction).input('tableName', sql.NVarChar, detailTable).query('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = @tableName');
                const colRecords = colsRes.recordset || [];
                const orderColObj = colRecords.find(r => {
                    const name = String(r.COLUMN_NAME || '').toLowerCase();
                    return /order/i.test(name) && !/created|updated|date|status|note|code/i.test(name);
                });
                if (orderColObj) {
                    const orderColName = orderColObj.COLUMN_NAME;
                    const delReq = new sql.Request(transaction).input('orderId', sql.Int, id);
                    await delReq.query(`DELETE FROM ${ detailTable } WHERE ${ orderColName } = @orderId`);
                }
            }
            const result = await new sql.Request(transaction).input('id', sql.Int, id).query('DELETE FROM CakeOrder WHERE Id = @id');
            await transaction.commit();
            res.json({ deleted: result.rowsAffected && result.rowsAffected[0] ? result.rowsAffected[0] : 0 });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (err) {
        const errMsg = err && (err.message || err.originalError?.message || String(err)) || 'Unknown error';
        console.error('Delete order failed:', errMsg);
        res.status(500).json({ error: errMsg });
    }
});

// Mô tả: Trả về thống kê tóm tắt đơn hàng
router.get('/orders/stats/summary', async (req, res) => {
    if (!process.env.DB_SERVER)
        return res.json({
            total: 0,
            pending: 0,
            processing: 0,
            completed: 0,
            cancelled: 0
        });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN Status = 'Đang chờ' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN Status IN ('Đang làm', N'Giao hàng') THEN 1 ELSE 0 END) as processing,
                SUM(CASE WHEN Status IN (N'Đã hoàn thành', N'Hoàn thành') THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN Status = 'Đã hủy' THEN 1 ELSE 0 END) as cancelled
            FROM CakeOrder
        `);
        const stats = result.recordset && result.recordset[0] ? result.recordset[0] : {
            total: 0,
            pending: 0,
            processing: 0,
            completed: 0,
            cancelled: 0
        };
        res.json({
            total: Number(stats.total || 0),
            pending: Number(stats.pending || 0),
            processing: Number(stats.processing || 0),
            completed: Number(stats.completed || 0),
            cancelled: Number(stats.cancelled || 0)
        });
    } catch (err) {
        console.error('Fetch order stats failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Admin hoàn tất đơn hàng thủ công (fallback)
router.put('/orders/:id/admin-complete', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const getEmailRes = await new sql.Request(trx).input('id', sql.Int, id).query(`
                SELECT o.CustomerName, u.Email AS CustomerEmail 
                FROM CakeOrder o
                LEFT JOIN CakeUser u ON u.Id = o.UserId
                WHERE o.Id = @id
            `);
            const orderInfo = getEmailRes.recordset?.[0] || {};

            await new sql.Request(trx).input('id', sql.Int, id).query("UPDATE CakeOrder SET Status = N'Đã hoàn thành', CompletedAt = GETDATE() WHERE Id = @id");
            await new sql.Request(trx).input('orderId', sql.Int, id).query("UPDATE CakeShipping SET ShippingStatus = N'Đã giao' WHERE OrderId = @orderId");
            await trx.commit();
            
            if (orderInfo.CustomerEmail) {
                const { sendOrderStatusUpdateEmail } = require('../utils/email');
                sendOrderStatusUpdateEmail({
                    to: orderInfo.CustomerEmail,
                    orderId: id,
                    customerName: orderInfo.CustomerName || 'Khách hàng',
                    orderStatus: 'Đã hoàn thành',
                    paymentStatus: 'Đã thanh toán (N/A)'
                }).catch(err => console.error('Send Complete email failed:', err));
            }
            res.json({ updated: 1, status: 'Đã hoàn thành' });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Admin complete failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Alias theo chuẩn URL admin
router.put('/admin/orders/:id/complete', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const getEmailRes = await new sql.Request(trx).input('id', sql.Int, id).query(`
                SELECT o.CustomerName, u.Email AS CustomerEmail 
                FROM CakeOrder o
                LEFT JOIN CakeUser u ON u.Id = o.UserId
                WHERE o.Id = @id
            `);
            const orderInfo = getEmailRes.recordset?.[0] || {};

            await new sql.Request(trx).input('id', sql.Int, id).query("UPDATE CakeOrder SET Status = N'Đã hoàn thành', CompletedAt = GETDATE() WHERE Id = @id");
            await new sql.Request(trx).input('orderId', sql.Int, id).query("UPDATE CakeShipping SET ShippingStatus = N'Đã giao' WHERE OrderId = @orderId");
            await trx.commit();
            
            if (orderInfo.CustomerEmail) {
                const { sendOrderStatusUpdateEmail } = require('../utils/email');
                sendOrderStatusUpdateEmail({
                    to: orderInfo.CustomerEmail,
                    orderId: id,
                    customerName: orderInfo.CustomerName || 'Khách hàng',
                    orderStatus: 'Đã hoàn thành',
                    paymentStatus: 'Đã thanh toán (N/A)'
                }).catch(err => console.error('Send alias Complete email failed:', err));
            }
            res.json({ updated: 1, status: 'Đã hoàn thành' });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Admin complete failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Mô tả: Trả về JSON để preview hoặc xuất file Excel báo cáo doanh thu
// Query params:
//  - period: day|week|month|quarter|year (mặc định: month)
//  - startDate, endDate: YYYY-MM-DD (tuỳ chọn)
//  - export: "excel" để tải file .xlsx, nếu không sẽ trả về JSON
router.get('/admin/reports/sales', async (req, res) => {
    if (!process.env.DB_SERVER)
        return res.status(503).json({ error: 'Database not configured' });
    try {
        const period = String(req.query.period || 'month').toLowerCase();
        const startDate = req.query.startDate ? String(req.query.startDate) : null;
        const endDate = req.query.endDate ? String(req.query.endDate) : null;
        const mode = String(req.query.export || '').toLowerCase(); // "excel"

        const pool = await connectToDatabase();
        const whereClauses = [];
        const reqDb = pool.request();
        if (startDate) {
            whereClauses.push('CreatedDate >= @startDate');
            reqDb.input('startDate', sql.DateTime, new Date(startDate));
        }
        if (endDate) {
            // include end of day
            const ed = new Date(endDate);
            ed.setHours(23,59,59,999);
            whereClauses.push('CreatedDate <= @endDate');
            reqDb.input('endDate', sql.DateTime, ed);
        }
        const whereSql = whereClauses.length > 0 ? ('WHERE ' + whereClauses.join(' AND ')) : '';

        let groupSql = '';
        let selectSql = '';
        switch (period) {
            case 'day':
                selectSql = "CONVERT(date, CreatedDate) AS PeriodLabel, COUNT(*) AS OrdersCount, SUM(ISNULL(Total,0)) AS Revenue";
                groupSql = 'GROUP BY CONVERT(date, CreatedDate) ORDER BY PeriodLabel';
                break;
            case 'week':
                selectSql = "CONCAT(YEAR(CreatedDate), '-W', RIGHT('00'+CAST(DATEPART(iso_week, CreatedDate) AS VARCHAR(2)),2)) AS PeriodLabel, COUNT(*) AS OrdersCount, SUM(ISNULL(Total,0)) AS Revenue";
                groupSql = 'GROUP BY YEAR(CreatedDate), DATEPART(iso_week, CreatedDate) ORDER BY YEAR(CreatedDate), DATEPART(iso_week, CreatedDate)';
                break;
            case 'quarter':
                selectSql = "CONCAT(YEAR(CreatedDate), '-Q', DATEPART(quarter, CreatedDate)) AS PeriodLabel, COUNT(*) AS OrdersCount, SUM(ISNULL(Total,0)) AS Revenue";
                groupSql = 'GROUP BY YEAR(CreatedDate), DATEPART(quarter, CreatedDate) ORDER BY YEAR(CreatedDate), DATEPART(quarter, CreatedDate)';
                break;
            case 'year':
                selectSql = "CAST(YEAR(CreatedDate) AS VARCHAR(10)) AS PeriodLabel, COUNT(*) AS OrdersCount, SUM(ISNULL(Total,0)) AS Revenue";
                groupSql = 'GROUP BY YEAR(CreatedDate) ORDER BY YEAR(CreatedDate)';
                break;
            case 'month':
            default:
                selectSql = "CONCAT(YEAR(CreatedDate), '-', RIGHT('00'+CAST(MONTH(CreatedDate) AS VARCHAR(2)),2)) AS PeriodLabel, COUNT(*) AS OrdersCount, SUM(ISNULL(Total,0)) AS Revenue";
                groupSql = 'GROUP BY YEAR(CreatedDate), MONTH(CreatedDate) ORDER BY YEAR(CreatedDate), MONTH(CreatedDate)';
                break;
        }

        const finalSql = `SELECT ${selectSql} FROM CakeOrder ${whereSql} ${groupSql}`;
        const result = await reqDb.query(finalSql);
        const rows = (result.recordset || []).map(r => ({
            period: r.PeriodLabel,
            orders: Number(r.OrdersCount || 0),
            revenue: Number(r.Revenue || 0)
        }));

        if (mode === 'excel') {
            const ExcelJS = require('exceljs');
            const workbook = new ExcelJS.Workbook();
            workbook.creator = 'ShopSweet';
            const sheet = workbook.addWorksheet('Báo Cáo Doanh Thu');

            sheet.columns = [
                { header: 'Kỳ báo cáo', key: 'period', width: 25 },
                { header: 'Số lượng đơn hàng', key: 'orders', width: 20 },
                { header: 'Doanh thu (VNĐ)', key: 'revenue', width: 25 }
            ];

            // Giả lập style cho header
            sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            sheet.getRow(1).fill = { type: 'pattern', pattern:'solid', fgColor:{ argb:'FFe91e63' } }; // pink-500
            
            rows.forEach(r => sheet.addRow(r));
            
            // Format cột doanh thu
            sheet.getColumn(3).numFmt = '#,##0₫';

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="sales-report-${period}-${Date.now()}.xlsx"`);
            
            await workbook.xlsx.write(res);
            return res.end();
        }

        // Nếu không phải export excel thì trả về JSON để làm preview
        res.json(rows);
    } catch (err) {
        console.error('Sales report generation failed:', err);
        res.status(500).json({ error: err && err.message ? err.message : 'Server Error' });
    }
});

module.exports = router;

