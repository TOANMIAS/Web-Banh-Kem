<!-- README tiếng Việt: hướng dẫn nhanh cách cài đặt và chạy dự án -->

# ShopSweet — Ứng dụng cửa hàng bánh (Sweet Cake Shop)

Đây là repo cho dự án ShopSweet: frontend React + Vite và backend Node.js/Express kết nối SQL Server.

## Yêu cầu
- Node.js >= 18
- SQL Server (hoặc tương thích) để chạy backend

## Cài đặt nhanh
1. Ở thư mục gốc, cài dependencies frontend:

```bash
npm install
```

2. Thiết lập biến môi trường frontend (tạo `.env.local` hoặc `.env`):

```env
VITE_API_BASE=http://localhost:5001/api
VITE_STORE_EMAIL=your.account@gmail.com
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

3. Chạy frontend:

```bash
npm run dev
```

## Backend
1. Vào thư mục backend và cài dependencies:

```bash
cd backend
npm install
```

2. Tạo `backend/.env` với các biến cần thiết:

```env
DB_SERVER=your_sql_server
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=YourDatabase
PORT=5001
JWT_SECRET=your_jwt_secret
EMAIL_SERVICE=gmail
EMAIL_USER=your.account@gmail.com
EMAIL_PASS=your_google_app_password
EMAIL_FROM="ShopSweet <your.account@gmail.com>"
```

3. Khởi động backend:

```bash
npm run start
# hoặc
node index.js
```

## Một số endpoint chính
- `GET /api/products` — danh sách sản phẩm
- `GET /api/categories` — danh sách danh mục
- `GET /api/banners` — banner
- `POST /api/uploads` — upload file (trả về URL)

## Ghi chú
- Không commit `backend/.env` (đã có trong `.gitignore`).
- Nếu DB chưa cấu hình, backend có fallback in-memory cho mục đích phát triển.

---

Nếu muốn mình mở rộng README với API docs chi tiết, ví dụ request/response, hoặc hướng dẫn deploy, báo mình để mình bổ sung.
