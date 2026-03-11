/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminPayments.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminPayments, updatePayment } from '../services/api';

interface PaymentRow {
  Id: number;
  OrderId: number;
  PaymentMethod?: string | null;
  PaymentDate?: string | null;
  Status?: string | null;
  OrderStatus?: string | null;
  CustomerName?: string | null;
  Total?: number | null;
}

const PAYMENT_STATUSES = ['Chờ duyệt', 'Đã thanh toán', 'Hoàn tiền'];

// Mô tả: Trang quản lý thanh toán — xem và cập nhật trạng thái thanh toán của đơn
const AdminPayments: React.FC = () => {
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminPayments();
      setRows(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const handleStatusChange = async (row: PaymentRow, status: string) => {
    if (status === 'Đã thanh toán' && row.OrderStatus !== 'Đã hoàn thành') {
      alert('Đơn hàng chưa giao thành công. Vui lòng cập nhật đơn sang Đã hoàn thành trước.');
      return;
    }

    try {
      const res = await updatePayment(row.Id, { status });
      if (res && (res.updated === undefined || res.updated >= 0)) {
        setRows(prev => prev.map(r => (r.Id === row.Id ? { ...r, Status: status } : r)));
      } else {
        alert('Cập nhật trạng thái thanh toán thất bại');
      }
    } catch (err: any) {
      alert(err?.message || 'Cập nhật trạng thái thanh toán thất bại');
    }
  };

  const statusBadge = (status?: string | null) => {
    if (status === 'Đã hoàn thành') return 'text-emerald-700 bg-emerald-100';
    if (status === 'Đang làm') return 'text-blue-700 bg-blue-100';
    if (status === 'Đã hủy') return 'text-rose-700 bg-rose-100';
    return 'text-amber-700 bg-amber-100';
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-background-dark transition-colors duration-300">
      <AdminSidebar active="payments" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Thanh toán</h1>
            <p className="text-slate-500">Khi giao hàng thành công, đơn sẽ được cập nhật Đã thanh toán.</p>
          </div>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Đơn hàng</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Tổng tiền</th>
                <th className="px-6 py-4">Hình thức</th>
                <th className="px-6 py-4">Trạng thái đơn</th>
                <th className="px-6 py-4">Thời gian</th>
                <th className="px-6 py-4">Trạng thái thanh toán</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    Đang tải...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    Chưa có dữ liệu thanh toán
                  </td>
                </tr>
              ) : (
                rows.map(r => (
                  <tr key={r.Id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold">#{r.OrderId}</td>
                    <td className="px-6 py-4 text-sm">{r.CustomerName || 'Khách lẻ'}</td>
                    <td className="px-6 py-4 text-sm font-bold">{(r.Total || 0).toLocaleString('vi-VN')}₫</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.PaymentMethod}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${statusBadge(r.OrderStatus)}`}>
                        {r.OrderStatus || 'Đang chờ'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {r.PaymentDate ? new Date(r.PaymentDate).toLocaleString('vi-VN') : ''}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <select
                        value={r.Status || ''}
                        onChange={e => handleStatusChange(r, e.target.value)}
                        className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-primary/5 text-primary"
                      >
                        <option value="">Chưa thiết lập</option>
                        {PAYMENT_STATUSES.map(s => (
                          <option key={s} value={s} disabled={s === 'Đã thanh toán' && r.OrderStatus !== 'Đã hoàn thành'}>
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

export default AdminPayments;
