# Cấu trúc thư mục dự án ShopSweet

Tài liệu này mô tả cấu trúc thư mục chính của dự án và hướng dẫn ngắn gọn cho việc phát triển.

```
ShopSweet/
├─ backend/                # Backend Node.js + Express
│  ├─ index.js             # Entry server
│  ├─ db.js                # Cấu hình kết nối SQL Server
│  ├─ routes/              # Các route đã tách modular
│  ├─ uploads/             # File upload (public)
│  └─ package.json
|
├─ components/             # Các component React (tái sử dụng)
├─ pages/                  # Các trang (React Router)
├─ services/               # API helpers (api.ts)
├─ db/                     # Migration và SQL scripts
│  └─ migrations/
├─ public/                 # Tài nguyên tĩnh (images, favicon...)
├─ scripts/                # Script trợ giúp (SQL, utils)
├─ dist/                   # Build output (tự sinh, ignore)
├─ App.tsx
├─ index.tsx
├─ index.html
├─ index.css
├─ tsconfig.json
├─ package.json
└─ README.md
```

## Hướng dẫn build & chạy nhanh

Frontend (Vite):
```bash
npm run dev      # Chạy dev server (mặc định port 3000)
npm run build    # Build production → tạo dist/
npm run preview  # Preview build
```

Backend (Node.js):
```bash
cd backend
npm install
node index.js    # Hoặc npm run start
```

## Lưu ý về `dist/`
- `dist/` là output của quá trình build. Không cần commit, có thể xóa an toàn.

## Gợi ý tổ chức thêm
- Nếu cần mở rộng DB: tạo thư mục `db/seeds` để quản lý dữ liệu mẫu.
- Giữ `backend/routes` nhỏ, mỗi file route quản lý một resource (products, categories, orders,...)

**Cập nhật lần cuối**: 06-03-2026
