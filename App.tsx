/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: App.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


// ======================================================================
// Frontend - Root app
// Mô tả: `App.tsx` là component gốc chứa cấu trúc Router, Header, Footer
// và state toàn cục đơn giản (ví dụ: giỏ hàng, người dùng). Các trang
// được định nghĩa trong `pages/` và được mount thông qua React Router.
// ======================================================================
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { CartItem, Product, User } from './types';
import { fetchCart, addCartItem, fetchCategories } from './services/api';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import AdminUsers from './pages/AdminUsers';
import AdminRoles from './pages/AdminRoles';
import AdminBanners from './pages/AdminBanners';
import AdminCategories from './pages/AdminCategories';
import AdminContacts from './pages/AdminContacts';
import AdminReviews from './pages/AdminReviews';
import AdminIngredients from './pages/AdminIngredients';
import AdminShippings from './pages/AdminShippings';
import AdminPayments from './pages/AdminPayments';
import AdminPromotions from './pages/AdminPromotions';
import AdminNews from './pages/AdminNews';
import UserOrders from './pages/UserOrders';
import UserFavorites from './pages/UserFavorites';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Contact from './pages/Contact';
import Loyalty from './pages/Loyalty';
import ShippingPolicy from './pages/ShippingPolicy';
import ReturnPolicy from './pages/ReturnPolicy';
import News from './pages/News';

// Components
import GeminiAssistant from './components/GeminiAssistant';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

  const Header: React.FC<{ cartCount: number; user: User | null; onLogout: () => void }> = ({ cartCount, user, onLogout }) => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');
  const storePhone = '0398834259';
  const zaloLink = `https://zalo.me/${storePhone}`;
  const facebookLink = 'https://www.facebook.com/';
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetchCategories().then(cats => {
      setCategories(cats || []);
    }).catch(err => console.error('Failed to load categories for header:', err));
  }, []);
    const formatNameFromString = (s?: string | null) => {
      if (!s) return '';
      // if contains space assume full name already
      if (/\s+/.test(s)) return s;
      // otherwise split on common separators and title-case
      return String(s)
        .split(/[._\-]/g)
        .filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    };

    const displayName = user ? (user.name ? formatNameFromString(user.name) : formatNameFromString(user.email)) : '';

  if (isAdminPath && user?.role === 'Admin') return null;

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary rounded-custom flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:rotate-12 transition-transform">
            <span className="material-icons">cake</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-primary">Sweet Cake Shop</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium z-50">
          <Link to="/" className="hover:text-primary transition-colors text-slate-600 dark:text-slate-200">Trang chủ</Link>
          
          <div className="relative group">
            <Link to="/shop" className="hover:text-primary transition-colors text-slate-600 dark:text-slate-200 flex items-center gap-1 py-4">
              Cửa hàng <span className="material-icons text-[14px]">expand_more</span>
            </Link>
            <div className="absolute top-[80%] left-0 mt-0 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-primary/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 flex flex-col overflow-hidden z-[60] max-h-[60vh] overflow-y-auto custom-scrollbar">
              {categories && categories.length > 0 ? (
                categories.map((c: any) => (
                  <Link key={c.Id || c.id || c.CategoryName} to={`/shop?category=${encodeURIComponent(String(c.CategoryName || c.name || ''))}`} className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">
                    {c.CategoryName || c.name}
                  </Link>
                ))
              ) : (
                <>
                  <Link to="/shop?category=Bánh%20kem" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Bánh kem</Link>
                  <Link to="/shop?category=Bánh%20mì" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Bánh mì</Link>
                  <Link to="/shop?category=Bánh%20sinh%20nhật" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Bánh sinh nhật</Link>
                </>
              )}
              <Link to="/shop" className="px-4 py-3 hover:bg-primary/5 text-primary font-bold transition-colors block w-full text-left">Xem tất cả</Link>
            </div>
          </div>

          <div className="relative group">
            <span className="hover:text-primary transition-colors text-slate-600 dark:text-slate-200 flex items-center gap-1 py-4 cursor-pointer">
              Chính sách <span className="material-icons text-[14px]">expand_more</span>
            </span>
            <div className="absolute top-[80%] left-0 mt-0 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-primary/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 flex flex-col overflow-hidden z-[60]">
              <Link to="/loyalty" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Khách hàng thân thiết</Link>
              <Link to="/shipping-policy" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Chính sách giao hàng</Link>
              <Link to="/return-policy" className="px-4 py-3 hover:bg-primary/5 hover:text-primary transition-colors border-b border-primary/5 last:border-0 block w-full text-left">Chính sách đổi trả</Link>
            </div>
          </div>

          <Link to="/news" className="hover:text-primary transition-colors text-slate-600 dark:text-slate-200">Tin tức</Link>
          <Link to="/contact" className="hover:text-primary transition-colors text-slate-600 dark:text-slate-200">Liên hệ</Link>

          {user?.role === 'Customer' && (
            <Link to="/orders" className="text-primary hover:text-primary-dark transition-colors font-bold">Lịch sử</Link>
          )}

          {user?.role === 'Admin' && (
            <Link to="/admin/orders" className="bg-primary/10 text-primary px-4 py-1.5 rounded-xl font-bold hover:bg-primary/20 transition-all border border-primary/20">Bảng điều khiển</Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden xl:flex items-center gap-2">
            <a
              href={`tel:${storePhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold border border-primary/15 hover:bg-primary/15 transition-all"
              title="Gọi cửa hàng"
            >
              <span className="material-icons text-[16px]">call</span>
              {storePhone}
            </a>
            <a
              href={zaloLink}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-white border border-primary/15 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
              title="Liên hệ Zalo"
            >
              <span className="material-icons text-[18px]">chat</span>
            </a>
            <a
              href={facebookLink}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-white border border-primary/15 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
              title="Facebook cửa hàng"
            >
              <span className="material-icons text-[18px]">thumb_up</span>
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 border-l border-primary/10 pl-4">
                {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">{displayName}</p>
                  <button onClick={onLogout} className="text-[10px] font-bold text-red-500 hover:text-red-600 uppercase tracking-wider">Đăng xuất</button>
                </div>
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                  <span className="material-icons text-xl">account_circle</span>
                </div>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-primary transition-colors">
                <span className="material-icons text-xl">login</span>
                Đăng nhập
              </Link>
            )}

            <Link to="/cart" className="relative p-2 hover:bg-primary/10 rounded-full transition-colors group">
              <span className="material-icons text-slate-600 dark:text-slate-300 group-hover:scale-110 transition-transform">shopping_bag</span>
              {cartCount > 0 && (
                <span className="absolute -top-0 -right-0 w-5 h-5 bg-primary text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white dark:border-background-dark font-bold shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

const Footer: React.FC = () => {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;
  const storePhone = '0398834259';
  const storeAddress = '123 Đường Bánh Ngọt, Quận Ngọt, TP. Hạnh Phúc';
  const storeEmail = ((import.meta as any)?.env?.VITE_STORE_EMAIL || 'yourgmail@gmail.com').trim();
  const zaloLink = `https://zalo.me/${storePhone}`;
  const facebookLink = 'https://www.facebook.com/';

  return (
    <footer className="mt-20 border-t border-primary/10 bg-white dark:bg-slate-900/50 py-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-primary font-bold">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <span className="material-icons">cake</span>
            </div>
            <div>
              <div className="text-lg font-black">Sweet Cake Shop</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Thương hiệu bánh thủ công từ 2012</div>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">Chúng tôi sử dụng nguyên liệu tươi ngon, công thức truyền thống kết hợp sáng tạo hiện đại để tạo ra những chiếc bánh bạn yêu thích.</p>
          <div className="flex gap-3 mt-2">
            <a href={zaloLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white border border-primary/15 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all" title="Zalo">
              <span className="material-icons">chat</span>
            </a>
            <a href={facebookLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white border border-primary/15 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all" title="Facebook">
              <span className="material-icons">thumb_up</span>
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 dark:text-white mb-4 uppercase text-xs tracking-widest">Cửa hàng</h4>
          <ul className="text-sm space-y-2 text-slate-500 dark:text-slate-400">
            <li><Link className="hover:text-primary transition-colors" to="/shop">Bánh Cưới</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/shop">Bánh Sinh Nhật</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/shop">Hộp Cupcake</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/shop">Bánh Sự Kiện</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 dark:text-white mb-4 uppercase text-xs tracking-widest">Hỗ trợ</h4>
          <ul className="text-sm space-y-2 text-slate-500 dark:text-slate-400">
            <li><Link className="hover:text-primary transition-colors" to="/loyalty">Khách hàng thân thiết</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/shipping-policy">Chính sách giao hàng</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/return-policy">Chính sách đổi trả</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/news">Tin tức</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 dark:text-white mb-4 uppercase text-xs tracking-widest">Liên hệ</h4>
          <ul className="text-sm space-y-3 text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-3">
              <span className="material-icons text-primary">location_on</span>
              <div>
                <div className="font-bold">Địa chỉ</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{storeAddress}</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="material-icons text-primary">call</span>
              <div>
                <div className="font-bold"><a href={`tel:${storePhone}`} className="hover:text-primary">{storePhone}</a></div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Hỗ trợ đặt hàng: 8:00 - 20:00</div>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="material-icons text-primary">email</span>
              <div>
                <div className="font-bold"><a href={`mailto:${storeEmail}`} className="hover:text-primary">{storeEmail}</a></div>
                <div className="text-sm text-slate-500 dark:text-slate-400">Phản hồi trong 24 giờ</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div>© {new Date().getFullYear()} Sweet Cake Shop. Bản quyền đã được bảo hộ.</div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-xs">Thiết kế bởi Sweet Cake Shop</div>
        </div>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  // Load initial state from localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('sweet_cake_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sweet_cake_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('sweet_cake_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sweet_cake_user', JSON.stringify(user));
  }, [user]);

  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser);

    const numericUserId = Number(loggedUser.id);
    if (!Number.isInteger(numericUserId) || numericUserId <= 0 || cart.length === 0) return;

    (async () => {
      try {
        const serverCart = await fetchCart(numericUserId);
        if (!serverCart || !serverCart.cartId) return;

        for (const item of cart) {
          const productId = Number(item.product?.id);
          const quantity = Number(item.quantity || 0);
          if (!Number.isInteger(productId) || productId <= 0 || quantity <= 0) continue;
          await addCartItem(serverCart.cartId, productId, quantity);
        }

        setCart([]);
      } catch (err) {
        console.error('Failed to sync local cart to server on login:', err);
      }
    })();
  };

  const handleLogout = () => {
    setUser(null);
  };

  const toggleFavorite = (productId: string | number) => {
    try {
      const rawFavorites = localStorage.getItem('sweet_cake_favorites');
      const parsedFavorites = rawFavorites ? JSON.parse(rawFavorites) : [];
      const favoriteIds = Array.isArray(parsedFavorites) ? parsedFavorites.map((value: string | number) => String(value)) : [];
      const normalizedProductId = String(productId);
      const nextFavorites = favoriteIds.includes(normalizedProductId)
        ? favoriteIds.filter(id => id !== normalizedProductId)
        : [...favoriteIds, normalizedProductId];

      localStorage.setItem('sweet_cake_favorites', JSON.stringify(nextFavorites));
      window.dispatchEvent(new Event('sweet-cake-favorites-updated'));
      return nextFavorites.includes(normalizedProductId);
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      return false;
    }
  };

  const addToCart = async (product: Product, quantity: number, size?: string) => {
    // 1. Cập nhật giỏ hàng ở Local
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.size === size);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, size }];
    });

    // 2. Cập nhật thẳng vào CSDL (đồng bộ cho User)
    if (user && user.id) {
      try {
        const numericUserId = Number(user.id);
        const serverCart = await fetchCart(numericUserId);
        if (serverCart && serverCart.cartId) {
          await addCartItem(serverCart.cartId, Number(product.id), quantity);
        }
      } catch (err) {
        console.error('Failed to sync added item to server:', err);
      }
    }

    // Add toast-like notification or simpler feedback
    alert(`Đã thêm ${quantity} ${product.name} vào giỏ hàng!`);
  };

  // Global ripple click handler for elements that opt-in with `data-ripple`
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const el = target.closest('[data-ripple]') as HTMLElement | null;
      if (!el) return;

      // Ensure the element has relative positioning for the ripple span
      if (getComputedStyle(el).position === 'static') {
        el.classList.add('ripple-container');
      }

      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${(e as any).clientX - rect.left - size / 2}px`;
      ripple.style.top = `${(e as any).clientY - rect.top - size / 2}px`;
      el.appendChild(ripple);

      // remove after animation
      setTimeout(() => {
        ripple.remove();
        // if we added ripple-container class, we can leave it as helper
      }, 700);
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const removeFromCart = (productId: string, size?: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.size === size)));
  };

  const updateQuantity = (productId: string, quantity: number, size?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart(prev => prev.map(item =>
      item.product.id === productId && item.size === size
        ? { ...item, quantity }
        : item
    ));
  };

  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark">
        <Header cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} user={user} onLogout={handleLogout} />
        <main className="flex-grow animate-fade-in">
          <Routes>
              <Route path="/" element={<Home addToCart={addToCart} toggleFavorite={toggleFavorite} />} />
              <Route path="/shop" element={<Shop addToCart={addToCart} toggleFavorite={toggleFavorite} />} />
            <Route path="/product/:id" element={<ProductDetail addToCart={addToCart} toggleFavorite={toggleFavorite} />} />
            <Route path="/cart" element={<Cart cart={cart} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />} />
            <Route path="/checkout" element={<Checkout cart={cart} user={user} onCheckout={(opts) => {
              if (opts?.clearCart !== false) {
                setCart([]);
              }
              // navigate is handled inside Checkout or here
            }} />} />
            <Route path="/news" element={<News />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/loyalty" element={<Loyalty />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/return-policy" element={<ReturnPolicy />} />

            {/* Protected Routes */}
            <Route path="/orders" element={user?.role === 'Customer' ? <UserOrders onLogout={handleLogout} /> : <Login onLogin={handleLogin} />} />
            <Route path="/favorites" element={user?.role === 'Customer' ? <UserFavorites onLogout={handleLogout} /> : <Login onLogin={handleLogin} />} />
            <Route path="/profile" element={user ? <Profile onLogout={handleLogout} /> : <Login onLogin={handleLogin} />} />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />

            <Route path="/admin/orders" element={user?.role === 'Admin' ? <AdminOrders /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/products" element={user?.role === 'Admin' ? <AdminProducts /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/users" element={user?.role === 'Admin' ? <AdminUsers /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/categories" element={user?.role === 'Admin' ? <AdminCategories /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/reviews" element={user?.role === 'Admin' ? <AdminReviews /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/ingredients" element={user?.role === 'Admin' ? <AdminIngredients /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/roles" element={user?.role === 'Admin' ? <AdminRoles /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/banners" element={user?.role === 'Admin' ? <AdminBanners /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/shippings" element={user?.role === 'Admin' ? <AdminShippings /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/payments" element={user?.role === 'Admin' ? <AdminPayments /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/promotions" element={user?.role === 'Admin' ? <AdminPromotions /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/contacts" element={user?.role === 'Admin' ? <AdminContacts /> : <Login onLogin={handleLogin} />} />
            <Route path="/admin/news" element={user?.role === 'Admin' ? <AdminNews /> : <Login onLogin={handleLogin} />} />
          </Routes>
        </main>
        <Footer />
        <GeminiAssistant />
        
        {/* Nút Giỏ Hàng Di Động (Floating Cart) phục vụ thanh toán nhanh */}
        <Link 
          to="/cart" 
          className="fixed bottom-[90px] right-6 w-14 h-14 bg-pink-500 text-white rounded-full flex items-center justify-center shadow-xl z-[50] hover:scale-110 transition-transform md:hidden"
        >
          <span className="material-icons">shopping_bag</span>
          {cart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
            <span className="absolute -top-1 -right-1 w-6 h-6 bg-white text-pink-500 text-[11px] flex items-center justify-center rounded-full border-2 border-pink-500 font-bold shadow-md">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </Link>
      </div>
    </Router>
  );
};

export default App;
