/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminShippings.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminShippings, updateShipping } from '../services/api';

interface ShippingRow {
  Id: number;
  OrderId: number;
  Address?: string | null;
  Phone?: string | null;
  ShippingStatus?: string | null;
  CustomerName?: string | null;
  OrderPhone?: string | null;
  OrderAddress?: string | null;
  OrderStatus?: string | null;
}

const STATUSES = ['Chuẩn bị', 'Đang giao', 'Đã giao', 'Hoàn trả'];

// Mô tả: Trang quản lý vận chuyển — cập nhật trạng thái giao hàng cho đơn
const AdminShippings: React.FC = () => {
  const [rows, setRows] = useState<ShippingRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminShippings();
      setRows(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const handleStatusChange = async (row: ShippingRow, status: string) => {
    const res = await updateShipping(row.Id, { shippingStatus: status });
    if (res && (res.updated === undefined || res.updated >= 0)) {
      setRows(prev => prev.map(r => (r.Id === row.Id ? { ...r, ShippingStatus: status } : r)));
    } else {
      alert('Cập nhật trạng thái giao hàng thất bại');
    }
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar active="shipping" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Vận chuyển</h1>
            <p className="text-slate-500">Theo dõi tình trạng giao hàng cho từng đơn.</p>
          </div>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Đơn hàng</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Địa chỉ giao</th>
                <th className="px-6 py-4">SĐT</th>
                <th className="px-6 py-4">Trạng thái giao</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    Đang tải...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    Chưa có dữ liệu vận chuyển
                  </td>
                </tr>
              ) : (
                rows.map(r => (
                  <tr key={r.Id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold">#{r.OrderId}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-bold">{r.CustomerName || 'Khách lẻ'}</div>
                      <div className="text-xs text-slate-500">Trạng thái đơn: {r.OrderStatus}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs">
                      {r.Address || r.OrderAddress}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.Phone || r.OrderPhone}</td>
                    <td className="px-6 py-4 text-sm">
                      <select
                        value={r.ShippingStatus || ''}
                        onChange={e => handleStatusChange(r, e.target.value)}
                        className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-primary/5 text-primary"
                      >
                        <option value="">Chưa thiết lập</option>
                        {STATUSES.map(s => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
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

export default AdminShippings;
