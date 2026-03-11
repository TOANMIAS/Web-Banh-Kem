const fs = require('fs');
const path = require('path');
const { connectToDatabase } = require('../backend/db');

async function runMigration() {
    let pool;
    try {
        pool = await connectToDatabase();
        console.log('Đã kết nối cơ sở dữ liệu. Bắt đầu chạy file migration...');

        const sqlFilePath = path.join(__dirname, '../db/migrations/20260306_add_foreign_keys.sql');
        const sqlQuery = fs.readFileSync(sqlFilePath, 'utf8');

        // Note: mssql module allows executing raw queries using pool.request().query()
        // but does not tolerate `GO` batch separators. It's fine here because we didn't use `GO`.
        await pool.request().query(sqlQuery);

        console.log('Đã tạo liên kết Foreign Key thành công! Các bảng đã được kết nối logic với nhau.');
    } catch (error) {
        console.error('Lỗi khi chạy migration:', error);
    } finally {
        if (pool) {
            pool.close();
        }
    }
}

runMigration();