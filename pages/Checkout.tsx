/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Checkout.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CartItem, User } from '../types';
import { validatePromotionCode, createOrder, fetchCart, clearCart } from '../services/api';

const Checkout: React.FC<{ cart: CartItem[]; onCheckout: (opts?: { clearCart?: boolean }) => void; user?: User }> = ({ cart, onCheckout, user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BANK_TRANSFER'>('COD');
  const [serverCart, setServerCart] = useState<any>(null);
  const [loading, setLoading] = useState(Boolean(user && user.id));
  const [showQrModal, setShowQrModal] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | number | null>(null);

  const buyNowItems = (location.state as any)?.buyNowItems;
  const isBuyNowFlow = Array.isArray(buyNowItems) && buyNowItems.length > 0;

  useEffect(() => {
    if (user && user.id) {
      setLoading(true);
      fetchCart(user.id)
        .then(data => {
          setServerCart(data);
          setEmail(user.email || '');
          setName(user.name || '');
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch server cart:', err);
          setLoading(false);
        });
    } else {
      setServerCart(null);
      setLoading(false);
    }
  }, [user]);

  // Use server cart if user is logged in, otherwise use local cart
  const serverCartItems = serverCart && Array.isArray(serverCart.items) ? serverCart.items : [];
  const useServerCart = Boolean(user && user.id && serverCartItems.length > 0);
  const displayCart = isBuyNowFlow ? buyNowItems : (useServerCart ? serverCartItems : cart);

  const subtotal = displayCart.reduce((sum, item) => {
    // Handle both server cart items (with 'price') and local cart items (with 'product.price')
    const price = item.price || (item.product && item.product.price) || 0;
    const qty = item.quantity || 0;
    return sum + (price * qty);
  }, 0);
  const shipping = subtotal > 500000 ? 0 : 30000;

  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState<any>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const total = Math.max(0, subtotal + shipping - (promoResult?.discount || 0));
  const bankAccountName = ((import.meta as any)?.env?.VITE_BANK_ACCOUNT_NAME || 'PHAM HUYNH BAO TOAN').trim();
  const bankAccountNumber = ((import.meta as any)?.env?.VITE_BANK_ACCOUNT_NUMBER || '103210564101').trim();
  const bankName = ((import.meta as any)?.env?.VITE_BANK_NAME || 'Vietcombank').trim();
  const bankCode = ((import.meta as any)?.env?.VITE_BANK_CODE || 'VCB').trim();
  const transferContent = `DH ${submittedOrderId || 'tam'} ${phone || user?.id || 'khach'}`;
  const qrImageUrl = `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(bankAccountNumber)}-compact2.png?amount=${encodeURIComponent(String(Math.round(total)))}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(bankAccountName)}`;

  const getItemName = (item: any) => item.productName || item.product?.name || 'Sản phẩm';
  const getItemImage = (item: any) => item.image || item.product?.image || 'https://via.placeholder.com/200';
  const getItemPrice = (item: any) => Number(item.price || item.product?.price || 0);

  const handlePlaceOrder = () => {
    if (displayCart.length === 0) return;
    if (!user || !user.id) {
      alert('Vui lòng đăng nhập hoặc đăng ký để thanh toán.');
      navigate('/login', { state: { redirectTo: '/checkout', buyNowItems: isBuyNowFlow ? buyNowItems : undefined } });
      return;
    }
    setIsSubmitting(true);
    (async () => {
      try {
        // Build payload and call backend to create order (server will decrement stock)
        const items = displayCart.map(it => ({
          productId: Number(it.productId || (it.product && it.product.id)),
          variantId: it.variantId || null,
          quantity: it.quantity,
          price: it.price || (it.product && it.product.price) || 0,
          productName: it.productName || (it.product && it.product.name)
        }));
        
        const payload = {
          customerName: name || (user && user.name) || undefined,
          email: email || (user && user.email) || undefined,
          phone: phone || undefined,
          address: address || undefined,
          userId: user && user.id ? user.id : undefined,
          items,
          total,
          paymentMethod,
          promotionCode: promoResult && promoResult.valid && promoCode ? String(promoCode).trim().toUpperCase() : null,
          promotionDiscount: promoResult && promoResult.valid ? Number(promoResult.discount || 0) : 0
        };

        const res = await createOrder(payload);
        if (res && res.id) {
          // Clear server cart if user is logged in
          if (!isBuyNowFlow && user && user.id && serverCart && serverCart.cartId) {
            try {
              await clearCart(serverCart.cartId);
            } catch (e) {
              console.warn('Failed to clear server cart:', e);
            }
          }
          onCheckout({ clearCart: !isBuyNowFlow });
          setIsSubmitting(false);
          if (paymentMethod === 'BANK_TRANSFER') {
            setSubmittedOrderId(res.id);
            setShowQrModal(true);
          } else {
            alert('Đặt hàng thành công! Mã đơn: ' + res.id);
            navigate('/orders');
          }
          // notify other parts of the app to reload orders
          try { window.dispatchEvent(new Event('orders:updated')); } catch (e) {}
        } else {
          throw new Error('Order creation failed');
        }
      } catch (err) {
        console.error('Place order failed', err);
        setIsSubmitting(false);
        alert(err && err.message ? err.message : 'Đặt hàng thất bại, thử lại sau.');
      }
    })();
  };

  const handleApplyCode = async () => {
    if (!promoCode) return alert('Nhập mã giảm giá');
    const normalizedCode = String(promoCode).trim().toUpperCase();
    if (!normalizedCode) return alert('Nhập mã giảm giá');
    setApplyingPromo(true);
    try {
      const items = displayCart.map(it => ({
        productId: Number(it.productId || (it.product && it.product.id)),
        variantId: it.variantId || null,
        quantity: it.quantity,
        price: it.price || (it.product && it.product.price) || 0
      }));
      const res = await validatePromotionCode(normalizedCode, items, {
        email: email || (user && user.email) || undefined,
        userId: user && user.id ? Number(user.id) : undefined,
      });
      setPromoCode(normalizedCode);
      setPromoResult(res);
      if (res && res.valid) {
        alert(`Áp dụng thành công - Giảm ${res.discount.toLocaleString('vi-VN')}₫`);
      } else {
        alert(res.reason || 'Mã không hợp lệ');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi khi kiểm tra mã giảm giá');
    } finally {
      setApplyingPromo(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <span className="material-icons text-6xl text-slate-300 animate-spin mb-6">shopping_cart</span>
        <p className="text-slate-500">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  if (displayCart.length === 0 && !isSubmitting) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <span className="material-icons text-7xl text-primary/20 mb-6">shopping_basket</span>
        <h2 className="text-3xl font-bold mb-4">Giỏ hàng đang trống</h2>
        <p className="text-slate-500 mb-10">Vui lòng quay lại cửa hàng để chọn bánh nhé!</p>
        <Link to="/shop" className="bg-primary text-white px-10 py-4 rounded-xl font-bold shadow-lg shadow-primary/20">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <>
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-10">Thanh toán đơn hàng</h1>
      <div className="flex flex-col lg:flex-row gap-12">
        <div className="flex-1 space-y-10">
          <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl soft-shadow border border-primary/5">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">1</span>
              <h2 className="text-2xl font-bold">Thông tin nhận hàng</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Họ và tên</label>
                <input value={name} onChange={e=>setName(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20" placeholder="Nguyễn Văn A" type="text" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Email</label>
                <input value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20" placeholder="yourname@gmail.com" type="email" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Số điện thoại</label>
                <input value={phone} onChange={e=>setPhone(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20" placeholder="090 123 4567" type="tel" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Địa chỉ giao hàng</label>
                <textarea value={address} onChange={e=>setAddress(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 min-h-[100px]" placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."></textarea>
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl soft-shadow border border-primary/5">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">2</span>
              <h2 className="text-2xl font-bold">Phương thức thanh toán</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-center p-5 bg-primary/5 border-2 border-primary rounded-2xl cursor-pointer transition-all group">
                <input
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  name="payment"
                  type="radio"
                  className="w-5 h-5 text-primary focus:ring-primary border-primary/20"
                />
                <div className="ml-4 flex-1 flex justify-between items-center">
                  <div>
                    <span className="font-bold block">Thanh toán khi nhận hàng (COD)</span>
                    <span className="text-xs text-slate-500">Thanh toán tiền mặt khi bánh được giao đến</span>
                  </div>
                  <span className="material-icons text-primary text-3xl">local_shipping</span>
                </div>
              </label>
              <label className={`flex items-center p-5 border-2 rounded-2xl cursor-pointer transition-all group ${paymentMethod === 'BANK_TRANSFER' ? 'bg-primary/5 border-primary' : 'bg-white dark:bg-slate-800 border-transparent hover:border-primary/20'}`}>
                <input
                  checked={paymentMethod === 'BANK_TRANSFER'}
                  onChange={() => setPaymentMethod('BANK_TRANSFER')}
                  name="payment"
                  type="radio"
                  className="w-5 h-5 text-primary focus:ring-primary border-slate-200"
                />
                <div className="ml-4 flex-1 flex justify-between items-center">
                  <div>
                    <span className="font-bold block">Chuyển khoản / Ví điện tử</span>
                    <span className="text-xs text-slate-500">Tạo đơn trước, admin xác nhận trạng thái thanh toán sau.</span>
                  </div>
                  <span className="material-icons text-primary text-3xl">account_balance_wallet</span>
                </div>
              </label>
              {paymentMethod === 'BANK_TRANSFER' ? (
                <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5 text-sm text-slate-600 space-y-2">
                  <div className="font-bold text-slate-900">Thông tin chuyển khoản</div>
                  <div>Ngân hàng/Ví: <span className="font-semibold">{bankName}</span></div>
                  <div>Số tài khoản/SĐT: <span className="font-semibold">{bankAccountNumber}</span></div>
                  <div>Chủ tài khoản: <span className="font-semibold">{bankAccountName}</span></div>
                  <div>Nội dung CK: <span className="font-semibold">DH {phone || user?.id || 'khach'} - {name || user?.name || 'khach'}</span></div>
                  <p className="text-xs text-slate-500 pt-1">Sau khi đặt hàng, đơn sẽ được tạo với trạng thái thanh toán chờ duyệt. Admin xác nhận thanh toán trong phần quản trị thanh toán.</p>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <div className="w-full lg:w-[420px]">
          <div className="sticky top-28 bg-white dark:bg-slate-900 rounded-3xl soft-shadow border border-primary/5 overflow-hidden">
            <div className="p-8 bg-primary/5 border-b border-primary/10">
              <h3 className="text-xl font-black text-primary uppercase tracking-tight">Chi tiết đơn hàng</h3>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {displayCart.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 group">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                      <img src={getItemImage(item)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm line-clamp-1">{getItemName(item)}</h4>
                      <p className="text-xs text-slate-500">SL: {item.quantity} × {getItemPrice(item).toLocaleString('vi-VN')}₫</p>
                    </div>
                    <span className="font-bold text-sm">{(getItemPrice(item) * item.quantity).toLocaleString('vi-VN')}₫</span>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã voucher</label>
                  <div className="flex gap-2">
                    <input
                      value={promoCode}
                      onChange={e => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Nhập mã (VD: SALE20)"
                      className="flex-1 px-3 py-2 rounded-xl border border-primary/10 bg-slate-50 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCode}
                      disabled={applyingPromo}
                      className="px-4 py-2 rounded-xl bg-primary text-white font-bold"
                    >
                      {applyingPromo ? '...' : 'Áp dụng'}
                    </button>
                  </div>
                  {promoResult && promoResult.valid ? (
                    <p className="text-xs text-emerald-600 font-semibold">Đã áp dụng voucher: {promoCode}</p>
                  ) : null}
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Tạm tính</span>
                  <span className="font-medium">{subtotal.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Phí giao hàng</span>
                  <span className="font-medium">{subtotal > 500000 ? 'Miễn phí' : '30.000₫'}</span>
                </div>
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Giảm giá voucher</span>
                  <span className="font-medium">-{Number(promoResult?.discount || 0).toLocaleString('vi-VN')}₫</span>
                </div>
                <div className="flex justify-between items-center text-2xl font-black text-primary pt-3">
                  <span>Tổng tiền</span>
                  <span>{total.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                className={`w-full py-5 ${isSubmitting ? 'bg-slate-400' : 'bg-primary hover:bg-primary-dark'} text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm`}
              >
                {isSubmitting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <span className="material-icons">task_alt</span>
                    Đặt hàng ngay
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-slate-400 font-medium">
                Bằng cách đặt hàng, bạn đồng ý với các Điều khoản & Chính sách của chúng tôi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    {showQrModal ? (
      <div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[32px] overflow-hidden bg-[#f7f7e8] shadow-2xl border border-white/30">
          <div className="px-6 pt-8 pb-5 text-center bg-gradient-to-b from-[#eef1c8] to-[#f7f7e8]">
            <div className="text-3xl font-black text-[#006b42]">{bankName}</div>
            <p className="mt-2 text-sm text-slate-600">Quét mã để thanh toán đơn hàng #{submittedOrderId}</p>
          </div>
          <div className="px-6 pb-6">
            <div className="bg-white rounded-[28px] shadow-xl p-5 mx-auto max-w-[340px]">
              <img src={qrImageUrl} alt="QR chuyển khoản" className="w-full rounded-2xl border border-slate-100" />
              <div className="pt-4 mt-4 border-t border-dashed border-slate-300 text-center space-y-1">
                <div className="text-lg font-bold text-slate-900">Thu tiền bán hàng</div>
                <div className="font-black text-slate-900">{bankAccountName}</div>
                <div className="text-sm font-semibold text-slate-600">{bankAccountNumber}</div>
                <div className="text-sm font-semibold text-slate-600">Nội dung: {transferContent}</div>
                <div className="text-primary text-xl font-black pt-1">{total.toLocaleString('vi-VN')}₫</div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-white/80 px-4 py-3 text-sm text-slate-600 space-y-1">
              <div>Ngân hàng: <span className="font-semibold">{bankName}</span></div>
              <div>Chủ TK: <span className="font-semibold">{bankAccountName}</span></div>
              <div>Số TK: <span className="font-semibold">{bankAccountNumber}</span></div>
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowQrModal(false);
                  navigate('/orders');
                }}
                className="flex-1 py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-dark transition-all"
              >
                Tôi đã chuyển khoản
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`${bankName}\n${bankAccountNumber}\n${bankAccountName}\n${transferContent}`);
                  alert('Đã sao chép thông tin chuyển khoản');
                }}
                className="px-4 py-3 rounded-2xl border border-primary/20 text-primary font-bold hover:bg-primary/5 transition-all"
              >
                Sao chép
              </button>
            </div>
          </div>
        </div>
      </div>
    ) : null}
    </>
  );
};

export default Checkout;
