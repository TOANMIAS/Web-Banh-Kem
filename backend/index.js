/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/index.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

// ======================================================================
// Backend - Entry point
// Mô tả: File này khởi tạo Express server, mount các router đã tách
// và chứa 1 số helper chức năng như gửi email, upload file, kiểm tra
// các cột/tables khi khởi động. Các route cụ thể được tách vào
// `backend/routes/*` để giữ file này gọn và chỉ giữ phần cấu hình chung.
// ======================================================================
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const { connectToDatabase, sql } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
app.use('/api', productRoutes);
app.use('/api', categoryRoutes);
const cartRoutes = require('./routes/cartRoutes');
app.use('/api', cartRoutes);
const ordersRoutes = require('./routes/ordersRoutes');
app.use('/api', ordersRoutes);
const bannersRoutes = require('./routes/bannersRoutes');
app.use('/api', bannersRoutes);
const promotionsRoutes = require('./routes/promotionsRoutes');
app.use('/api', promotionsRoutes);
const newsRoutes = require('./routes/newsRoutes');
app.use('/api', newsRoutes);
const contactsRoutes = require('./routes/contactsRoutes');
app.use('/api', contactsRoutes);
const ingredientsRoutes = require('./routes/ingredientsRoutes');
app.use('/api', ingredientsRoutes);


const createEmailTransporter = () => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;
    if (!user || !pass) {
        console.warn('Email notifications disabled: EMAIL_USER or EMAIL_PASS is missing.');
        return null;
    }
    const config = { auth: { user, pass } };
    if (process.env.EMAIL_SERVICE) {
        config.service = process.env.EMAIL_SERVICE;
    } else if (process.env.EMAIL_HOST) {
        config.host = process.env.EMAIL_HOST;
        config.port = Number(process.env.EMAIL_PORT) || 587;
        config.secure = String(process.env.EMAIL_SECURE || 'false').toLowerCase() === 'true';
    } else {
        console.warn('Email notifications disabled: EMAIL_SERVICE or EMAIL_HOST must be provided.');
        return null;
    }
    return nodemailer.createTransport(config);
};

const emailTransporter = createEmailTransporter();

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));

const formatCurrency = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')}₫`;

const sendOrderNotificationEmail = async ({ to, orderId, customerName, items, total, phone, address }) => {
    if (!emailTransporter || !to) return;
    const safeItems = Array.isArray(items) ? items : [];
    const htmlLines = safeItems.map(item => {
        const label = item.productName || (item.product && item.product.name) || `Sản phẩm #${item.productId || ''}`;
        const qty = Number(item.quantity ?? item.qty ?? 0);
        const price = Number(item.price || (item.product && item.product.price) || 0);
        return `<li><strong>${label}</strong>: ${qty} × ${Number(price).toLocaleString('vi-VN')}₫</li>`;
    }).join('');
    const textLines = safeItems.map(item => {
        const label = item.productName || (item.product && item.product.name) || `Sản phẩm #${item.productId || ''}`;
        const qty = Number(item.quantity ?? item.qty ?? 0);
        const price = Number(item.price || (item.product && item.product.price) || 0);
        return `${label}: ${qty} × ${Number(price).toLocaleString('vi-VN')}₫`;
    }).join('\n');
    const html = `
        <p>Chào ${customerName || 'khách hàng'},</p>
        <p>Cảm ơn bạn đã đặt hàng tại Sweet Cake Shop. Đơn hàng của bạn <strong>#${orderId}</strong> đang được xử lý.</p>
        <ul>${htmlLines || '<li>Không có sản phẩm</li>'}</ul>
        <p><strong>Tổng cộng:</strong> ${formatCurrency(total)}</p>
        <p><strong>Địa chỉ:</strong> ${address || 'Đang cập nhật'}</p>
        <p><strong>Số điện thoại:</strong> ${phone || 'Đang cập nhật'}</p>
        <p>Chúng tôi sẽ liên hệ lại bạn trong thời gian sớm nhất.</p>
    `;
    const text = `Chào ${customerName || 'khách hàng'},\nCảm ơn bạn đã đặt hàng tại Sweet Cake Shop. Đơn hàng #${orderId} đang được xử lý.\n${textLines ? textLines + '\n' : ''}Tổng cộng: ${formatCurrency(total)}\nĐịa chỉ: ${address || 'Đang cập nhật'}\nSố điện thoại: ${phone || 'Đang cập nhật'}\nChúng tôi sẽ liên hệ lại bạn trong thời gian sớm nhất.`;
    try {
        await emailTransporter.sendMail({
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to,
            subject: `Xác nhận đơn hàng #${orderId} tại Sweet Cake Shop`,
            html,
            text
        });
        console.log('Order notification email sent to', to);
    } catch (err) {
        console.error('Failed to send order confirmation email:', err);
    }
};

const sendOrderStatusUpdateEmail = async ({ to, orderId, customerName, orderStatus, paymentStatus }) => {
    if (!emailTransporter || !to) return;
    const safeOrderStatus = orderStatus || 'Đang xử lý';
    const safePaymentStatus = paymentStatus || 'Chờ cập nhật';

    const html = `
        <p>Chào ${customerName || 'khách hàng'},</p>
        <p>Đơn hàng <strong>#${orderId}</strong> của bạn vừa được cập nhật.</p>
        <p><strong>Trạng thái đơn hàng:</strong> ${safeOrderStatus}</p>
        <p><strong>Trạng thái thanh toán:</strong> ${safePaymentStatus}</p>
        <p>Cảm ơn bạn đã mua sắm tại Sweet Cake Shop.</p>
    `;

    const text = `Chào ${customerName || 'khách hàng'},\nĐơn hàng #${orderId} của bạn vừa được cập nhật.\nTrạng thái đơn hàng: ${safeOrderStatus}\nTrạng thái thanh toán: ${safePaymentStatus}\nCảm ơn bạn đã mua sắm tại Sweet Cake Shop.`;

    try {
        await emailTransporter.sendMail({
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to,
            subject: `Cập nhật đơn hàng #${orderId} - Sweet Cake Shop`,
            html,
            text
        });
        console.log('Order status update email sent to', to);
    } catch (err) {
        console.error('Failed to send order status update email:', err);
    }
};

const normalizeOrderStatus = (status) => {
    const raw = String(status || '').trim();
    if (!raw) return 'Đang chờ';
    const lower = raw.toLowerCase();
    if (lower === 'đang chờ') return 'Đang chờ';
    if (lower === 'đang làm') return 'Đang làm';
    if (lower === 'giao hàng') return 'Giao hàng';
    if (lower === 'hoàn thành' || lower === 'đã hoàn thành') return 'Đã hoàn thành';
    if (lower === 'đã hủy') return 'Đã hủy';
    return raw;
};

const isOrderCompletedStatus = (status) => {
    const normalized = normalizeOrderStatus(status);
    return normalized === 'Đã hoàn thành';
};

const mapShippingStatusToOrderStatus = (shippingStatus) => {
    const raw = String(shippingStatus || '').trim().toLowerCase();
    if (raw === 'chuẩn bị') return 'Đang làm';
    if (raw === 'đang giao' || raw === 'đã giao') return 'Giao hàng';
    if (raw === 'hoàn trả') return 'Đã hủy';
    return null;
};

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
        cb(null, safeName);
    }
});
const upload = multer({ storage });

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

/**
 * Upload endpoint (public)
 * - URL: POST /api/uploads
 * - Input: multipart/form-data với field `file`
 * - Output: JSON { url: string, filename: string }
 * - Hành vi: lưu file vào thư mục `backend/uploads`, trả về URL truy cập công khai `/uploads/<filename>`
 * - Bảo mật: public (không yêu cầu xác thực). Nếu cần, thêm middleware xác thực/kiểm tra loại file/giới hạn kích thước.
 * - Ghi chú: tên file được sanitize và tiền tố timestamp để tránh trùng tên; client nên gửi field name là `file`.
 */
app.post('/api/uploads', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        // If uploaded file is a video, try to generate a thumbnail using ffmpeg
        try {
            const mimetype = String(req.file.mimetype || '').toLowerCase();
            if (mimetype.startsWith('video/')) {
                let ffmpeg;
                try {
                    ffmpeg = require('fluent-ffmpeg');
                } catch (e) {
                    console.warn('fluent-ffmpeg not installed; skipping thumbnail generation.');
                    return res.json({ url, filename: req.file.filename });
                }

                const inputPath = path.join(uploadsDir, req.file.filename);
                const thumbName = `${req.file.filename}-thumb.jpg`;
                const thumbPath = path.join(uploadsDir, thumbName);

                await new Promise((resolve, reject) => {
                    try {
                        ffmpeg(inputPath)
                            .screenshots({
                                timestamps: ['1'],
                                filename: thumbName,
                                folder: uploadsDir,
                                size: '640x?'
                            })
                            .on('end', () => resolve())
                            .on('error', (err) => reject(err));
                    } catch (err) {
                        reject(err);
                    }
                });

                const thumbUrl = `${req.protocol}://${req.get('host')}/uploads/${thumbName}`;
                return res.json({ url, filename: req.file.filename, thumbnailUrl: thumbUrl });
            }
        } catch (thumbErr) {
            console.warn('Thumbnail generation failed:', thumbErr && thumbErr.message ? thumbErr.message : thumbErr);
            // fallthrough to return basic response
        }

        return res.json({ url, filename: req.file.filename });
    } catch (err) {
        console.error('Upload failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// In-memory fallback for users when DB is not configured (useful for local testing)
const inMemoryUsers = [];
const useDb = Boolean(process.env.DB_SERVER);

// Ensure /api/orders exists when DB not configured (fallback)


// On startup: ensure ShortDescription column exists (safe to run repeatedly)
(async () => {
    try {
        const pool = await connectToDatabase();
        const check = await pool.request().query(`
            SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeProduct' AND COLUMN_NAME = 'ShortDescription'
        `);
        if (!check.recordset || check.recordset.length === 0) {
            console.log('ShortDescription column missing; adding it automatically.');
            await pool.request().query(`ALTER TABLE dbo.CakeProduct ADD ShortDescription NVARCHAR(MAX) NULL`);
            console.log('ShortDescription column added.');
        }
    } catch (err) {
        console.warn('Could not ensure ShortDescription column exists on startup:', err && err.message ? err.message : err);
    }
})();

// On startup: ensure CakeProduct.IsBestSeller column exists (safe to run repeatedly)
(async () => {
    try {
        const pool = await connectToDatabase();
        const check = await pool.request().query(`
            SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeProduct' AND COLUMN_NAME = 'IsBestSeller'
        `);
        if (!check.recordset || check.recordset.length === 0) {
            console.log('CakeProduct.IsBestSeller column missing; adding it automatically.');
            await pool.request().query(`ALTER TABLE dbo.CakeProduct ADD IsBestSeller BIT NULL`);
            await pool.request().query(`UPDATE dbo.CakeProduct SET IsBestSeller = 0 WHERE IsBestSeller IS NULL`);
            console.log('CakeProduct.IsBestSeller column added.');
        }
    } catch (err) {
        console.warn('Could not ensure CakeProduct.IsBestSeller column exists on startup:', err && err.message ? err.message : err);
    }
})();

// On startup: ensure CakeBanner.Link column exists (safe to run repeatedly)
(async () => {
    try {
        const pool = await connectToDatabase();
        const check = await pool.request().query(`
            SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeBanner' AND COLUMN_NAME = 'Link'
        `);
        if (!check.recordset || check.recordset.length === 0) {
            console.log('CakeBanner.Link column missing; adding it automatically.');
            await pool.request().query(`ALTER TABLE dbo.CakeBanner ADD Link NVARCHAR(500) NULL`);
            console.log('CakeBanner.Link column added.');
        }
    } catch (err) {
        console.warn('Could not ensure CakeBanner.Link column exists on startup:', err && err.message ? err.message : err);
    }
})();

// On startup: ensure CakeNews table exists (safe to run repeatedly)
(async () => {
    try {
        const pool = await connectToDatabase();
        const check = await pool.request().query(`
            SELECT 1 FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeNews'
        `);
        if (!check.recordset || check.recordset.length === 0) {
            console.log('CakeNews table missing; creating it automatically.');
            await pool.request().query(`
                CREATE TABLE dbo.CakeNews (
                    Id INT IDENTITY(1,1) PRIMARY KEY,
                    Title NVARCHAR(255) NOT NULL,
                    Summary NVARCHAR(1000) NULL,
                    Content NVARCHAR(MAX) NULL,
                    Type NVARCHAR(20) NOT NULL CONSTRAINT DF_CakeNews_Type DEFAULT ('article'),
                    MediaUrl NVARCHAR(1000) NULL,
                    ThumbnailUrl NVARCHAR(1000) NULL,
                    SourceUrl NVARCHAR(1000) NULL,
                    IsActive BIT NOT NULL CONSTRAINT DF_CakeNews_IsActive DEFAULT (1),
                    CreatedDate DATETIME NOT NULL CONSTRAINT DF_CakeNews_CreatedDate DEFAULT (GETDATE()),
                    UpdatedDate DATETIME NULL
                )
            `);
            console.log('CakeNews table created.');
        }
    } catch (err) {
        console.warn('Could not ensure CakeNews table exists on startup:', err && err.message ? err.message : err);
    }
})();

// API: Get all products (join variant + image to get price & image)


// API: Get categories


// Admin: full category management







// API: Get banners (for storefront)


// Public: contact form -> save to CakeContact


// Admin: manage contact messages




// Public: news list (article/video)


// Admin: news CRUD








// Admin: manage reviews
app.get('/api/admin/reviews', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT r.Id, r.ProductId, p.CakeName, r.UserId, u.Username,
                   r.Rating, r.Comment, r.CreatedDate
            FROM CakeReview r
            LEFT JOIN CakeProduct p ON r.ProductId = p.Id
            LEFT JOIN CakeUser u ON r.UserId = u.Id
            ORDER BY r.CreatedDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch admin reviews failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.delete('/api/admin/reviews/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        // Find productId for stats before deleting
        const prodRes = await pool.request().input('id', sql.Int, id).query('SELECT ProductId FROM CakeReview WHERE Id = @id');
        const productId = prodRes.recordset && prodRes.recordset[0] ? prodRes.recordset[0].ProductId : null;

        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM CakeReview WHERE Id = @id');

        const deleted = result.rowsAffected.reduce((a, b) => a + b, 0);

        if (productId) {
            try {
                const statsRes = await pool.request().input('productId', sql.Int, productId)
                    .query('SELECT COUNT(*) AS ReviewsCount, AVG(CAST(Rating AS FLOAT)) AS AvgRating FROM CakeReview WHERE ProductId = @productId');
                const stats = statsRes.recordset && statsRes.recordset[0] ? statsRes.recordset[0] : { ReviewsCount: 0, AvgRating: null };
                const reviewsCount = Number(stats.ReviewsCount || 0);
                const rating = (stats.AvgRating != null) ? Number(Number(stats.AvgRating).toFixed(1)) : 0;
                return res.json({ deleted, reviewsCount, rating });
            } catch (sErr) {
                console.error('Fetch review stats failed after delete:', sErr);
                return res.json({ deleted });
            }
        }

        res.json({ deleted });
    } catch (err) {
        console.error('Delete review failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Admin: update a review (rating/comment) and return updated stats for the product
app.put('/api/admin/reviews/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { rating, comment } = req.body;
        if (rating == null && comment == null) return res.status(400).json({ error: 'rating or comment is required' });
        if (rating != null && typeof rating !== 'number') return res.status(400).json({ error: 'rating must be a number' });

        const pool = await connectToDatabase();
        // get product id
        const prodRes = await pool.request().input('id', sql.Int, id).query('SELECT ProductId FROM CakeReview WHERE Id = @id');
        if (!prodRes.recordset || prodRes.recordset.length === 0) return res.status(404).json({ error: 'Review not found' });
        const productId = prodRes.recordset[0].ProductId;

        const updReq = pool.request().input('id', sql.Int, id);
        if (rating != null) updReq.input('rating', sql.Int, rating);
        if (comment != null) updReq.input('comment', sql.NVarChar(sql.MAX), comment);

        await updReq.query(`
            UPDATE CakeReview
            SET Rating = ISNULL(@rating, Rating),
                Comment = ISNULL(@comment, Comment)
            WHERE Id = @id
        `);

        try {
            const statsRes = await pool.request().input('productId', sql.Int, productId)
                .query('SELECT COUNT(*) AS ReviewsCount, AVG(CAST(Rating AS FLOAT)) AS AvgRating FROM CakeReview WHERE ProductId = @productId');
            const stats = statsRes.recordset && statsRes.recordset[0] ? statsRes.recordset[0] : { ReviewsCount: 0, AvgRating: null };
            const reviewsCount = Number(stats.ReviewsCount || 0);
            const avgRating = (stats.AvgRating != null) ? Number(Number(stats.AvgRating).toFixed(1)) : 0;
            return res.json({ updated: 1, reviewsCount, rating: avgRating });
        } catch (sErr) {
            console.error('Fetch review stats failed after update:', sErr);
            return res.json({ updated: 1 });
        }
    } catch (err) {
        console.error('Update review failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Admin: manage ingredients










// Product-ingredient mapping




// Admin: manage shippings
app.get('/api/admin/shippings', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const hasShippingTableRes = await pool.request().query(`
            SELECT 1
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
        `);
        const hasShippingTable = !!(hasShippingTableRes.recordset && hasShippingTableRes.recordset.length > 0);

        const query = hasShippingTable
            ? `
                SELECT
                    o.Id AS Id,
                    o.Id AS OrderId,
                    COALESCE(s.Address, o.Address) AS Address,
                    COALESCE(s.Phone, o.Phone) AS Phone,
                    COALESCE(
                        s.ShippingStatus,
                        CASE
                            WHEN o.Status = N'Giao hàng' THEN N'Đang giao'
                            WHEN o.Status IN (N'Đã hoàn thành', N'Hoàn thành') THEN N'Đã giao'
                            WHEN o.Status = N'Đã hủy' THEN N'Hoàn trả'
                            WHEN o.Status = N'Đang làm' THEN N'Chuẩn bị'
                            ELSE N''
                        END
                    ) AS ShippingStatus,
                    o.CustomerName,
                    o.Phone AS OrderPhone,
                    o.Address AS OrderAddress,
                    o.Status AS OrderStatus
                FROM CakeOrder o
                LEFT JOIN CakeShipping s ON s.OrderId = o.Id
                ORDER BY o.Id DESC
            `
            : `
                SELECT
                    o.Id AS Id,
                    o.Id AS OrderId,
                    o.Address AS Address,
                    o.Phone AS Phone,
                    CASE
                        WHEN o.Status = N'Giao hàng' THEN N'Đang giao'
                        WHEN o.Status IN (N'Đã hoàn thành', N'Hoàn thành') THEN N'Đã giao'
                        WHEN o.Status = N'Đã hủy' THEN N'Hoàn trả'
                        WHEN o.Status = N'Đang làm' THEN N'Chuẩn bị'
                        ELSE N''
                    END AS ShippingStatus,
                    o.CustomerName,
                    o.Phone AS OrderPhone,
                    o.Address AS OrderAddress,
                    o.Status AS OrderStatus
                FROM CakeOrder o
                ORDER BY o.Id DESC
            `;

        const result = await pool.request().query(query);
        res.json((result.recordset || []).map(row => ({
            ...row,
            OrderStatus: normalizeOrderStatus(row.OrderStatus),
        })));
    } catch (err) {
        console.error('Fetch shippings failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.put('/api/admin/shippings/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { shippingStatus } = req.body;
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const orderRes = await new sql.Request(trx)
                .input('orderId', sql.Int, id)
                .query(`
                    SELECT TOP 1 o.Id, o.Status, o.CustomerName, u.Email AS CustomerEmail
                    FROM CakeOrder o
                    LEFT JOIN CakeUser u ON u.Id = o.UserId
                    WHERE o.Id = @orderId
                `);

            if (!orderRes.recordset || orderRes.recordset.length === 0) {
                await trx.rollback();
                return res.status(404).json({ error: 'Không tìm thấy đơn hàng để cập nhật vận chuyển.' });
            }

            const orderInfo = orderRes.recordset[0];

            const hasShippingTableRes = await new sql.Request(trx).query(`
                SELECT 1
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakeShipping'
            `);
            const hasShippingTable = !!(hasShippingTableRes.recordset && hasShippingTableRes.recordset.length > 0);

            if (hasShippingTable) {
                const updateShippingRes = await new sql.Request(trx)
                    .input('orderId', sql.Int, id)
                    .input('shippingStatus', sql.NVarChar, shippingStatus || null)
                    .query('UPDATE CakeShipping SET ShippingStatus = @shippingStatus WHERE OrderId = @orderId');
                const shippingUpdated = updateShippingRes.rowsAffected.reduce((a, b) => a + b, 0);
                if (shippingUpdated === 0) {
                    await new sql.Request(trx)
                        .input('orderId', sql.Int, id)
                        .input('address', sql.NVarChar, null)
                        .input('phone', sql.NVarChar, null)
                        .input('shippingStatus', sql.NVarChar, shippingStatus || null)
                        .query(`
                            INSERT INTO CakeShipping (OrderId, Address, Phone, ShippingStatus)
                            VALUES (@orderId, @address, @phone, @shippingStatus)
                        `);
                }
            }

            const mappedOrderStatus = mapShippingStatusToOrderStatus(shippingStatus);
            if (mappedOrderStatus) {
                await new sql.Request(trx)
                    .input('orderId', sql.Int, id)
                    .input('status', sql.NVarChar, mappedOrderStatus)
                    .query('UPDATE CakeOrder SET Status = @status WHERE Id = @orderId');
            }

            await trx.commit();

            if (orderInfo.CustomerEmail && mappedOrderStatus && normalizeOrderStatus(orderInfo.Status) !== mappedOrderStatus) {
                sendOrderStatusUpdateEmail({
                    to: orderInfo.CustomerEmail,
                    orderId: id,
                    customerName: orderInfo.CustomerName,
                    orderStatus: mappedOrderStatus,
                    paymentStatus: null,
                }).catch(err => console.error('Send shipping status email failed:', err));
            }

            res.json({ updated: 1 });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update shipping failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Admin: manage payments
app.get('/api/admin/payments', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query(`
            SELECT p.Id, p.OrderId, p.PaymentMethod, p.PaymentDate, p.Status,
                   o.CustomerName, o.Total, o.Status AS OrderStatus
            FROM CakePayment p
            LEFT JOIN CakeOrder o ON p.OrderId = o.Id
            ORDER BY p.PaymentDate DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch payments failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.put('/api/admin/payments/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { status } = req.body;
        if (!status) return res.status(400).json({ error: 'status is required' });
        const pool = await connectToDatabase();
        const trx = new sql.Transaction(pool);
        await trx.begin();
        try {
            const paymentRes = await new sql.Request(trx)
                .input('id', sql.Int, id)
                .query(`
                    SELECT TOP 1 p.Id, p.OrderId, p.Status,
                           o.Status AS OrderStatus,
                           o.CustomerName,
                           u.Email AS CustomerEmail
                    FROM CakePayment p
                    LEFT JOIN CakeOrder o ON o.Id = p.OrderId
                    LEFT JOIN CakeUser u ON u.Id = o.UserId
                    WHERE p.Id = @id
                `);

            if (!paymentRes.recordset || paymentRes.recordset.length === 0) {
                await trx.rollback();
                return res.status(404).json({ error: 'Không tìm thấy thanh toán' });
            }

            const row = paymentRes.recordset[0];
            const prevStatus = row.Status;
            if (status === 'Đã thanh toán' && !isOrderCompletedStatus(row.OrderStatus)) {
                await trx.rollback();
                return res.status(400).json({ error: 'Chỉ có thể cập nhật Đã thanh toán khi đơn hàng đã hoàn thành.' });
            }

            const reqUpdate = new sql.Request(trx)
                .input('id', sql.Int, id)
                .input('status', sql.NVarChar, status);

            let updateSql = 'UPDATE CakePayment SET Status = @status WHERE Id = @id';
            if (status === 'Đã thanh toán') {
                const colsRes = await new sql.Request(trx).query(`
                    SELECT COLUMN_NAME
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = 'CakePayment'
                `);
                const cols = new Set((colsRes.recordset || []).map(c => String(c.COLUMN_NAME || '').toLowerCase()));
                if (cols.has('paymentdate')) {
                    updateSql = 'UPDATE CakePayment SET Status = @status, PaymentDate = GETDATE() WHERE Id = @id';
                }
            }

            const result = await reqUpdate.query(updateSql);
            await trx.commit();

            if (row.CustomerEmail && prevStatus !== status) {
                sendOrderStatusUpdateEmail({
                    to: row.CustomerEmail,
                    orderId: row.OrderId,
                    customerName: row.CustomerName,
                    orderStatus: row.OrderStatus,
                    paymentStatus: status,
                }).catch(err => console.error('Send payment status email failed:', err));
            }

            res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
        } catch (innerErr) {
            await trx.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update payment failed:', err);
        res.status(500).json({ error: err && err.message ? err.message : 'Server Error' });
    }
});

// Promotions






app.post('/api/newsletter/subscribe', async (req, res) => {
    try {
        const email = req.body && req.body.email ? String(req.body.email).trim().toLowerCase() : '';
        if (!email) return res.status(400).json({ success: false, error: 'Email là bắt buộc' });

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!emailOk) return res.status(400).json({ success: false, error: 'Email không hợp lệ' });

        const pool = await connectToDatabase();

        let subscriberId = null;
        const existingSub = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT TOP 1 Id FROM CakeNewsletterSubscriber WHERE Email = @email');

        if (existingSub.recordset && existingSub.recordset.length > 0) {
            subscriberId = Number(existingSub.recordset[0].Id);
        } else {
            const createdSub = await pool.request()
                .input('email', sql.NVarChar, email)
                .query('INSERT INTO CakeNewsletterSubscriber (Email, CreatedDate) OUTPUT INSERTED.Id VALUES (@email, GETDATE())');
            subscriberId = createdSub.recordset && createdSub.recordset[0] ? Number(createdSub.recordset[0].Id) : null;
        }

        if (!subscriberId) return res.status(500).json({ success: false, error: 'Không thể tạo đăng ký newsletter' });

        const existedVoucher = await pool.request()
            .input('subscriberId', sql.Int, subscriberId)
            .query(`
                SELECT TOP 1 sv.Id, p.Code, p.Title
                FROM CakeSubscriberVoucher sv
                JOIN CakePromotion p ON p.Id = sv.PromotionId
                WHERE sv.SubscriberId = @subscriberId AND sv.IsUsed = 0
                ORDER BY sv.AssignedDate DESC
            `);

        if (existedVoucher.recordset && existedVoucher.recordset.length > 0) {
            const row = existedVoucher.recordset[0];
            return res.json({ success: true, alreadySubscribed: true, voucherCode: row.Code, voucherTitle: row.Title || null, message: 'Email đã đăng ký, voucher hiện có vẫn còn hiệu lực.' });
        }

        const promoRes = await pool.request().query(`
            SELECT TOP 1 Id, Code, Title
            FROM CakePromotion
            WHERE IsActive = 1
              AND ISNULL(IsWelcomeVoucher, 0) = 1
              AND (StartDate IS NULL OR StartDate <= GETDATE())
              AND (EndDate IS NULL OR EndDate >= GETDATE())
              AND (UsageLimit IS NULL OR UsageLimit > 0)
            ORDER BY Id DESC
        `);

        if (!promoRes.recordset || promoRes.recordset.length === 0) {
            return res.json({ success: true, alreadySubscribed: false, voucherCode: null, message: 'Đăng ký thành công. Hiện chưa có voucher khách mới khả dụng.' });
        }

        const promo = promoRes.recordset[0];
        await pool.request()
            .input('subscriberId', sql.Int, subscriberId)
            .input('promotionId', sql.Int, promo.Id)
            .query('INSERT INTO CakeSubscriberVoucher (SubscriberId, PromotionId, IsUsed, AssignedDate) VALUES (@subscriberId, @promotionId, 0, GETDATE())');

        return res.json({ success: true, alreadySubscribed: false, voucherCode: promo.Code, voucherTitle: promo.Title || null, message: 'Đăng ký thành công! Bạn đã nhận được voucher cho đơn đầu tiên.' });
    } catch (err) {
        console.error('Newsletter subscribe failed:', err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});



// Assign / unassign promotion to product or variant




// Public: validate promotion code against cart


    // Public: mark a promotion as used once when an order is placed
    

// Admin: full banner management








// API: Get users
app.get('/api/users', async (req, res) => {
    if (!useDb) return res.json(inMemoryUsers);
    try {
        const pool = await connectToDatabase();
        const email = req.query.email ? normalizeEmail(req.query.email) : null;

        if (email) {
            const result = await pool.request()
                .input('email', sql.NVarChar, email)
                .query(`SELECT u.Id, u.Username, u.FullName, u.Email, u.RoleId, r.RoleName, u.CreatedDate
                        FROM CakeUser u
                        LEFT JOIN CakeRole r ON u.RoleId = r.Id
                        WHERE u.Email = @email`);
            const users = (result.recordset || []).map(u => ({
                id: u.Id,
                username: u.Username,
                name: u.FullName || u.Username,
                email: u.Email,
                role: u.RoleName || 'User',
                joinDate: u.CreatedDate
            }));
            return res.json(users);
        }

        const result = await pool.request().query(`
            SELECT u.Id, u.Username, u.FullName, u.Email, u.RoleId, r.RoleName, u.CreatedDate
            FROM CakeUser u
            LEFT JOIN CakeRole r ON u.RoleId = r.Id
            ORDER BY u.Id
        `);
        const users = result.recordset.map(u => ({
            id: u.Id,
            username: u.Username,
            name: u.FullName || u.Username,
            email: u.Email,
            role: u.RoleName || 'User',
            joinDate: u.CreatedDate
        }));
        res.json(users);
    } catch (err) {
        console.error('DB error fetching users, falling back to in-memory users:', err && err.message ? err.message : err);
        res.json(inMemoryUsers);
    }
});

app.post('/api/auth/login', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');

    if (!email || !password) {
        return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }
    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Email không hợp lệ' });
    }

    try {
        if (!useDb) {
            const matchedUser = inMemoryUsers.find(user => normalizeEmail(user.email) === email);
            if (!matchedUser) {
                return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
            }
            return res.json(matchedUser);
        }

        const crypto = require('crypto');
        const pool = await connectToDatabase();
        const userRes = await pool.request()
            .input('email', sql.NVarChar, email)
            .query(`SELECT TOP 1 u.Id, u.Username, u.FullName, u.Email, u.RoleId, u.PasswordHash, u.PasswordSalt, u.CreatedDate, r.RoleName
                    FROM CakeUser u
                    LEFT JOIN CakeRole r ON u.RoleId = r.Id
                    WHERE LOWER(u.Email) = @email`);

        const user = userRes.recordset && userRes.recordset[0];
        if (!user || !user.PasswordHash || !user.PasswordSalt) {
            return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
        }

        const computedHash = crypto.pbkdf2Sync(password, user.PasswordSalt, 100000, 64, 'sha512');
        const passwordMatches = crypto.timingSafeEqual(Buffer.from(user.PasswordHash), computedHash);
        if (!passwordMatches) {
            return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
        }

        return res.json({
            id: user.Id,
            username: user.Username,
            name: user.FullName || user.Username,
            email: user.Email,
            role: user.RoleName || 'Customer',
            joinDate: user.CreatedDate
        });
    } catch (err) {
        console.error('Login failed:', err);
        return res.status(500).json({ error: 'Server Error' });
    }
});

app.post('/api/auth/forgot-password', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
        return res.status(400).json({ error: 'Email là bắt buộc' });
    }
    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Email không hợp lệ' });
    }

    try {
        if (!useDb) {
            return res.json({ message: 'Môi trường hiện tại chưa cấu hình CSDL để khôi phục mật khẩu.' });
        }

        const crypto = require('crypto');
        const pool = await connectToDatabase();
        const userRes = await pool.request()
            .input('email', sql.NVarChar, email)
            .query(`SELECT TOP 1 Id, FullName, Username, Email FROM CakeUser WHERE LOWER(Email) = @email`);

        const user = userRes.recordset && userRes.recordset[0];
        if (!user) {
            return res.status(404).json({ error: 'Không tìm thấy tài khoản với email này' });
        }

        const temporaryPassword = crypto.randomBytes(4).toString('hex').toUpperCase();
        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = crypto.pbkdf2Sync(temporaryPassword, salt, 100000, 64, 'sha512');

        await pool.request()
            .input('id', sql.Int, user.Id)
            .input('passwordHash', sql.VarBinary(sql.MAX), passwordHash)
            .input('passwordSalt', sql.NVarChar, salt)
            .query(`UPDATE CakeUser SET PasswordHash = @passwordHash, PasswordSalt = @passwordSalt WHERE Id = @id`);

        const recipientName = user.FullName || user.Username || 'bạn';
        if (emailTransporter) {
            await emailTransporter.sendMail({
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to: user.Email,
                subject: 'Mật khẩu tạm thời - Sweet Cake Shop',
                html: `<p>Chào ${recipientName},</p><p>Bạn vừa yêu cầu cấp lại mật khẩu.</p><p><strong>Mật khẩu tạm thời:</strong> ${temporaryPassword}</p><p>Vui lòng đăng nhập và đổi mật khẩu ngay trong trang thông tin tài khoản.</p>`,
                text: `Chào ${recipientName},\nBạn vừa yêu cầu cấp lại mật khẩu.\nMật khẩu tạm thời: ${temporaryPassword}\nVui lòng đăng nhập và đổi mật khẩu ngay trong trang thông tin tài khoản.`
            });
            return res.json({ message: 'Đã gửi mật khẩu tạm thời về email của bạn.' });
        }

        return res.json({
            message: 'Đã tạo mật khẩu tạm thời. Hệ thống email chưa cấu hình nên hiển thị trực tiếp để bạn đăng nhập.',
            temporaryPassword
        });
    } catch (err) {
        console.error('Forgot password failed:', err);
        return res.status(500).json({ error: 'Không thể xử lý quên mật khẩu lúc này' });
    }
});

// API: Roles (phân quyền)
// Get all roles
app.get('/api/roles', async (req, res) => {
    if (!useDb) return res.json([]);
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, RoleName, Description, CreatedDate FROM CakeRole ORDER BY Id');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch roles failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Create role
app.post('/api/roles', async (req, res) => {
    if (!useDb) return res.status(400).json({ error: 'Database not configured' });
    try {
        const { roleName, description } = req.body;
        if (!roleName) return res.status(400).json({ error: 'roleName is required' });

        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('roleName', sql.NVarChar, roleName)
            .input('description', sql.NVarChar, description || null)
            .query(`INSERT INTO CakeRole (RoleName, Description, CreatedDate)
                    OUTPUT INSERTED.Id, INSERTED.RoleName, INSERTED.Description, INSERTED.CreatedDate
                    VALUES (@roleName, @description, GETDATE())`);

        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create role failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Update role
app.put('/api/roles/:id', async (req, res) => {
    if (!useDb) return res.status(400).json({ error: 'Database not configured' });
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { roleName, description } = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('roleName', sql.NVarChar, roleName)
            .input('description', sql.NVarChar, description)
            .query(`UPDATE CakeRole
                    SET RoleName = ISNULL(@roleName, RoleName),
                        Description = ISNULL(@description, Description)
                    WHERE Id = @id`);

        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update role failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Delete role
app.delete('/api/roles/:id', async (req, res) => {
    if (!useDb) return res.status(400).json({ error: 'Database not configured' });
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM CakeRole WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete role failed:', err);
        // likely foreign key constraint when role is in use
        res.status(400).json({ error: 'Cannot delete role in use' });
    }
});

// Permissions
app.get('/api/permissions', async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().query('SELECT Id, Code, Description FROM CakePermission ORDER BY Code');
        res.json(result.recordset);
    } catch (err) {
        console.error('Fetch permissions failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.post('/api/permissions', async (req, res) => {
    try {
        const { code, description } = req.body;
        if (!code) return res.status(400).json({ error: 'code is required' });
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('code', sql.NVarChar, code)
            .input('description', sql.NVarChar, description || null)
            .query(`INSERT INTO CakePermission (Code, Description)
                    OUTPUT INSERTED.Id, INSERTED.Code, INSERTED.Description
                    VALUES (@code, @description)`);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error('Create permission failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.put('/api/permissions/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { code, description } = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('code', sql.NVarChar, code)
            .input('description', sql.NVarChar, description)
            .query(`UPDATE CakePermission
                    SET Code = ISNULL(@code, Code),
                        Description = ISNULL(@description, Description)
                    WHERE Id = @id`);
        res.json({ updated: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Update permission failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

app.delete('/api/permissions/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM CakePermission WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Delete permission failed:', err);
        res.status(400).json({ error: 'Cannot delete permission in use' });
    }
});

// Role-permission mapping
app.get('/api/roles/:id/permissions', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('roleId', sql.Int, id)
            .query(`SELECT rp.PermissionId
                    FROM CakeRolePermission rp
                    WHERE rp.RoleId = @roleId`);
        res.json(result.recordset.map(r => r.PermissionId));
    } catch (err) {
        console.error('Fetch role permissions failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Replace all permissions for a role
app.post('/api/roles/:id/permissions', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const permissionIds = Array.isArray(req.body.permissionIds) ? req.body.permissionIds : [];
    try {
        const pool = await connectToDatabase();
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        try {
            await new sql.Request(transaction)
                .input('roleId', sql.Int, id)
                .query('DELETE FROM CakeRolePermission WHERE RoleId = @roleId');

            for (const pid of permissionIds) {
                await new sql.Request(transaction)
                    .input('roleId', sql.Int, id)
                    .input('permissionId', sql.Int, pid)
                    .query('INSERT INTO CakeRolePermission (RoleId, PermissionId) VALUES (@roleId, @permissionId)');
            }

            await transaction.commit();
            res.json({ updated: permissionIds.length });
        } catch (innerErr) {
            await transaction.rollback();
            throw innerErr;
        }
    } catch (err) {
        console.error('Update role permissions failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// API: Create user
app.post('/api/users', async (req, res) => {
    try {
        const { username, fullName, role } = req.body;
        const email = normalizeEmail(req.body?.email);
        if (!email) return res.status(400).json({ error: 'Email is required' });
        if (!isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
        if (!useDb) {
            const existedUser = inMemoryUsers.find(user => normalizeEmail(user.email) === email);
            if (existedUser) return res.status(409).json({ error: 'Email đã được đăng ký' });
            const id = inMemoryUsers.length + 1;
            const newUser = { id, username: username || (email.split('@')[0]), name: fullName || username, email, role: role || 'Customer', createdDate: new Date() };
            inMemoryUsers.push(newUser);
            return res.status(201).json(newUser);
        }

        try {
            const pool = await connectToDatabase();

            const existingUser = await pool.request()
                .input('email', sql.NVarChar, email)
                .query('SELECT TOP 1 Id FROM CakeUser WHERE LOWER(Email) = @email');
            if (existingUser.recordset && existingUser.recordset.length) {
                return res.status(409).json({ error: 'Email đã được đăng ký' });
            }

            // Ensure role exists and get role id
            let roleId = null;
            if (role) {
                const roleRes = await pool.request().input('roleName', sql.NVarChar, role).query('SELECT Id FROM CakeRole WHERE RoleName = @roleName');
                if (roleRes.recordset && roleRes.recordset.length) {
                    roleId = roleRes.recordset[0].Id;
                } else {
                    // create role if missing
                    const insertRole = await pool.request().input('roleName', sql.NVarChar, role).query(`INSERT INTO CakeRole (RoleName, CreatedDate) OUTPUT INSERTED.Id VALUES (@roleName, GETDATE())`);
                    if (insertRole.recordset && insertRole.recordset.length) roleId = insertRole.recordset[0].Id;
                }
            } else {
                // fallback to role id 1 if exists
                const r = await pool.request().query('SELECT TOP 1 Id FROM CakeRole');
                if (r.recordset && r.recordset.length) roleId = r.recordset[0].Id;
            }

            // Password handling: expect `password` in request body
            const password = req.body.password || '';
            const crypto = require('crypto');
            // generate salt and hash (PBKDF2)
            const salt = crypto.randomBytes(16);
            const hash = crypto.pbkdf2Sync(password || crypto.randomBytes(8).toString('hex'), salt, 100000, 64, 'sha512');

            const insertReq = pool.request()
                .input('username', sql.NVarChar, username || (email ? email.split('@')[0] : null))
                .input('fullName', sql.NVarChar, fullName || null)
                .input('email', sql.NVarChar, email)
                .input('roleId', sql.Int, roleId)
                .input('passwordHash', sql.VarBinary, hash)
                .input('passwordSalt', sql.VarBinary, salt);

            const insertSql = `INSERT INTO CakeUser (Username, FullName, Email, PasswordHash, PasswordSalt, RoleId, CreatedDate)
                OUTPUT INSERTED.Id, INSERTED.Username, INSERTED.FullName, INSERTED.Email, INSERTED.RoleId, INSERTED.CreatedDate
                VALUES (@username, @fullName, @email, @passwordHash, @passwordSalt, @roleId, GETDATE())`;

            const result = await insertReq.query(insertSql);
            const created = result.recordset && result.recordset[0];

            return res.status(201).json({
                id: created ? created.Id : null,
                username: created ? created.Username : null,
                name: created ? created.FullName : null,
                email: created ? created.Email : email,
                roleId: created ? created.RoleId : roleId,
                createdDate: created ? created.CreatedDate : new Date()
            });
        } catch (dbErr) {
            console.error('DB insert failed, falling back to in-memory store:', dbErr && dbErr.message ? dbErr.message : dbErr);
            // Fallback: create user in-memory for local testing
            const id = inMemoryUsers.length + 1;
            const newUser = { id, username: username || (email.split('@')[0]), name: fullName || username, email, role: role || 'Customer', createdDate: new Date() };
            inMemoryUsers.push(newUser);
            return res.status(201).json(newUser);
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// API: Delete user by id
app.delete('/api/users/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeUser WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a,b)=>a+b,0) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// API: Update user by id
app.put('/api/users/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { username, fullName, role } = req.body;
        const email = req.body?.email == null || req.body?.email === '' ? null : normalizeEmail(req.body.email);
        if (email && !isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
        const pool = await connectToDatabase();

        // Resolve role id if role provided
        let roleId = null;
        if (role) {
            const roleRes = await pool.request().input('roleName', sql.NVarChar, role).query('SELECT Id FROM CakeRole WHERE RoleName = @roleName');
            if (roleRes.recordset && roleRes.recordset.length) roleId = roleRes.recordset[0].Id;
        }

        if (email) {
            const existingUser = await pool.request()
                .input('email', sql.NVarChar, email)
                .input('id', sql.Int, id)
                .query('SELECT TOP 1 Id FROM CakeUser WHERE LOWER(Email) = @email AND Id <> @id');
            if (existingUser.recordset && existingUser.recordset.length) {
                return res.status(409).json({ error: 'Email đã được đăng ký' });
            }
        }

        const updReq = pool.request()
            .input('id', sql.Int, id)
            .input('username', sql.NVarChar, username)
            .input('fullName', sql.NVarChar, fullName)
            .input('email', sql.NVarChar, email)
            .input('roleId', sql.Int, roleId);

        const updateSql = `UPDATE CakeUser SET Username = ISNULL(@username, Username), FullName = ISNULL(@fullName, FullName), Email = ISNULL(@email, Email), RoleId = ISNULL(@roleId, RoleId) WHERE Id = @id`;
        const result = await updReq.query(updateSql);
        res.json({ updated: result.rowsAffected.reduce((a,b)=>a+b,0) });
    } catch (err) {
        console.error('Update user failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// API: Change user password by id
app.put('/api/users/:id/password', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

    const oldPassword = String(req.body?.oldPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: 'oldPassword và newPassword là bắt buộc' });
    }
    if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    try {
        if (!useDb) {
            return res.json({ updated: 1 });
        }

        const pool = await connectToDatabase();
        const userRes = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT TOP 1 Id, PasswordHash, PasswordSalt FROM CakeUser WHERE Id = @id');

        if (!userRes.recordset || userRes.recordset.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy tài khoản' });
        }

        const user = userRes.recordset[0];
        const crypto = require('crypto');

        const storedHashBuffer = user.PasswordHash ? Buffer.from(user.PasswordHash) : null;
        const storedSaltBuffer = user.PasswordSalt ? Buffer.from(user.PasswordSalt) : null;
        if (!storedHashBuffer || !storedSaltBuffer) {
            return res.status(400).json({ error: 'Tài khoản chưa có mật khẩu hợp lệ để đổi.' });
        }

        const oldHashBuffer = crypto.pbkdf2Sync(oldPassword, storedSaltBuffer, 100000, 64, 'sha512');
        if (!crypto.timingSafeEqual(oldHashBuffer, storedHashBuffer)) {
            return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
        }

        const newSalt = crypto.randomBytes(16);
        const newHash = crypto.pbkdf2Sync(newPassword, newSalt, 100000, 64, 'sha512');

        const updateRes = await pool.request()
            .input('id', sql.Int, id)
            .input('passwordHash', sql.VarBinary, newHash)
            .input('passwordSalt', sql.VarBinary, newSalt)
            .query('UPDATE CakeUser SET PasswordHash = @passwordHash, PasswordSalt = @passwordSalt WHERE Id = @id');

        return res.json({ updated: updateRes.rowsAffected.reduce((a, b) => a + b, 0) });
    } catch (err) {
        console.error('Change password failed:', err);
        return res.status(500).json({ error: 'Server Error' });
    }
});

// API: Cart endpoints (server-side persisted cart)
// GET /api/cart?userId=123  -> returns cart and items (creates cart if missing)


// POST /api/cart/items -> { cartId, productId, quantity }


// PUT /api/cart/items/:id -> update quantity


// DELETE /api/cart/items/:id


// DELETE /api/cart/:id -> clear cart and items


// API: Delete product by id


// API: Create product


// API: Update product


// API: Get orders


// API: Create order (insert order, optionally insert items, decrement variant stock) - transactional


// Variants: list for a product


// Public: list reviews for a product


// Public: submit a review for a product


// List images for a product


// Create variant for a product


// Update variant
app.put('/api/variants/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const { size, price, stock } = req.body;
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('size', sql.NVarChar, size)
            .input('price', sql.Decimal(18,2), price)
            .input('stock', sql.Int, stock)
            .query(`UPDATE CakeVariant SET Size = ISNULL(@size, Size), Price = ISNULL(@price, Price), Stock = ISNULL(@stock, Stock) WHERE Id = @id`);
        res.json({ updated: result.rowsAffected.reduce((a,b)=>a+b,0) });
    } catch (err) {
        console.error('Update variant failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Delete variant
app.delete('/api/variants/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const pool = await connectToDatabase();
        const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM CakeVariant WHERE Id = @id');
        res.json({ deleted: result.rowsAffected.reduce((a,b)=>a+b,0) });
    } catch (err) {
        console.error('Delete variant failed:', err);
        res.status(500).json({ error: 'Server Error' });
    }
});

// API: Update order status


// API: Customer confirms order received -> complete order + payment


// API: Delete order


// API: Get order statistics


app.listen(PORT, () => {
    console.log(`Backend Sweet Cake Shop running on port ${PORT}`);
});
