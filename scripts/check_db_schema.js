/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: scripts/check_db_schema.js
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import { connectToDatabase } from '../backend/db.js';

async function run() {
  try {
    const pool = await connectToDatabase();

    // Check columns
    const colRes = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME IN ('CakeProduct','CakeBanner') AND COLUMN_NAME IN ('ShortDescription','Link')");
    const cols = (colRes.recordset || []).map(r => r.COLUMN_NAME);

    console.log('Columns present:', cols);

    // Check sample data: fetch top 3 products and banners
    const prodRes = await pool.request().query('SELECT TOP 3 Id, CakeName, ShortDescription FROM CakeProduct');
    console.log('\nSample products:');
    console.table(prodRes.recordset || []);

    const bannerRes = await pool.request().query('SELECT TOP 3 Id, Title, Link FROM CakeBanner');
    console.log('\nSample banners:');
    console.table(bannerRes.recordset || []);

    process.exit(0);
  } catch (err) {
    console.error('Error checking DB:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

run();
