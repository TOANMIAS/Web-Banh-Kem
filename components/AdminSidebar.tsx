/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: components/AdminSidebar.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface AdminSidebarProps {
  active:
    | 'orders'
    | 'products'
    | 'users'
    | 'categories'
    | 'reviews'
    | 'ingredients'
    | 'shipping'
    | 'payments'
    | 'promotions'
    | 'news'
    | 'roles'
    | 'banners'
    | 'contacts';
}

type NavKey = AdminSidebarProps['active'];

const navSections: Array<{
  title: string;
  items: Array<{ key: NavKey; to: string; icon: string; label: string }>;
}> = [
  {
    title: 'Kinh doanh',
    items: [
      { key: 'orders', to: '/admin/orders', icon: 'shopping_bag', label: 'Đơn hàng' },
      { key: 'products', to: '/admin/products', icon: 'inventory_2', label: 'Sản phẩm' },
      { key: 'categories', to: '/admin/categories', icon: 'category', label: 'Danh mục' },
      { key: 'promotions', to: '/admin/promotions', icon: 'local_offer', label: 'Khuyến mãi' },
      { key: 'news', to: '/admin/news', icon: 'article', label: 'Tin tức' },
      { key: 'banners', to: '/admin/banners', icon: 'image', label: 'Banner' },
    ],
  },
  {
    title: 'Vận hành',
    items: [
      { key: 'shipping', to: '/admin/shippings', icon: 'local_shipping', label: 'Vận chuyển' },
      { key: 'payments', to: '/admin/payments', icon: 'payments', label: 'Thanh toán' },
      { key: 'reviews', to: '/admin/reviews', icon: 'star_rate', label: 'Đánh giá' },
      { key: 'contacts', to: '/admin/contacts', icon: 'mail', label: 'Liên hệ' },
      { key: 'ingredients', to: '/admin/ingredients', icon: 'restaurant', label: 'Nguyên liệu' },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { key: 'users', to: '/admin/users', icon: 'people', label: 'Người dùng' },
      { key: 'roles', to: '/admin/roles', icon: 'admin_panel_settings', label: 'Phân quyền' },
    ],
  },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({ active }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('admin_theme_mode');
    const initialDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(initialDark);
    document.documentElement.classList.toggle('dark', initialDark);
  }, []);

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      localStorage.setItem('admin_theme_mode', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  const itemClass = (key: NavKey) =>
    [
      'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border',
      active === key
        ? 'bg-primary/10 border-primary/25 text-primary shadow-sm'
        : 'border-transparent text-slate-600 hover:bg-slate-50 hover:border-primary/10 hover:text-primary',
    ].join(' ');

  return (
    <aside className="w-72 border-r border-slate-200/70 bg-white hidden lg:flex flex-col sticky top-0 h-screen">
      <div className="px-5 pt-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3 px-2 py-2 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/15">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <span className="material-icons">dashboard</span>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Admin Panel</p>
            <span className="text-base font-bold text-primary tracking-tight">Sweet Cake Shop</span>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="mt-3 w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all"
        >
          <span className="text-sm font-semibold">Giao diện</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
            <span className="material-icons text-[16px]">{isDark ? 'dark_mode' : 'light_mode'}</span>
            {isDark ? 'Tối' : 'Sáng'}
          </span>
        </button>
      </div>
      <nav className="flex-1 px-4 py-4 overflow-y-auto space-y-5 custom-scrollbar">
        {navSections.map(section => (
          <section key={section.title}>
            <p className="px-2 mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">{section.title}</p>
            <div className="space-y-1">
              {section.items.map(item => {
                const isActive = active === item.key;
                return (
                  <Link key={item.key} to={item.to} className={itemClass(item.key)}>
                    <span className={`material-icons text-[20px] ${isActive ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>{item.icon}</span>
                    <span className="text-sm font-semibold">{item.label}</span>
                    {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r bg-primary" />}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all"
        >
          <span className="material-icons text-[18px]">logout</span>
          <span className="text-sm font-semibold">Về trang khách</span>
        </Link>
      </div>
    </aside>
  );
};

export default AdminSidebar;
