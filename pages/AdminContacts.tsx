/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminContacts.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminContacts, deleteContact } from '../services/api';

interface ContactMessage {
  Id: number;
  FullName?: string | null;
  Email: string;
  Message: string;
  CreatedDate?: string;
}

// Mô tả: Trang quản trị liên hệ — xem và xóa tin nhắn khách hàng
const AdminContacts: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminContacts();
      setMessages(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa tin nhắn này?')) return;
    try {
      const res = await deleteContact(id);
      if (res && res.deleted && res.deleted > 0) {
        setMessages(prev => prev.filter(m => m.Id !== id));
      }
    } catch (err) {
      alert('Lỗi khi xóa tin nhắn');
    }
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar active="contacts" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Liên hệ</h1>
            <p className="text-slate-500">Xem và xử lý các tin nhắn khách hàng gửi từ trang Liên hệ.</p>
          </div>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
          <table className="w-full text-left align-top">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Nội dung</th>
                <th className="px-6 py-4">Thời gian</th>
                <th className="px-6 py-4 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    Đang tải...
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    Chưa có tin nhắn nào
                  </td>
                </tr>
              ) : (
                messages.map(msg => (
                  <tr key={msg.Id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 text-sm">
                      <div className="font-bold">{msg.FullName || '(Không tên)'}</div>
                      <div className="text-xs text-slate-500">{msg.Email}</div>
                    </td>
                    <td className="px-6 py-4 text-sm max-w-xl">
                      <p className="whitespace-pre-wrap text-slate-600 line-clamp-3">{msg.Message}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {msg.CreatedDate ? new Date(msg.CreatedDate).toLocaleString('vi-VN') : ''}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(msg.Id)}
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

export default AdminContacts;
