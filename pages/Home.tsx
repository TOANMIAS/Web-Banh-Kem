/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Home.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { fetchProducts, fetchCategories, fetchBanners, subscribeNewsletter } from '../services/api';
import TwoColumnPromo from '../components/TwoColumnPromo';
import OptimizedImage from '../components/OptimizedImage';

// Mô tả: Trang chủ hiển thị banner, danh mục, bestsellers và các tin tức nổi bật
const Home: React.FC<{ addToCart?: (p: Product, q: number, s?: string) => void; toggleFavorite?: (productId: string | number) => boolean }> = ({ addToCart, toggleFavorite }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const categoriesRef = useRef<HTMLDivElement | null>(null);
  const scrollCategories = (dir: number) => {
    const el = categoriesRef.current;
    if (!el) return;
    // move by one card width (container width divided by 4)
    const step = Math.floor(el.clientWidth / 4);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const [fetchedProducts, fetchedCategories, fetchedBanners] = await Promise.all([fetchProducts(), fetchCategories(), fetchBanners()]);
      setProducts(fetchedProducts || []);
      setCategories((fetchedCategories || []).map((c: any) => ({ name: c.CategoryName, image: c.ImageUrl || c.imageUrl || null })));
      setBanners(fetchedBanners || []);
      setBannerIndex(0);
      setIsLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    const syncFavorites = () => {
      try {
        const raw = localStorage.getItem('sweet_cake_favorites');
        const parsed = raw ? JSON.parse(raw) : [];
        setFavoriteIds(Array.isArray(parsed) ? parsed.map(value => String(value)) : []);
      } catch (_error) {
        setFavoriteIds([]);
      }
    };

    syncFavorites();
    window.addEventListener('storage', syncFavorites);
    window.addEventListener('sweet-cake-favorites-updated', syncFavorites);
    return () => {
      window.removeEventListener('storage', syncFavorites);
      window.removeEventListener('sweet-cake-favorites-updated', syncFavorites);
    };
  }, []);

  // helper to avoid showing legacy/static banner images
  const safeBannerSrc = (s?: string | null) => {
    const fallback = '/images/products/1-2-480x720.jpg';
    if (!s) return fallback;
    const trimmed = s.trim();
    const lower = trimmed.toLowerCase();

    // If it's an absolute URL or starts with '/', allow it (but still block known external placeholder hosts)
    if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/')) {
      if (/lh3\.googleusercontent|via\.placeholder|placeholder\.png/i.test(lower)) return fallback;
      return trimmed;
    }

    // If it looks like a bare filename (e.g. 'unnamed.jpg'), only allow it if it explicitly references banners/uploads
    if (/unnamed\.jpg/i.test(lower) && /images\/banners|uploads\//i.test(lower)) return trimmed;

    // block generic placeholder-like tokens
    if (/lh3\.googleusercontent|via\.placeholder|placeholder\.png|unnamed\.jpg/i.test(lower)) return fallback;

    return trimmed;
  };

  // Auto-advance banner carousel
  useEffect(() => {
    if (!banners || banners.length <= 1) return;
    if (isHovering) return; // pause auto-advance when hovering
    const id = setInterval(() => setBannerIndex(i => (i + 1) % banners.length), 5000);
    return () => clearInterval(id);
  }, [banners]);

  const bestSellers = products.filter(p => p.isBestSeller || false);
  const BEST_PAGE_SIZE = 8; // show up to 8 items per page (2 rows x 4 columns)
  const [bestPage, setBestPage] = useState(0);
  const bestPages = Math.max(1, Math.ceil(bestSellers.length / BEST_PAGE_SIZE));
  const displayedBestsellers = bestSellers.slice(bestPage * BEST_PAGE_SIZE, (bestPage + 1) * BEST_PAGE_SIZE);

  const handleNewsletterSubscribe = async () => {
    const email = String(newsletterEmail || '').trim().toLowerCase();
    if (!email) {
      setNewsletterMessage('Vui lòng nhập email');
      return;
    }
    setNewsletterLoading(true);
    try {
      const res = await subscribeNewsletter(email);
      if (res && res.success) {
        if (res.voucherCode) {
          setNewsletterMessage(`Đăng ký thành công! Voucher của bạn: ${res.voucherCode}`);
        } else {
          setNewsletterMessage(res.message || 'Đăng ký thành công!');
        }
      } else {
        setNewsletterMessage((res && (res.error || res.message)) || 'Đăng ký thất bại');
      }
    } catch (err) {
      setNewsletterMessage('Đăng ký thất bại, vui lòng thử lại');
    } finally {
      setNewsletterLoading(false);
    }
  };

  // Hardcoded promo (static video + description)
  const PROMO_VIDEO = 'https://www.youtube.com/watch?v=S0ocAQNYb4w&t=3s';
  const PROMO_TITLE = 'Những chiếc bánh ngọt tuyệt vời đang chờ bạn khám phá';
  const PROMO_CONTENT = `<p>Khám phá **bộ sưu tập bánh ngọt mùa mới** của chúng tôi — nơi hội tụ những hương vị thơm ngon, tươi mới và được **chế tác thủ công bởi những nghệ nhân làm bánh giàu kinh nghiệm**. Mỗi chiếc bánh đều được lựa chọn nguyên liệu kỹ lưỡng, kết hợp hài hòa giữa hương vị truyền thống và phong cách hiện đại, mang đến trải nghiệm ngọt ngào khó quên. 🍰✨

Từ những chiếc bánh kem mềm mịn, bánh mousse tinh tế cho đến các loại bánh ngọt trang trí đẹp mắt, tất cả đều được chuẩn bị mỗi ngày để đảm bảo **độ tươi ngon và chất lượng tốt nhất** cho khách hàng. 🎂🍓

🎉 **Đặt hàng ngay hôm nay** để thưởng thức những hương vị đặc biệt và **nhận ưu đãi hấp dẫn trong tuần ra mắt**. Đừng bỏ lỡ cơ hội trải nghiệm những chiếc bánh tuyệt vời dành riêng cho bạn và những người thân yêu! 💝🍩
.</p>`;

  return (
    <div className="relative space-y-10 pb-24 overflow-hidden">
      {/* Global floating stickers */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="hidden md:flex home-sticker absolute top-[180px] left-[3%] w-14 h-14 rounded-2xl bg-primary/10 text-primary items-center justify-center shadow-sm">
          <span className="material-icons">cake</span>
        </div>
        <div className="hidden md:flex home-sticker-reverse absolute top-[520px] right-[6%] w-12 h-12 rounded-full bg-white border border-primary/15 text-primary items-center justify-center shadow-sm">
          <span className="material-icons text-[20px]">celebration</span>
        </div>
        <div className="hidden lg:flex home-sticker-delayed absolute top-[980px] left-[7%] w-12 h-12 rounded-xl bg-primary/10 text-primary items-center justify-center shadow-sm">
          <span className="material-icons text-[20px]">cookie</span>
        </div>
        <div className="hidden lg:flex home-sticker absolute top-[1260px] right-[10%] w-14 h-14 rounded-2xl bg-white border border-primary/15 text-primary items-center justify-center shadow-sm">
          <span className="material-icons">bakery_dining</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 w-full">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-primary/5 dark:bg-primary/10 border border-primary/10 mx-6 mt-12">
          {/* fixed height ensures banners stay uniform regardless of overlay content */}
          <div className="relative flex items-stretch h-[400px] md:h-[500px]">
            {/* Banner Background */}
            <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden">
              {banners.length > 0 ? (
                <div className="relative w-full h-full" onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
                  {banners.map((b, idx) => (
                    <a
                      key={b.Id || idx}
                      href={b.Link || '/shop'}
                      className={`absolute inset-0 transition-all duration-700 ease-in-out ${idx === bannerIndex ? 'opacity-100 z-20' : 'opacity-0 z-10'}`}
                    >
                      <img src={safeBannerSrc(b.ImageUrl)} alt={b.Title || ''} className="w-full h-full object-cover category-image" />
                    </a>
                  ))}

                  {/* Carousel Controls */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-8 flex items-center gap-2 z-20">
                    {banners.map((_, idx) => (
                      <button key={idx} onClick={() => setBannerIndex(idx)} aria-label={`Go to banner ${idx + 1}`} className={`w-2.5 h-2.5 rounded-full transition-all ${idx === bannerIndex ? 'bg-primary scale-125' : 'bg-white/50 hover:bg-white/70'}`} />
                    ))}
                  </div>

                  <button aria-label="Previous banner" onClick={() => setBannerIndex(i => (i - 1 + banners.length) % banners.length)} className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow flex items-center justify-center">‹</button>
                  <button aria-label="Next banner" onClick={() => setBannerIndex(i => (i + 1) % banners.length)} className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white shadow flex items-center justify-center">›</button>
                </div>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-primary/40 rounded-[2.5rem]" />
              )}
            </div>

            {/* Left Overlay Card */}
            <div className={`relative z-30 w-full md:w-2/5 p-8 md:p-16 flex flex-col justify-center ${banners.length > 0 ? 'pointer-events-none' : ''}`}>
              {banners.length > 0 ? null : (
                <div>
                  <div className="text-xs uppercase font-black text-white bg-white/20 backdrop-blur inline-block rounded-full px-3 py-1 mb-6">Premium Bakery Since 2012</div>
                  <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter text-white">Hero được quản lý bởi Admin</h2>
                  <p className="text-white/80 mb-8 text-lg max-w-sm">Trang chủ sử dụng ảnh banner do quản trị viên tải lên. Vui lòng thêm banner để hiển thị.</p>
                  <div className="flex gap-4">
                    <Link to="/admin/banners" className="px-8 py-3 bg-white text-primary rounded-full font-black shadow-lg hover:bg-slate-100 transition-all">Thêm banner</Link>
                    <Link to="/shop" className="px-8 py-3 border-2 border-white text-white rounded-full font-bold hover:bg-white/10 transition-all">Mua sắm</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-xl">
        
            <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter">Danh mục đặc sắc</h2>
           
            <p className="text-slate-500">Chúng tôi tự hào mang đến đa dạng các loại bánh ngọt phù hợp cho mọi dịp đặc biệt của bạn.</p>
          </div>
          <Link to="/shop" className="group flex items-center gap-2 font-black text-primary uppercase tracking-widest text-sm">
            Xem tất cả <span className="material-icons group-hover:translate-x-2 transition-transform">arrow_forward</span>
          </Link>
        </div>
        <div className="overflow-hidden relative mx-auto max-w-[1000px] md:max-w-[1160px]">
          <button
            onClick={() => scrollCategories(-1)}
            aria-label="Previous categories"
            className="hidden md:flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white shadow hover:bg-primary/90 text-primary"
          >
            <span className="material-icons">chevron_left</span>
          </button>
          <button
            onClick={() => scrollCategories(1)}
            aria-label="Next categories"
            className="hidden md:flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white shadow hover:bg-primary/90 text-primary"
          >
            <span className="material-icons">chevron_right</span>
          </button>
          <div ref={categoriesRef} className="flex gap-6 overflow-x-auto custom-scrollbar snap-x snap-mandatory pb-0 -mx-6 px-6">
            {(categories.length ? categories : [
              { name: 'Bánh kem', image: '/images/products/1-2-480x720.jpg' },
              { name: 'Bánh quy', image: '/images/products/1-2-480x720.jpg' },
              { name: 'Bánh mì', image: '/images/products/1-2-480x720.jpg' }
            ]).map((cat: any) => (
              <Link key={cat.name} to={`/shop?category=${encodeURIComponent(String(cat.name || ''))}`} className="group block text-center snap-start w-[240px] md:w-[280px] flex-none">
                <div className="aspect-[3/2] rounded-[1.5rem] overflow-hidden mb-4 soft-shadow relative">
                  <OptimizedImage src={cat.image || '/images/products/1-2-480x720.jpg'} alt={cat.name} className="category-image transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-primary px-4 py-1.5 rounded-full font-bold text-sm">Khám phá</span>
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-black group-hover:text-primary transition-colors tracking-tight">{cat.name}</h3>
                <p className="text-slate-400 text-sm font-medium">{products.filter(p => p.category === cat.name).length} sản phẩm</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-5 opacity-80">
          <span className="home-sticker inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary">
            <span className="material-icons text-[18px]">favorite</span>
          </span>
          <span className="home-sticker-delayed inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary">
            <span className="material-icons text-[18px]">cake</span>
          </span>
          <span className="home-sticker-reverse inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary">
            <span className="material-icons text-[18px]">local_cafe</span>
          </span>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="relative z-10 bg-slate-50 dark:bg-slate-900/30 py-10 border-y border-primary/5 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="home-sticker absolute top-16 left-[8%] w-20 h-20 rounded-full bg-primary/5" />
          <div className="home-sticker-delayed absolute bottom-12 right-[12%] w-24 h-24 rounded-full bg-primary/5" />
        </div>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] mb-4 block">Our Favorites</span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter">Sản phẩm bán chạy</h2>
          </div>
          <div className="relative">
            <button
              aria-label="Previous bestsellers"
              onClick={() => setBestPage(p => Math.max(0, p - 1))}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow hover:bg-primary/90 text-primary hidden md:flex items-center justify-center"
            >
              <span className="material-icons">chevron_left</span>
            </button>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {displayedBestsellers.length === 0 ? (
                <div className="col-span-2 md:col-span-4 text-center text-slate-500">Không có sản phẩm bán chạy để hiển thị.</div>
              ) : (
                displayedBestsellers.map(product => (
                  <div key={product.id} className="group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden soft-shadow border border-primary/5 transition-all hover:border-primary/20">
                      <div className="relative aspect-square overflow-hidden group/img">
                        <OptimizedImage src={product.image} alt={product.name} className="category-image group-hover/img:scale-110 transition-transform duration-700" />
                        <div className="absolute top-4 left-4">
                          <span className="bg-primary text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">Bán chạy</span>
                        </div>
                        {toggleFavorite ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const added = toggleFavorite(product.id);
                              alert(added ? 'Đã thêm vào yêu thích' : 'Đã bỏ khỏi yêu thích');
                            }}
                            className="absolute top-4 right-4 w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md text-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary hover:text-white transition-all z-10"
                            title="Yêu thích"
                          >
                            <span className="material-icons text-[20px]">{favoriteIds.includes(String(product.id)) ? 'favorite' : 'favorite_border'}</span>
                          </button>
                        ) : null}
                        {addToCart && (
                          <button 
                            data-ripple
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); addToCart(product, 1); }}
                            className="click-transition absolute bottom-4 right-4 w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md text-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary hover:text-white transition-all transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 z-10"
                            title="Thêm vào giỏ hàng"
                          >
                            <span className="material-icons text-[20px]">add_shopping_cart</span>
                          </button>
                        )}
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors truncate">{product.name}</h3>
                      {(product as any).promoPrice != null && Number((product as any).promoPrice) < Number(product.price || 0) ? (
                        <div>
                          <p className="text-xs text-slate-400 line-through">{Number(product.price || 0).toLocaleString('vi-VN')}₫</p>
                          <p className="text-primary font-black">{Number((product as any).promoPrice).toLocaleString('vi-VN')}₫</p>
                          <p className="text-[10px] text-emerald-600 font-bold">Mã {(product as any).promoCode}</p>
                        </div>
                      ) : (
                        <p className="text-primary font-black">{product.price.toLocaleString('vi-VN')}₫</p>
                      )}
                      <Link to={`/product/${product.id}`} className="mt-4 w-full py-3 border border-primary/10 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-primary hover:text-white hover:border-primary transition-all flex items-center justify-center gap-2">
                        Xem ngay
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              aria-label="Next bestsellers"
              onClick={() => setBestPage(p => Math.min(bestPages - 1, p + 1))}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow hover:bg-primary/90 text-primary hidden md:flex items-center justify-center"
            >
              <span className="material-icons">chevron_right</span>
            </button>

            {/* Pagination indicators */}
            {bestPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {Array.from({ length: bestPages }).map((_, idx) => (
                  <button key={idx} onClick={() => setBestPage(idx)} className={`w-2.5 h-2.5 rounded-full ${idx === bestPage ? 'bg-primary' : 'bg-white/60'}`} aria-label={`Go to page ${idx + 1}`} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
          {[
            { icon: 'local_shipping', title: 'Giao hàng tận nơi', desc: 'Bánh được đóng gói cẩn thận và giao tận cửa trong ngày.' },
            { icon: 'eco', title: 'Nguyên liệu hữu cơ', desc: 'Chúng tôi chỉ sử dụng nguyên liệu hữu cơ tươi ngon 100%.' },
            { icon: 'auto_awesome', title: 'Thiết kế yêu cầu', desc: 'Hiện thực hóa ý tưởng của bạn với nghệ nhân bánh chuyên nghiệp.' }
          ].map(feature => (
            <div key={feature.title} className="group">
              <div className="w-20 h-20 bg-primary/5 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 group-hover:rotate-6 shadow-sm">
                <span className="material-icons text-4xl">{feature.icon}</span>
              </div>
              <h3 className="font-black text-2xl mb-4 tracking-tight">{feature.title}</h3>
              <p className="text-slate-500 leading-relaxed text-sm px-4">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two-column promo (video left, description right) */}
      <TwoColumnPromo
        videoSrc={PROMO_VIDEO}
        title={PROMO_TITLE}
        content={PROMO_CONTENT}
      />

      {/* Newsletter */}
      <section className="container mx-auto px-6">
        <div className="relative rounded-[3rem] overflow-hidden bg-primary p-12 md:p-24 text-center text-white soft-shadow">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter italic">Nhận ưu đãi ngọt ngào</h2>
            <p className="text-primary-100 mb-12 text-lg text-white/80">Đăng ký bản tin để nhận thông tin về các mẫu bánh mới và mã giảm giá 10% cho đơn hàng đầu tiên.</p>
            <div className="flex flex-col sm:flex-row gap-4 bg-white/10 p-2 rounded-3xl backdrop-blur-md">
              <input
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-transparent border-none px-6 py-4 text-white placeholder:text-white/50 focus:ring-0 text-lg"
                placeholder="Email của bạn..."
                type="email"
              />
              <button onClick={handleNewsletterSubscribe} disabled={newsletterLoading} className="bg-white text-primary px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-50 transition-colors shadow-xl disabled:opacity-60">
                {newsletterLoading ? 'Đang xử lý...' : 'Đăng ký ngay'}
              </button>
            </div>
            {newsletterMessage ? (
              <p className="mt-4 text-sm font-semibold text-white">{newsletterMessage}</p>
            ) : null}
          </div>
          {/* Decorative icons */}
          <span className="material-icons absolute top-10 left-10 text-[100px] opacity-10 rotate-12">cake</span>
          <span className="material-icons absolute bottom-10 right-10 text-[120px] opacity-10 -rotate-12">cookie</span>
          <span className="material-icons absolute top-40 right-20 text-[60px] opacity-10 rotate-45">bakery_dining</span>
        </div>
      </section>
    </div>
  );
};

export default Home;
