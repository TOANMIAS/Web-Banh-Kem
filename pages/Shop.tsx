/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Shop.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { fetchProducts, fetchCategories } from '../services/api';
import OptimizedImage from '../components/OptimizedImage';

// Mô tả: Trang cửa hàng - hiển thị danh sách sản phẩm với bộ lọc và sắp xếp
const Shop: React.FC<{ addToCart?: (p: Product, q: number, s?: string) => void; toggleFavorite?: (productId: string | number) => boolean }> = ({ addToCart, toggleFavorite }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([{ name: 'Tất cả', image: null }]);
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [sortBy, setSortBy] = useState('Phổ biến');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [isLoading, setIsLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  // If navigated from a category card (e.g. Home), pre-select that category.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat && cat.trim()) {
      setActiveCategory(cat.trim());
    }
  }, [location.search]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const [fetchedProducts, fetchedCategories] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(fetchedProducts);

      // Map categories from DB and add 'Tất cả' while preserving images
      const mapped = (fetchedCategories || []).map((c: any) => ({ name: c.CategoryName, image: c.ImageUrl || c.imageUrl || null }));
      // dedupe by name
      const unique = Array.from(new Map(mapped.map((m: any) => [m.name, m])).values());
      setCategories([{ name: 'Tất cả', image: null }, ...unique]);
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

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchCategory = activeCategory === 'Tất cả' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchPrice = p.price <= maxPrice;
      return matchCategory && matchSearch && matchPrice;
    });

    if (sortBy === 'Giá: Thấp đến Cao') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'Giá: Cao đến Thấp') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'Đánh giá') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [products, activeCategory, sortBy, searchQuery, maxPrice]);

  const handleBuyNow = (product: Product) => {
    const buyNowItem = {
      productId: Number(product.id),
      variantId: null,
      quantity: 1,
      price: Number(product.price || 0),
      productName: product.name,
      image: product.image,
      product,
    };
    navigate('/checkout', { state: { buyNowItems: [buyNowItem] } });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 shrink-0 space-y-8">
          <div>
            <div className="relative group mb-8">
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border-primary/10 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all pr-12"
              />
              <span className="material-icons absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            </div>

            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Danh mục
            </h3>
            <div className="flex flex-wrap lg:flex-col gap-2">
                  {categories.map(cat => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all grow lg:grow-0 ${activeCategory === cat.name
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold'
                    : 'bg-white dark:bg-slate-900 border border-primary/5 hover:border-primary/20 text-slate-600 dark:text-slate-400'
                    }`}
                >
                  <span className="text-sm flex items-center gap-3">
                    {cat.image && <OptimizedImage src={cat.image} alt={cat.name} className="w-8 h-8 object-cover rounded-md" />}
                    <span>{cat.name}</span>
                  </span>
                  <span className="text-[10px] opacity-70 ml-2">
                    {cat.name === 'Tất cả' ? products.length : products.filter(p => p.category === cat.name).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Khoảng giá
            </h3>
            <div className="space-y-4 px-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5">
              <input
                type="range"
                className="w-full accent-primary"
                min="50000"
                max="1000000"
                step="50000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <span>0₫</span>
                <span>Dưới {maxPrice.toLocaleString('vi-VN')}₫</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <section className="flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4"></div>
              <p className="text-slate-500 font-bold">Đang tải bánh ngon...</p>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white">Cửa hàng</h2>
                  <p className="text-slate-500 text-sm mt-1">Tìm thấy {filteredProducts.length} sản phẩm phù hợp</p>
                </div>
                <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-primary/10 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-3">Sắp xếp:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent border-none text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer pr-10"
                  >
                    <option>Phổ biến</option>
                    <option>Giá: Thấp đến Cao</option>
                    <option>Giá: Cao đến Thấp</option>
                    <option>Đánh giá</option>
                  </select>
                </div>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {filteredProducts.map(product => (
                    <div key={product.id} className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden soft-shadow border border-primary/5 transition-all hover:border-primary/20">
                        <div className="relative aspect-[4/5] overflow-hidden group/img">
                          <OptimizedImage src={product.image} alt={product.name} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-700" />
                          <div className="absolute top-4 left-4 flex flex-col gap-2">
                            {product.isBestSeller && <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-primary uppercase tracking-widest shadow-sm">Bán chạy</span>}
                            {product.isNew && <span className="bg-primary/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest shadow-sm">Mới</span>}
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
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`material-icons text-[14px] ${i < Math.floor(product.rating || 5) ? 'text-primary' : 'text-slate-200'}`}>star</span>
                          ))}
                          <span className="text-[10px] text-slate-400 font-bold ml-1">{product.rating || 5} / 5</span>
                        </div>
                        <Link to={`/product/${product.id}`}>
                          <h3 className="text-lg font-bold mb-1 hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                        </Link>
                        <p className="text-slate-500 text-xs mb-6 line-clamp-2 min-h-[2.5rem]">{product.description}</p>
                        <div className="flex items-end justify-between gap-3 pt-4 border-t border-slate-50 dark:border-slate-800">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Giá chỉ từ</span>
                            {(product as any).promoPrice != null && Number((product as any).promoPrice) < Number(product.price || 0) ? (
                              <>
                                <span className="text-xs text-slate-400 line-through">{Number(product.price || 0).toLocaleString('vi-VN')}₫</span>
                                <span className="text-xl font-black text-primary">{Number((product as any).promoPrice).toLocaleString('vi-VN')}₫</span>
                                <span className="text-[10px] text-emerald-600 font-bold">Dùng mã {(product as any).promoCode}</span>
                              </>
                            ) : (
                              <span className="text-xl font-black text-primary">{product.price.toLocaleString('vi-VN')}₫</span>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              data-ripple
                              onClick={() => handleBuyNow(product)}
                              className="click-transition bg-primary hover:bg-primary-dark text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary/20"
                            >
                              Mua ngay
                            </button>
                            <Link to={`/product/${product.id}`} className="border border-primary/20 text-primary text-xs font-bold px-4 py-2 rounded-xl text-center hover:bg-primary/5 transition-all">
                              Xem chi tiết
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-20 text-center border-2 border-dashed border-primary/10">
                  <span className="material-icons text-7xl text-primary/20 mb-6">search_off</span>
                  <h3 className="text-2xl font-bold mb-2">Không tìm thấy sản phẩm</h3>
                  <p className="text-slate-500 max-w-sm mx-auto">Vui lòng thử lại với các tiêu chí lọc khác hoặc tìm tên sản phẩm khác.</p>
                  <button
                    onClick={() => { setActiveCategory('Tất cả'); setSearchQuery(''); setMaxPrice(1000000); }}
                    className="mt-8 text-primary font-bold hover:underline"
                  >
                    Xóa tất cả bộ lọc
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default Shop;
