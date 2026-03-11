/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/UserOrders.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { OrderStatus, Order } from '../types';
import { fetchOrders, confirmOrderReceived } from '../services/api';

// Load real orders from API and show current user's profile + orders
const UserOrders: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  const normalizeStatus = (status: any): OrderStatus => {
    const raw = String(status || '').trim().toLowerCase();
    if (raw === 'đang chờ') return OrderStatus.PENDING;
    if (raw === 'đang làm') return OrderStatus.PROCESSING;
    if (raw === 'giao hàng') return OrderStatus.SHIPPING;
    if (raw === 'hoàn thành' || raw === 'đã hoàn thành') return OrderStatus.COMPLETED;
    if (raw === 'đã hủy') return OrderStatus.CANCELLED;
    return OrderStatus.PENDING;
  };

  const loadOrders = async (u: any) => {
    setLoading(true);
    try {
      const filter: any = {};
      if (u?.id) filter.userId = u.id;
      else if (u?.email) filter.email = u.email;

      const data: any[] = await fetchOrders(filter);

      const normalized: Order[] = (data || []).map((o: any) => ({
        id: o.Id || o.id || o.orderId || o.OrderId,
        customerName: o.CustomerName || o.Username || o.customerName || o.Customer || (o.Username || ''),
        phone: o.Phone || o.PhoneNumber || o.phone || o.OrderPhone || '',
        address: o.Address || o.ShippingAddress || o.address || '',
        time: o.Time || o.CreatedTime || '',
        date: o.Date || o.CreatedDate || (o.CreatedDate ? new Date(o.CreatedDate).toLocaleDateString() : ''),
        total: Number(o.Total || o.TotalAmount || o.total || 0),
        status: normalizeStatus(o.Status || o.status),
        items: o.Items || o.items || []
      } as Order));

      setOrders(normalized || []);
    } catch (err) {
      console.error('Failed to load orders', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('sweet_cake_user');
    const u = saved ? JSON.parse(saved) : null;
    setUser(u);

    loadOrders(u);

    // listen for order updates dispatched from Checkout or other parts
    const handler = () => loadOrders(u);
    window.addEventListener('orders:updated', handler as EventListener);
    return () => window.removeEventListener('orders:updated', handler as EventListener);
  }, []);

  const handleConfirmReceived = async (order: Order) => {
    try {
      if (!user?.id) {
        alert('Vui lòng đăng nhập lại để xác nhận đơn hàng.');
        return;
      }
      await confirmOrderReceived(order.id, Number(user.id));
      await loadOrders(user);
      window.dispatchEvent(new CustomEvent('orders:updated'));
      alert('Đã xác nhận nhận hàng. Đơn hàng được cập nhật hoàn thành.');
    } catch (err: any) {
      alert(err?.message || 'Xác nhận nhận hàng thất bại.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sweet_cake_user');
    onLogout && onLogout();
    navigate('/');
  };

    return (
    <div className="max-w-7xl mx-auto px-6 py-12">
       <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Profile Sidebar */}
        <aside className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow p-6 sticky top-28 border border-primary/5">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                    <span>{user ? String(user.name || '').charAt(0).toUpperCase() : 'U'}</span>
                  </div>
                  <div>
                    <p className="font-bold">{user ? String(user.name || '') : 'Khách'}</p>
                    <p className="text-xs text-slate-400">{user ? String(user.email || '') : 'Thành viên'}</p>
                  </div>
                </div>
            <nav className="space-y-1">
              <Link to="/profile" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-primary/5 hover:text-primary transition-all">
                <span className="material-icons">person_outline</span>
                <span className="font-medium">Thông tin cá nhân</span>
              </Link>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-primary text-white shadow-md shadow-primary/20 transition-all">
                <span className="material-icons">receipt_long</span>
                <span className="font-medium">Lịch sử đơn hàng</span>
              </button>
              <Link to="/favorites" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-primary/5 hover:text-primary transition-all">
                <span className="material-icons">favorite_border</span>
                <span className="font-medium">Yêu thích</span>
              </Link>
              <div className="pt-4 mt-4 border-t border-primary/10">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-50 transition-all">
                  <span className="material-icons">logout</span>
                  <span className="font-medium">Đăng xuất</span>
                </button>
              </div>
            </nav>
          </div>
        </aside>

        {/* History List */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow overflow-hidden border border-primary/5">
            <div className="p-8 border-b border-primary/5 flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">Lịch sử đơn hàng</h1>
                <p className="text-sm text-slate-500">Quản lý các đơn hàng bạn đã đặt.</p>
              </div>
              <div className="relative">
                <input className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm w-64" placeholder="Tìm kiếm đơn hàng..." type="text"/>
                <span className="material-icons absolute left-3 top-2 text-slate-400 text-sm">search</span>
              </div>
            </div>

            {loading ? (
              <div className="p-4">
                <div className="mb-4 h-6 w-1/3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded animate-pulse">
                    <div className="h-4 w-1/4 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded animate-pulse">
                    <div className="h-4 w-1/4 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded animate-pulse">
                    <div className="h-4 w-1/4 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-1/6 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                </div>
              </div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <h3 className="text-lg font-bold mb-2">Bạn chưa có đơn hàng nào</h3>
                <p className="text-sm">Hãy khám phá cửa hàng và đặt chiếc bánh đầu tiên của bạn!</p>
                <div className="mt-6">
                  <Link to="/shop" className="inline-block px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-colors">Khám phá cửa hàng</Link>
                </div>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                    <th className="px-6 py-4">Mã đơn</th>
                    <th className="px-6 py-4">Ngày đặt</th>
                    <th className="px-6 py-4 text-center">Tổng tiền</th>
                    <th className="px-6 py-4 text-center">Trạng thái</th>
                    <th className="px-6 py-4 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-5 font-bold text-primary">#{order.id}</td>
                      <td className="px-6 py-5 text-sm">{order.date}</td>
                      <td className="px-6 py-5 text-center font-bold">{order.total.toLocaleString('vi-VN')}₫</td>
                      <td className="px-6 py-5 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          order.status === OrderStatus.COMPLETED
                            ? 'bg-green-100 text-green-600'
                            : order.status === OrderStatus.SHIPPING
                              ? 'bg-cyan-100 text-cyan-700'
                              : 'bg-blue-100 text-blue-600'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="inline-flex items-center gap-3">
                          {order.status === OrderStatus.SHIPPING ? (
                            <button
                              onClick={() => handleConfirmReceived(order)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
                            >
                              Đã nhận hàng
                            </button>
                          ) : null}
                          <button className="text-primary hover:underline text-sm font-bold">Chi tiết</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-pink-400 p-10 text-white shadow-xl">
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-2">Thèm chút ngọt ngào?</h3>
              <p className="text-pink-50 mb-6 max-w-md">Hãy ghé thăm cửa hàng của chúng tôi để khám phá những mẫu bánh mới nhất mùa này!</p>
              <button className="px-8 py-3 bg-white text-primary rounded-xl font-bold hover:bg-pink-50 transition-colors shadow-lg">Đặt bánh ngay</button>
            </div>
            <div className="absolute -right-12 -bottom-12 opacity-20 pointer-events-none rotate-12">
              <span className="material-icons text-[250px]">bakery_dining</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserOrders;
