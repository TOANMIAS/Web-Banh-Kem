/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: backend/utils/email.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

const nodemailer = require('nodemailer');
require('dotenv').config();

const getEmailConfigState = () => ({
    hasUser: Boolean(process.env.EMAIL_USER),
    hasPass: Boolean(process.env.EMAIL_PASS),
    hasService: Boolean(process.env.EMAIL_SERVICE),
    hasHost: Boolean(process.env.EMAIL_HOST)
});

const createEmailTransporter = () => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;
    if (!user || !pass) {
        const state = getEmailConfigState();
        console.warn('Email notifications disabled: EMAIL_USER or EMAIL_PASS is missing.', state);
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

const ensureCanSendEmail = (purpose, to) => {
    if (!to) {
        console.warn(`[email:${purpose}] skipped: recipient email is empty.`);
        return false;
    }
    if (!emailTransporter) {
        console.warn(`[email:${purpose}] skipped: transporter is disabled. Check EMAIL_USER/EMAIL_PASS/EMAIL_SERVICE/EMAIL_HOST.`);
        return false;
    }
    return true;
};

const formatCurrency = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')}₫`;

const sendOrderNotificationEmail = async ({ to, orderId, customerName, items, total, phone, address }) => {
    if (!ensureCanSendEmail('order-notification', to)) return;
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
    
    // ... [HTML AND TEXT TEMPLATES] ...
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
    if (!ensureCanSendEmail('order-status', to)) return;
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
        console.log('Status update email sent to', to);
    } catch (err) {
        console.error('Failed to send status email:', err);
    }
};

module.exports = {
    sendOrderNotificationEmail,
    sendOrderStatusUpdateEmail,
    formatCurrency
};