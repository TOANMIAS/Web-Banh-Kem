/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminReviews.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminReviews, deleteReview } from '../services/api';

interface ReviewRow {
  Id: number;
  ProductId?: number | null;
  CakeName?: string | null;
  UserId?: number | null;
  Username?: string | null;
  Rating?: number | null;
  Comment?: string | null;
  CreatedDate?: string | null;
}

// Mô tả: Trang quản lý đánh giá — xem và xóa nhận xét/đánh giá từ khách
const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminReviews();
      setReviews(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa đánh giá này?')) return;
    try {
      const res = await deleteReview(id);
      if (res && res.deleted && res.deleted > 0) {
        setReviews(prev => prev.filter(r => r.Id !== id));
      }
    } catch (err) {
      alert('Lỗi khi xóa đánh giá');
    }
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar active="reviews" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Đánh giá</h1>
            <p className="text-slate-500">Theo dõi và xử lý các đánh giá sản phẩm từ khách hàng.</p>
          </div>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
          <table className="w-full text-left align-top">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Sản phẩm</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Đánh giá</th>
                <th className="px-6 py-4">Nội dung</th>
                <th className="px-6 py-4">Thời gian</th>
                <th className="px-6 py-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    Đang tải...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    Chưa có đánh giá nào
                  </td>
                </tr>
              ) : (
                reviews.map(r => (
                  <tr key={r.Id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold">{r.CakeName || `#${r.ProductId}`}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-bold">{r.Username || '(Ẩn danh)'}</div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                        <span className="material-icons text-sm">star</span>
                        {r.Rating ?? '-'} / 5
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm max-w-xl">
                      <p className="whitespace-pre-wrap text-slate-600 line-clamp-3">{r.Comment}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {r.CreatedDate ? new Date(r.CreatedDate).toLocaleString('vi-VN') : ''}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(r.Id)}
                        className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all"
                      >
                        <span className="material-icons text-sm">delete</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminReviews;
