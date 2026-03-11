/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminOrders.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { OrderStatus, Order } from '../types';
import { fetchOrders, updateOrderStatus, deleteOrder, fetchOrderStats } from '../services/api';

// Mô tả: Trang quản lý đơn hàng — theo dõi, lọc, cập nhật trạng thái và báo cáo
const AdminOrders: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, processing: 0, completed: 0 });
  const [reportPeriod, setReportPeriod] = useState<string>('month');
  const [reportStart, setReportStart] = useState<string>('');
  const [reportEnd, setReportEnd] = useState<string>('');
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);

  const API_BASE_URL = (import.meta as any)?.env?.VITE_API_BASE || 'http://localhost:5001/api';

  const handlePreviewReport = async () => {
    setLoadingPreview(true);
    setIsPreviewOpen(true);
    setPreviewData([]);
    try {
      const params = new URLSearchParams();
      params.set('period', reportPeriod);
      if (reportStart) params.set('startDate', reportStart);
      if (reportEnd) params.set('endDate', reportEnd);
      
      const res = await fetch(`${API_BASE_URL}/admin/reports/sales?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPreviewData(data);
      } else {
        alert('Lỗi tải dữ liệu báo cáo');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi tải báo cáo');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleExportExcel = () => {
    const params = new URLSearchParams();
    params.set('period', reportPeriod);
    if (reportStart) params.set('startDate', reportStart);
    if (reportEnd) params.set('endDate', reportEnd);
    params.set('export', 'excel');
    window.open(`${API_BASE_URL}/admin/reports/sales?${params.toString()}`, '_blank');
  };

  const statusLabels = [
    { key: OrderStatus.PENDING, label: 'Đang chờ', color: '#f59e0b' },
    { key: OrderStatus.PROCESSING, label: 'Đang làm', color: '#3b82f6' },
    { key: OrderStatus.SHIPPING, label: 'Giao hàng', color: '#14b8a6' },
    { key: OrderStatus.COMPLETED, label: 'Hoàn thành', color: '#10b981' },
    { key: OrderStatus.CANCELLED, label: 'Đã hủy', color: '#ef4444' },
  ];

  const parseDate = (value: any): Date | null => {
    if (!value) return null;
    const asDate = new Date(value);
    if (!Number.isNaN(asDate.getTime())) return asDate;
    if (typeof value === 'string') {
      const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (match) {
        const day = Number(match[1]);
        const month = Number(match[2]);
        const year = Number(match[3]);
        const parsed = new Date(year, month - 1, day);
        if (!Number.isNaN(parsed.getTime())) return parsed;
      }
    }
    return null;
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const [data, statsData] = await Promise.all([
        fetchOrders(),
        fetchOrderStats()
      ]);
      if (!mounted) return;
      // normalize recordset shape to `Order` type used by UI
        const normalized = (data || []).map((o: any) => ({
        id: o.Id || o.id || o.orderId || o.order_id,
        customerName: o.CustomerName || o.Username || o.Customer || o.customerName || (o.Username || 'Khách'),
        phone: o.Phone || o.PhoneNumber || o.phone || '',
        address: o.Address || o.ShippingAddress || o.address || '',
        time: o.Time || o.CreatedTime || new Date().toLocaleTimeString(),
        date: o.Date || o.CreatedDate || new Date().toLocaleDateString(),
        createdAt: o.CreatedDate || o.createdAt || o.date,
        total: o.Total || o.TotalAmount || o.total || 0,
        status: o.Status || o.status || OrderStatus.PENDING,
        items: o.Items || o.items || [],
        customerConfirmed: !!o.CustomerConfirmed,
        customerConfirmedAt: o.CustomerConfirmedAt || null
      } as Order));
      setOrders(normalized);
      setStats(statsData || { total: 0, pending: 0, processing: 0, completed: 0 });
      setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const statusCountMap = statusLabels.reduce((acc, status) => {
    acc[status.key] = orders.filter(o => o.status === status.key).length;
    return acc;
  }, {} as Record<string, number>);

  const donutSegments = statusLabels.map(s => ({
    ...s,
    value: statusCountMap[s.key] || 0,
    percentage: stats.total > 0 ? ((statusCountMap[s.key] || 0) / stats.total) * 100 : 0,
  }));

  let offset = 0;
  const donutGradient = donutSegments
    .map(segment => {
      const start = offset;
      const end = offset + segment.percentage;
      offset = end;
      return `${segment.color} ${start}% ${end}%`;
    })
    .join(', ');

  const dailyBuckets = (() => {
    const buckets: Array<{ key: string; label: string; orders: number; revenue: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
      buckets.push({
        key,
        label: day.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
        orders: 0,
        revenue: 0,
      });
    }

    for (const order of orders) {
      const d = parseDate((order as any).createdAt || order.date);
      if (!d) continue;
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      const found = buckets.find(b => b.key === key);
      if (!found) continue;
      found.orders += 1;
      found.revenue += Number(order.total || 0);
    }
    return buckets;
  })();

  const maxDailyOrders = Math.max(...dailyBuckets.map(b => b.orders), 1);
  const maxDailyRevenue = Math.max(...dailyBuckets.map(b => b.revenue), 1);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-background-dark transition-colors duration-300">
      <AdminSidebar active="orders" />

      {/* Main Panel */}
      <main className="flex-1 p-8 transition-colors duration-300">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold">Quản lý Đơn hàng</h1>
            <p className="text-slate-500 dark:text-slate-400">Theo dõi, trực quan dữ liệu và xử lý đơn hàng theo thời gian thực.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-full border bg-white shadow-sm overflow-hidden">
              <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)} className="px-4 py-2 text-sm outline-none bg-transparent">
                <option value="day">Ngày</option>
                <option value="week">Tuần</option>
                <option value="month">Tháng</option>
                <option value="quarter">Quý</option>
                <option value="year">Năm</option>
              </select>
            </div>

            <div className="relative">
              <input
                type="date"
                value={reportStart}
                onChange={(e) => setReportStart(e.target.value)}
                className="px-4 py-2 rounded-full border bg-white text-sm pr-10"
                placeholder="dd/mm/yyyy"
                title="Ngày bắt đầu"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 material-icons text-base">calendar_today</span>
            </div>

            <div className="relative">
              <input
                type="date"
                value={reportEnd}
                onChange={(e) => setReportEnd(e.target.value)}
                className="px-4 py-2 rounded-full border bg-white text-sm pr-10"
                placeholder="dd/mm/yyyy"
                title="Ngày kết thúc"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 material-icons text-base">calendar_today</span>
            </div>

            <button
              onClick={(e) => {
                e.preventDefault();
                handlePreviewReport();
              }}
              className="bg-primary text-white hover:bg-primary-dark px-5 py-2.5 rounded-full font-bold shadow-sm flex items-center gap-2 transition-all"
              title="Xem trước Báo cáo"
            >
              <span className="material-icons">visibility</span>
              Xem trước
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                handleExportExcel();
              }}
              className="bg-pink-500 hover:bg-pink-600 text-white px-5 py-2.5 rounded-full font-bold shadow-lg flex items-center gap-2 transition-all"
              title="Xuất Excel"
            >
              <span className="material-icons">download</span>
              Xuất Báo Cáo
            </button>
          </div>
        </header>

        {isPreviewOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
                  <span className="material-icons text-primary">analytics</span>
                  Xem Trước Báo Cáo Doanh Thu
                </h2>
                <button onClick={() => setIsPreviewOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
                  <span className="material-icons text-lg">close</span>
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 dark:bg-slate-900/50">
                {loadingPreview ? (
                  <div className="flex flex-col items-center justify-center h-48 gap-3">
                    <div className="w-8 h-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                    <span className="text-slate-500 text-sm font-medium">Đang tải dữ liệu báo cáo...</span>
                  </div>
                ) : previewData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                    <span className="material-icons text-4xl mb-2 opacity-50">inbox</span>
                    <p>Không có dữ liệu trong khoảng thời gian này</p>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">Kỳ Báo Cáo</th>
                          <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 text-center">Số Đơn Hàng</th>
                          <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 text-right">Doanh Thu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {previewData.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">{row.period}</td>
                            <td className="px-6 py-4 text-center">
                              <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 text-xs font-bold">
                                {row.orders}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                              {(row.revenue || 0).toLocaleString('vi-VN')}₫
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700">
                        <tr>
                          <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">Tổng Cộng</td>
                          <td className="px-6 py-4 text-center font-bold text-slate-800 dark:text-slate-200">
                            {previewData.reduce((acc, row) => acc + (row.orders || 0), 0)}
                          </td>
                          <td className="px-6 py-4 text-right font-bold text-primary text-lg">
                            {previewData.reduce((acc, row) => acc + (row.revenue || 0), 0).toLocaleString('vi-VN')}₫
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-white dark:bg-slate-900 rounded-b-3xl">
                <button onClick={() => setIsPreviewOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors">
                  Đóng
                </button>
                <button 
                  onClick={handleExportExcel}
                  disabled={previewData.length === 0}
                  className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-pink-500/20 flex items-center gap-2 transition-all"
                >
                  <span className="material-icons">download</span>
                  Xuất File Excel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Tổng Đơn Hàng', val: stats.total, icon: 'assignment', color: 'text-primary' },
            { label: 'Đang Chờ', val: stats.pending, icon: 'schedule', color: 'text-amber-500' },
            { label: 'Đang Làm', val: stats.processing, icon: 'oven', color: 'text-blue-500' },
            { label: 'Đã Hoàn Thành', val: stats.completed, icon: 'check_circle', color: 'text-green-500' }
          ].map(stat => (
            <div key={stat.label} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 soft-shadow transition-all hover:-translate-y-0.5">
              <div className="p-3 w-fit bg-primary/5 rounded-xl mb-4">
                <span className={`material-icons text-2xl ${stat.color}`}>{stat.icon}</span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1 dark:text-white">{stat.val}</h3>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 mb-8">
          <section className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-primary/10 p-6 soft-shadow">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold dark:text-white">Phân bổ trạng thái đơn</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Theo tổng số đơn</span>
            </div>

            <div className="flex items-center gap-6">
              <div
                className="w-40 h-40 rounded-full relative shrink-0"
                style={{ background: `conic-gradient(${donutGradient || '#e5e7eb 0% 100%'})` }}
              >
                <div className="absolute inset-5 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Tổng</span>
                  <span className="text-2xl font-bold dark:text-white">{stats.total}</span>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                {donutSegments.map(segment => (
                  <div key={segment.key}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{segment.label}</span>
                      <span className="text-slate-500 dark:text-slate-400">{segment.value} ({segment.percentage.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${segment.percentage}%`, backgroundColor: segment.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="xl:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-primary/10 p-6 soft-shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold dark:text-white">Xu hướng 7 ngày gần nhất</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Số đơn và doanh thu</span>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-44">
              {dailyBuckets.map(bucket => {
                const orderHeight = Math.max((bucket.orders / maxDailyOrders) * 100, bucket.orders > 0 ? 12 : 4);
                const revenueHeight = Math.max((bucket.revenue / maxDailyRevenue) * 100, bucket.revenue > 0 ? 12 : 4);
                return (
                  <div key={bucket.key} className="flex flex-col items-center gap-2">
                    <div className="w-full h-28 flex items-end justify-center gap-1.5">
                      <div className="w-3 rounded-t bg-primary/75" style={{ height: `${orderHeight}%` }} title={`${bucket.orders} đơn`} />
                      <div className="w-3 rounded-t bg-emerald-400/90" style={{ height: `${revenueHeight}%` }} title={`${bucket.revenue.toLocaleString('vi-VN')}₫`} />
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{bucket.label}</div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 mt-3 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-primary/75" /> Số đơn</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" /> Doanh thu</span>
            </div>
          </section>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/10 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Mã Đơn</th>
                <th className="px-6 py-4">Khách Hàng</th>
                <th className="px-6 py-4">Thời Gian</th>
                <th className="px-6 py-4">Giá Trị</th>
                <th className="px-6 py-4 text-center">Trạng Thái</th>
                <th className="px-6 py-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center">Đang tải...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center">Không có đơn hàng</td></tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-5 font-bold text-primary">{order.id}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                          {String(order.customerName ?? 'K').charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{String(order.customerName ?? '')}</p>
                          <p className="text-xs text-slate-500">{order.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold">{order.time}</p>
                      <p className="text-xs text-slate-500">{order.date}</p>
                    </td>
                    <td className="px-6 py-5 font-bold">{(order.total || 0).toLocaleString('vi-VN')}₫</td>
                    <td className="px-6 py-5 text-center">
                      <select
                        value={order.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          const res = await updateOrderStatus(order.id as any, newStatus);
                          if (res && (res.updated === undefined || res.updated >= 0)) {
                            setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: newStatus } : o));
                          } else {
                            alert('Cập nhật trạng thái thất bại');
                          }
                        }}
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-600"
                      >
                        <option value={OrderStatus.PENDING}>{OrderStatus.PENDING}</option>
                        <option value={OrderStatus.PROCESSING}>{OrderStatus.PROCESSING}</option>
                        <option value={OrderStatus.SHIPPING}>{OrderStatus.SHIPPING}</option>
                        <option value={OrderStatus.COMPLETED}>{OrderStatus.COMPLETED}</option>
                        <option value={OrderStatus.CANCELLED}>{OrderStatus.CANCELLED}</option>
                      </select>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2 items-center">
                        {order.customerConfirmed && (
                          <span
                            className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-300 inline-flex items-center gap-1"
                            title="Khách đã xác nhận nhận hàng"
                          >
                            <span className="material-icons text-[14px]">verified</span>
                            Khách đã nhận
                          </span>
                        )}
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-1.5 hover:bg-primary hover:text-white text-slate-400 rounded-lg transition-all"
                        title="Xem chi tiết"
                      >
                        <span className="material-icons">visibility</span>
                      </button>
                      <button 
                        onClick={async () => {
                          if (!window.confirm('Bạn chắc chắn muốn xóa đơn hàng này? Hành động không thể hoàn tác.')) return;
                          const res = await deleteOrder(order.id);
                          if (res && res.deleted > 0) {
                            setOrders(prev => prev.filter(o => o.id !== order.id));
                            const newStats = await fetchOrderStats();
                            setStats(newStats || stats);
                            alert('Xóa đơn hàng thành công');
                          } else {
                            alert('Xóa đơn hàng thất bại');
                          }
                        }}
                        className="p-1.5 hover:bg-red-500 hover:text-white text-slate-400 rounded-lg transition-all ml-2"
                        title="Xóa đơn hàng"
                      >
                        <span className="material-icons">delete</span>
                      </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-8 border-b border-primary/10 pb-4">
              <div>
                <h2 className="text-xl font-bold">Chi tiết đơn hàng</h2>
                <p className="text-primary font-bold text-sm">#{selectedOrder.id}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-primary/5 rounded-full transition-all">
                <span className="material-icons">close</span>
              </button>
            </div>
            
            <div className="space-y-8">
              <section className="bg-primary/5 p-4 rounded-2xl">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Thông tin khách hàng</h3>
                  <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Tên:</span><span className="font-bold">{String(selectedOrder.customerName ?? '')}</span></div>
                  <div className="flex justify-between"><span>SĐT:</span><span className="font-bold">{selectedOrder.phone}</span></div>
                  <div className="flex justify-between"><span>Địa chỉ:</span><span className="font-bold text-right ml-4">{selectedOrder.address}</span></div>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Danh sách món</h3>
                <div className="space-y-4">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <img src={item.product.image} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="font-bold text-sm">{item.product.name}</p>
                        <p className="text-xs text-slate-500">Số lượng: {item.quantity}</p>
                      </div>
                      <span className="font-bold">{(item.product.price * item.quantity).toLocaleString('vi-VN')}₫</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t border-dashed border-primary/20 text-right">
                  <span className="text-lg font-bold text-primary">Tổng: {selectedOrder.total.toLocaleString('vi-VN')}₫</span>
                </div>
              </section>

              <div>
                <div className="mb-4">
                  <label className="text-sm font-medium">Trạng thái</label>
                  <select value={selectedOrder.status} onChange={(e) => setSelectedOrder(prev => prev ? { ...prev, status: e.target.value } : prev)} className="ml-3 px-3 py-2 rounded-md border">
                    <option value={OrderStatus.PENDING}>{OrderStatus.PENDING}</option>
                    <option value={OrderStatus.PROCESSING}>{OrderStatus.PROCESSING}</option>
                    <option value={OrderStatus.COMPLETED}>{OrderStatus.COMPLETED}</option>
                    <option value={OrderStatus.CANCELLED}>{OrderStatus.CANCELLED}</option>
                  </select>
                </div>
                <button onClick={async () => {
                  if (!selectedOrder) return;
                  const res = await updateOrderStatus(selectedOrder.id as any, selectedOrder.status);
                  if (res && (res.updated === undefined || res.updated >= 0)) {
                    setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: selectedOrder.status } : o));
                    alert('Cập nhật trạng thái thành công');
                  } else {
                    alert('Cập nhật trạng thái thất bại');
                  }
                }} className="w-full bg-primary text-white py-4 rounded-2xl font-bold shadow-xl shadow-primary/20">
                  Lưu Thay Đổi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

