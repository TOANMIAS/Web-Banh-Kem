/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/ProductDetail.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { fetchProducts, fetchVariants, fetchProductImages, fetchProductReviews, submitProductReview, fetchProductIngredients } from '../services/api';

// Mô tả: Trang chi tiết sản phẩm, gallery, biến thể, đánh giá và thêm vào giỏ
const ProductDetail: React.FC<{ addToCart: (p: Product, q: number, s?: string) => void; toggleFavorite?: (productId: string | number) => boolean }> = ({ addToCart, toggleFavorite }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [variants, setVariants] = useState<any[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [mainIndex, setMainIndex] = useState(0);
  const [reviews, setReviews] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [newRating, setNewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [newComment, setNewComment] = useState<string>('');
  const [related, setRelated] = useState<Product[]>([]);
  
  const relatedRef = useRef<HTMLDivElement | null>(null);

  // Lightbox and thumbnail carousel
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const thumbsRef = useRef<HTMLDivElement | null>(null);
  
  const [activeTab, setActiveTab] = useState<'desc'|'info'>('desc');
  const [expandSummary, setExpandSummary] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!id) return;
    try {
      const raw = localStorage.getItem('sweet_cake_favorites');
      const parsed = raw ? JSON.parse(raw) : [];
      const favoriteIds = Array.isArray(parsed) ? parsed.map(value => String(value)) : [];
      setIsFavorite(favoriteIds.includes(String(id)));
    } catch (_error) {
      setIsFavorite(false);
    }
  }, [id]);

  const calcPromoPrice = (basePrice: number) => {
    const promoType = (product as any)?.promoType;
    const promoValue = Number((product as any)?.promoValue || 0);
    if (!promoType || promoValue <= 0 || basePrice <= 0) return null;
    let discount = 0;
    if (promoType === 'percent') {
      discount = (promoValue * basePrice) / 100;
    } else {
      discount = promoValue;
    }
    if (discount > basePrice) discount = basePrice;
    return Number((basePrice - discount).toFixed(2));
  };

  const excerpt = (text?: string | null, len = 220) => {
    if (!text) return '';
    if (text.length <= len) return text;
    // try to cut at last space before len
    const trimmed = text.slice(0, len);
    const lastSpace = Math.max(trimmed.lastIndexOf(' '), trimmed.lastIndexOf('\n'));
    return (lastSpace > 40 ? trimmed.slice(0, lastSpace) : trimmed).trim() + '...';
  };

  const renderWithBreaks = (text?: string | null) => {
    if (!text) return null;
    return text.split(/\r?\n+/).map((line, i) => line.trim() ? <p key={i} className="mb-2">{line}</p> : <br key={i} />);
  };

  const renderRich = (text?: string | null) => {
    if (!text) return null;
    const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
    return blocks.map((blk, bi) => {
      const lines = blk.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const isList = lines.every(l => /^[\u2022\-\*]\s+/.test(l));
      if (isList) {
        return (
          <ul key={bi} className="list-disc ml-6 mb-4 text-slate-700">
            {lines.map((l, li) => <li key={li} className="mb-2">{l.replace(/^[\u2022\-\*]\s+/, '')}</li>)}
          </ul>
        );
      }
      return (
        <div key={bi} className="mb-4 text-slate-700">
          {lines.map((l, i) => <p key={i} className="mb-2">{l}</p>)}
        </div>
      );
    });
  };

  const safeSrc = (s?: string | null) => {
    if (!s) return '/images/products/1-2-480x720.jpg';
    const trimmed = s.trim();
    if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/')) return trimmed;
    // numeric placeholders like "600x400" or short tokens aren't valid URLs — fallback
    if (/^\d+x\d+$/.test(trimmed) || /^\d+$/.test(trimmed) || trimmed.includes('?text=')) return '/images/products/1-2-480x720.jpg';
    // otherwise try relative path
    return trimmed;
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const products = await fetchProducts();
      if (!mounted) return;
      const found = products.find(p => String(p.id) === String(id));
      setProduct(found || null);
      // load product images (prefer included images, otherwise call images endpoint)
      try {
        let imgs: string[] = [];
        if (found && (found as any).images && Array.isArray((found as any).images) && (found as any).images.length > 0) {
          imgs = (found as any).images;
        } else if (found) {
          const remoteImgs = await fetchProductImages(found.id as any);
          if (Array.isArray(remoteImgs) && remoteImgs.length > 0) imgs = remoteImgs.map((r: any) => {
            if (typeof r === 'string') return r;
            return r.url || r.image || r.ImageUrl || r.imageUrl || '';
          }).filter(Boolean);
        }
        if (imgs.length > 0) {
          setGallery(imgs);
          setMainIndex(0);
        }
      } catch (err) {
        console.error('Load product images failed', err);
      }
      // also load variants for this product
      try {
        const v = await fetchVariants(id as any);
        if (!mounted) return;
        setVariants(v || []);
        if ((v || []).length > 0) {
          // pick first variant as default selection (ensure numeric id)
          setSelectedVariantId(Number(v[0].Id));
          setSelectedSize(String(v[0].Size || ''));
        }
      } catch (err) {
        // ignore variant load errors
        console.error('Load variants failed', err);
      }
      // load reviews
      try {
        const r = await fetchProductReviews(id as any);
        if (!mounted) return;
        setReviews(r || []);
      } catch (err) {
        console.error('Load reviews failed', err);
      }
      // load ingredients
      try {
        const ing = await fetchProductIngredients(id as any);
        if (!mounted) return;
        setIngredients(ing || []);
      } catch (err) {
        console.error('Load ingredients failed', err);
      }
      // load related products (same category)
      try {
        const all = await fetchProducts();
        if (!mounted) return;
        const foundCategory = (found as any)?.category;
        if (foundCategory) {
          const rel = (all || []).filter(p => p.id !== (found && found.id) && p.category === foundCategory).slice(0, 6);
          setRelated(rel);
        }
      } catch (err) {
        console.error('Load related products failed', err);
      }
      setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, [id]);

  // Keyboard navigation and lightbox helpers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight') setMainIndex(i => Math.min(i + 1, (gallery && gallery.length ? gallery.length - 1 : 0)));
      if (e.key === 'ArrowLeft') setMainIndex(i => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLightboxOpen, gallery]);

  const openLightbox = (idx = 0) => {
    setMainIndex(idx);
    setIsLightboxOpen(true);
    setZoom(1);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setZoom(1);
  };

  const availableStock = (() => {
    const selId = Number(selectedVariantId);
    const variant = variants.find(v => Number(v.Id) === selId);
    if (variant && (variant.Stock != null)) return Number(variant.Stock);
    return (product as any)?.stock != null ? Number((product as any).stock) : 0;
  })();

  const thumbPrev = () => {
    if (!thumbsRef.current) return;
    thumbsRef.current.scrollBy({ left: -240, behavior: 'smooth' });
  };

  const thumbNext = () => {
    if (!thumbsRef.current) return;
    thumbsRef.current.scrollBy({ left: 240, behavior: 'smooth' });
  };

  const handleBuyNow = () => {
    if (!product || availableStock <= 0) return;
    const selectedVariant = variants.find(v => Number(v.Id) === Number(selectedVariantId));
    const qty = Math.min(quantity, availableStock || quantity);
    const selectedPrice = selectedVariant ? Number(selectedVariant.Price || product.price || 0) : Number(product.price || 0);

    const buyNowItem = {
      productId: Number(product.id),
      variantId: selectedVariant ? Number(selectedVariant.Id) : null,
      quantity: qty,
      price: selectedPrice,
      productName: product.name,
      image: product.image,
      product: {
        ...product,
        price: selectedPrice,
      },
    };

    navigate('/checkout', { state: { buyNowItems: [buyNowItem] } });
  };

  if (loading) return <div className="p-20 text-center">Đang tải sản phẩm...</div>;
  if (!product) return <div className="p-20 text-center">Sản phẩm không tồn tại</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8">
        <Link to="/" className="hover:text-primary">Trang chủ</Link>
        <span className="material-icons text-xs">chevron_right</span>
        <Link to="/shop" className="hover:text-primary">Cửa hàng</Link>
        <span className="material-icons text-xs">chevron_right</span>
        <span className="text-primary font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-50 border border-primary/5">
            <div className="w-full h-[560px] sm:h-[520px] md:h-[560px] lg:h-[640px] overflow-hidden">
              <img onClick={() => openLightbox(mainIndex)} src={safeSrc(gallery.length > 0 ? gallery[mainIndex] : product.image)} alt={product.name} className="w-full h-full object-cover cursor-zoom-in" />
            </div>
            <button onClick={() => setMainIndex(i => Math.max(0, i - 1))} className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center">
              <span className="material-icons text-sm">chevron_left</span>
            </button>
            <button onClick={() => setMainIndex(i => Math.min(i + 1, (gallery && gallery.length ? gallery.length - 1 : 0)))} className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center">
              <span className="material-icons text-sm">chevron_right</span>
            </button>
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm uppercase tracking-widest">
              Bán chạy nhất
            </div>
          </div>
          <div className="mt-4 flex items-center justify-start gap-3">
            <button onClick={thumbPrev} className="hidden sm:inline-block w-8 h-8 rounded-full bg-white shadow flex items-center justify-center mr-2"><span className="material-icons text-sm">chevron_left</span></button>
            <div ref={thumbsRef} className="flex items-center gap-3 overflow-x-auto pb-2" style={{ scrollBehavior: 'smooth' }}>
              {(gallery && gallery.length > 0 ? gallery : [product.image]).map((src, idx) => (
                <button
                  key={idx}
                  onClick={() => setMainIndex(idx)}
                  className={`flex-shrink-0 w-28 h-20 rounded-md overflow-hidden border transition-all ${idx === mainIndex ? 'ring-2 ring-primary/30 border-primary' : 'border-primary/10 hover:border-primary/40'}`}
                  aria-label={`Thumbnail ${idx + 1}`}
                >
                  <img src={safeSrc(src || product.image)} alt={`thumb-${idx}`} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = safeSrc(product.image); }} />
                </button>
              ))}
            </div>
            <button onClick={thumbNext} className="hidden sm:inline-block w-8 h-8 rounded-full bg-white shadow flex items-center justify-center ml-2"><span className="material-icons text-sm">chevron_right</span></button>
          </div>

          <div className="mt-8">
            <div className="flex items-end gap-6 border-b border-primary/10 mb-6">
              <button onClick={() => setActiveTab('desc')} className={`pb-3 -mb-[1px] ${activeTab === 'desc' ? 'text-primary font-semibold border-b-4 border-orange-400' : 'text-slate-600'}`}>
                Mô tả
              </button>
              <button onClick={() => setActiveTab('info')} className={`pb-3 -mb-[1px] ${activeTab === 'info' ? 'text-primary font-semibold border-b-4 border-orange-400' : 'text-slate-600'}`}>
                Thông tin bổ sung
              </button>
            </div>

            <div className="prose max-w-none text-slate-700">
              {activeTab === 'desc' ? (
                <div className="max-w-none">
                  {renderRich(product.description)}
                </div>
              ) : (
                <div className="bg-white rounded-lg p-6 border border-primary/5">
                  <div className="text-sm text-slate-700 space-y-3">
                    <p><strong>Bảo quản:</strong> {product.storage || 'Bảo quản lạnh trước khi dùng.'}</p>
                    <p><strong>Phụ kiện:</strong> {product.accessories || 'Dao cắt, đĩa và muỗng (tùy chọn).'}</p>
                    <p><strong>Phân loại:</strong> {product.category || ''}</p>
                    {product.shortDescription ? <p><strong>Tóm tắt:</strong> {excerpt(product.shortDescription, 300)}</p> : null}
                    {ingredients.length > 0 ? (
                      <div>
                        <p><strong>Nguyên liệu:</strong></p>
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                          {ingredients.map((it: any) => (
                            <li key={`${it.IngredientId}-${it.Id}`}>
                              {it.IngredientName}
                              {it.Quantity != null ? ` - ${Number(it.Quantity)} ${it.Unit || ''}`.trim() : (it.Unit ? ` (${it.Unit})` : '')}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-bold mb-3">Đánh giá khách hàng ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <div className="text-sm text-slate-500">Chưa có đánh giá nào.</div>
            ) : (
              <div className="space-y-4">
                {reviews.map(r => (
                  <div key={r.Id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold">{r.Username || 'Khách hàng'}</div>
                      <div className="text-sm text-slate-500">{new Date(r.CreatedDate).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center gap-2 mb-2 text-amber-500">{[...Array(5)].map((_, i) => <span key={i} className="material-icons text-sm">star</span>)}</div>
                    <div className="text-slate-700">{r.Comment}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 p-4 border rounded-lg bg-white">
              <h4 className="font-bold mb-2">Viết đánh giá</h4>
              <div className="mb-3">
                <label className="text-sm font-semibold mb-2 block">Đánh giá</label>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    {[1,2,3,4,5].map(n => {
                      const filled = (hoverRating ?? newRating) >= n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onMouseEnter={() => setHoverRating(n)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setNewRating(n)}
                          aria-label={`${n} sao`}
                          className={`text-2xl transition-colors focus:outline-none ${filled ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'}`}
                        >
                          <span className="material-icons">{filled ? 'star' : 'star_border'}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-sm text-slate-500">{(hoverRating ?? newRating)} / 5</div>
                </div>

                <textarea value={newComment} onChange={e => setNewComment(e.target.value)} className="w-full border border-primary/10 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/20" rows={5} placeholder="Viết nhận xét của bạn..." />
              </div>

              <div className="text-right">
                <button onClick={async () => {
                  try {
                    await submitProductReview(product.id as any, { rating: newRating, comment: newComment });
                    // refresh reviews
                    const refreshed = await fetchProductReviews(product.id as any);
                    setReviews(refreshed || []);
                    setNewComment('');
                    setNewRating(5);
                    alert('Cảm ơn đánh giá của bạn!');
                  } catch (err) {
                    console.error('Submit review failed', err);
                    alert('Gửi đánh giá thất bại');
                  }
                }} className="bg-pink-500 hover:bg-pink-600 text-white px-5 py-2 rounded-full shadow">Gửi đánh giá</button>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-bold mb-3">Sản phẩm cùng danh mục</h3>
              <div className="relative">
                <button
                  onClick={() => relatedRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                  className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center"
                  aria-label="Previous"
                >
                  <span className="material-icons text-sm">chevron_left</span>
                </button>

                <div ref={relatedRef} className="flex gap-4 overflow-x-auto pb-2" style={{ scrollBehavior: 'smooth' }}>
                  {related.map(p => (
                    <Link key={p.id} to={`/product/${p.id}`} className="flex-shrink-0 w-64 border rounded-lg p-3 flex flex-col items-start gap-3 hover:shadow">
                      <img src={safeSrc(p.image)} alt={p.name} className="w-full h-40 object-cover rounded-md" />
                      <div className="font-bold text-sm">{p.name}</div>
                      {(p as any).promoPrice != null && Number((p as any).promoPrice) < Number(p.price || 0) ? (
                        <div>
                          <div className="text-xs text-slate-400 line-through">{Number(p.price || 0).toLocaleString('vi-VN')}₫</div>
                          <div className="text-primary font-bold">{Number((p as any).promoPrice).toLocaleString('vi-VN')}₫</div>
                        </div>
                      ) : (
                        <div className="text-primary font-bold">{Number(p.price || 0).toLocaleString('vi-VN')}₫</div>
                      )}
                    </Link>
                  ))}
                </div>

                <button
                  onClick={() => relatedRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                  className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center"
                  aria-label="Next"
                >
                  <span className="material-icons text-sm">chevron_right</span>
                </button>
              </div>
            </div>
          )}
          
        </div>

        {/* Info */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">
          <div>
            <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center text-primary">
                {[...Array(5)].map((_, i) => <span key={i} className="material-icons text-sm">star</span>)}
                <span className="ml-1 font-bold">4.8</span>
              </div>
              <span className="text-slate-400 text-sm">({product.reviewsCount} Đánh giá từ khách hàng)</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-primary/10 rounded-2xl p-5 space-y-4 soft-shadow">
            <div className="flex items-baseline gap-2">
              {(() => {
                const selId = Number(selectedVariantId);
                const found = variants.find(v => Number(v.Id) === selId);
                const basePrice = found ? Number(found.Price || 0) : Number(product.price || 0);
                const promoPrice = calcPromoPrice(basePrice);

                if (promoPrice != null && promoPrice < basePrice) {
                  return (
                    <>
                      <span className="text-4xl font-extrabold text-pink-600">{promoPrice.toLocaleString('vi-VN')}₫</span>
                      <span className="text-slate-400 line-through text-lg">{basePrice.toLocaleString('vi-VN')}₫</span>
                    </>
                  );
                }

                return <span className="text-4xl font-extrabold text-pink-600">{basePrice.toLocaleString('vi-VN')}₫</span>;
              })()}
            </div>

            {(product as any).promoCode ? (
              <div className="text-sm text-emerald-600 font-semibold">Giá ưu đãi khi dùng mã {(product as any).promoCode}</div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-primary/5 border border-primary/10 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Số lượng</p>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">{availableStock}</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-primary/10 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Kích thước</p>
                <p className="text-base font-bold text-slate-700 dark:text-slate-200">{selectedSize || 'Default'}</p>
              </div>
            </div>

            <div className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
              {(() => {
                const summaryText = product.shortDescription || product.description || '';
                const maxLen = 180;
                const isLong = summaryText.length > maxLen;
                const shownText = isLong && !expandSummary ? excerpt(summaryText, maxLen) : summaryText;

                return (
                  <>
                    {renderWithBreaks(shownText)}
                    {isLong ? (
                      <button
                        type="button"
                        onClick={() => setExpandSummary(prev => !prev)}
                        className="mt-1 text-primary font-bold hover:underline"
                      >
                        {expandSummary ? 'Thu gọn' : 'Xem thêm'}
                      </button>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Chọn kích thước</label>
              <div className="grid grid-cols-3 gap-3">
                {variants.length > 0 ? variants.map(v => (
                  <button
                    key={v.Id}
                    onClick={() => { setSelectedVariantId(v.Id); setSelectedSize(String(v.Size)); setQuantity(q => Math.min(q, Number(v.Stock != null ? v.Stock : q))); }}
                    className={`py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm ${
                      selectedVariantId === v.Id ? 'border-primary bg-primary/5 text-primary' : 'border-primary/10 hover:border-primary/40'
                    }`}
                  >
                    {String(v.Size)}
                  </button>
                )) : (['Nhỏ (15cm)', 'Vừa (20cm)', 'Lớn (25cm)'].map(size => (
                  <button key={size} className={`py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm ${selectedSize === size ? 'border-primary bg-primary/5 text-primary' : 'border-primary/10 hover:border-primary/40'}`}>{size}</button>
                )))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-primary/10 rounded-2xl p-4 sm:p-5 space-y-4">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Số lượng</label>
              <div className="flex items-center justify-between border border-primary/20 rounded-xl p-1 bg-slate-50 dark:bg-slate-800">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-primary/10 rounded-lg transition-colors">
                  <span className="material-icons text-sm">remove</span>
                </button>
                <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(q + 1, availableStock || q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-primary/10 rounded-lg transition-colors">
                  <span className="material-icons text-sm">add</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <button
                  onClick={handleBuyNow}
                  disabled={availableStock <= 0}
                  className={`w-full ${availableStock > 0 ? 'bg-primary hover:bg-primary-dark text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'} font-bold rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 text-sm`}
                >
                  <span className="material-icons text-[18px]">bolt</span>
                  Mua ngay
                </button>
                <button 
                  onClick={() => {
                    const selectedVariant = variants.find(v => v.Id === selectedVariantId);
                    const qty = Math.min(quantity, availableStock || quantity);
                    addToCart(product, qty, selectedVariant ? String(selectedVariant.Size) : (selectedSize || undefined));
                  }}
                  disabled={availableStock <= 0}
                  className={`w-full ${availableStock > 0 ? 'bg-pink-500 hover:bg-pink-600 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'} font-bold rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition-all shadow-lg shadow-pink-200 text-sm`}
                >
                  <span className="material-icons text-[18px]">shopping_cart</span>
                  Thêm vào giỏ
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-primary/10">
            {toggleFavorite && product ? (
              <button
                type="button"
                onClick={() => {
                  const added = toggleFavorite(product.id);
                  setIsFavorite(added);
                  alert(added ? 'Đã thêm vào yêu thích' : 'Đã bỏ khỏi yêu thích');
                }}
                className="col-span-2 w-full border border-primary/20 text-primary font-bold rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 hover:bg-primary/5 transition-all text-sm"
              >
                <span className="material-icons text-[18px]">{isFavorite ? 'favorite' : 'favorite_border'}</span>
                {isFavorite ? 'Đã lưu yêu thích' : 'Thêm vào yêu thích'}
              </button>
            ) : null}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-icons">schedule</span>
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-tighter">Nướng mới mỗi ngày</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-icons">local_shipping</span>
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-tighter">Giao hàng trong ngày</span>
            </div>
          </div>
          
        </div>
        {/* Lightbox modal */}
        {isLightboxOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => closeLightbox()}>
            <button onClick={(e) => { e.stopPropagation(); closeLightbox(); }} className="absolute top-6 right-6 z-60 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow">×</button>
            <button onClick={(e) => { e.stopPropagation(); setMainIndex(i => { const len = gallery && gallery.length ? gallery.length : 1; return (i - 1 + len) % len; }); }} className="absolute left-6 text-white z-60 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center"> <span className="material-icons">chevron_left</span> </button>
                <div className="max-w-[90vw] max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()} onWheel={(e:any) => { e.preventDefault(); const delta = e.deltaY < 0 ? 0.1 : -0.1; setZoom(z => Math.min(3, Math.max(1, +(z + delta).toFixed(2)))); }}>
              <img src={safeSrc(gallery.length > 0 ? gallery[mainIndex] : product.image)} alt={product.name} style={{ transform: `scale(${zoom})` }} className="max-w-full max-h-full object-contain transition-transform" />
            </div>
            <button onClick={(e) => { e.stopPropagation(); setMainIndex(i => { const len = gallery && gallery.length ? gallery.length : 1; return (i + 1) % len; }); }} className="absolute right-6 text-white z-60 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center"> <span className="material-icons">chevron_right</span> </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
              <button onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, +(z - 0.25).toFixed(2))); }} className="bg-white/90 w-10 h-10 rounded-full flex items-center justify-center">-</button>
              <div className="text-white font-bold">{Math.round(zoom * 100)}%</div>
              <button onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, +(z + 0.25).toFixed(2))); }} className="bg-white/90 w-10 h-10 rounded-full flex items-center justify-center">+</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
