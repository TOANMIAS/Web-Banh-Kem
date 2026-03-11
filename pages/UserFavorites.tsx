/*
 * SHOP_SWEET_FILE_HEADER: tu dong them boi script "scripts/add_file_headers.cjs"
 * File: pages/UserFavorites.tsx
 * Mo ta: Trang danh sach yeu thich cua khach hang.
 * Ngay gan: 2026-03-07
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { fetchProducts } from '../services/api';

const UserFavorites: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
  const [user, setUser] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const readFavoriteIds = () => {
    const raw = localStorage.getItem('sweet_cake_favorites');
    if (!raw) return [] as string[];

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(value => String(value)) : [];
    } catch (_error) {
      return [] as string[];
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('sweet_cake_user');
    setUser(savedUser ? JSON.parse(savedUser) : null);
    setFavoriteIds(readFavoriteIds());

    const load = async () => {
      setLoading(true);
      const products = await fetchProducts();
      setAllProducts(products || []);
      setLoading(false);
    };

    load();
  }, []);

  useEffect(() => {
    const syncFavorites = () => setFavoriteIds(readFavoriteIds());

    window.addEventListener('storage', syncFavorites);
    window.addEventListener('sweet-cake-favorites-updated', syncFavorites);

    return () => {
      window.removeEventListener('storage', syncFavorites);
      window.removeEventListener('sweet-cake-favorites-updated', syncFavorites);
    };
  }, []);

  const favoriteProducts = useMemo(() => {
    const idSet = new Set(favoriteIds);
    return allProducts.filter(p => idSet.has(String(p.id)));
  }, [allProducts, favoriteIds]);

  const handleRemoveFavorite = (productId: string | number) => {
    const nextIds = favoriteIds.filter(id => id !== String(productId));
    setFavoriteIds(nextIds);
    localStorage.setItem('sweet_cake_favorites', JSON.stringify(nextIds));
    window.dispatchEvent(new Event('sweet-cake-favorites-updated'));
  };

  const handleLogout = () => {
    localStorage.removeItem('sweet_cake_user');
    onLogout && onLogout();
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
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
              <Link to="/orders" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-primary/5 hover:text-primary transition-all">
                <span className="material-icons">receipt_long</span>
                <span className="font-medium">Lịch sử đơn hàng</span>
              </Link>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-primary text-white shadow-md shadow-primary/20 transition-all">
                <span className="material-icons">favorite</span>
                <span className="font-medium">Yêu thích</span>
              </button>
              <div className="pt-4 mt-4 border-t border-primary/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-50 transition-all"
                >
                  <span className="material-icons">logout</span>
                  <span className="font-medium">Đăng xuất</span>
                </button>
              </div>
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow overflow-hidden border border-primary/5 p-8">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-bold">Sản phẩm yêu thích</h1>
                <p className="text-sm text-slate-500">Lưu lại các món bạn muốn đặt nhanh ở lần sau.</p>
              </div>

              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/20 text-primary font-bold hover:bg-primary/5 transition-all"
                title="Quay lại"
              >
                <span className="material-icons text-[18px]">arrow_back</span>
                Quay lại
              </button>
            </div>

            {loading ? (
              <div className="text-slate-500">Đang tải danh sách yêu thích...</div>
            ) : favoriteProducts.length === 0 ? (
              <div className="text-center py-16 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-primary/20">
                <span className="material-icons text-5xl text-primary/70">favorite_border</span>
                <h2 className="text-lg font-bold mt-4">Bạn chưa có sản phẩm yêu thích</h2>
                <p className="text-sm text-slate-500 mt-2">Hãy tìm món bạn thích và lưu lại để đặt nhanh hơn.</p>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:brightness-95 transition-all"
                >
                  <span className="material-icons text-[18px]">storefront</span>
                  Khám phá cửa hàng
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {favoriteProducts.map(product => (
                  <div
                    key={product.id}
                    className="group block rounded-2xl border border-primary/10 bg-white dark:bg-slate-900 p-4 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-4">
                      <Link to={`/product/${product.id}`}>
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </Link>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">{product.category}</p>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-bold text-slate-800 dark:text-white line-clamp-2 hover:text-primary transition-colors">{product.name}</h3>
                    </Link>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-primary font-black">{Number(product.price || 0).toLocaleString('vi-VN')}₫</p>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(product.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-500 font-bold text-sm hover:bg-rose-50 transition-all"
                      >
                        <span className="material-icons text-[18px]">favorite</span>
                        Bỏ khỏi yêu thích
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserFavorites;
