/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Cart.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CartItem } from '../types';
import { fetchCart, updateCartItem, deleteCartItem } from '../services/api';

interface CartProps {
  cart: CartItem[];
  updateQuantity: (id: string, q: number, s?: string) => void;
  removeFromCart: (id: string, s?: string) => void;
}

const Cart: React.FC<CartProps> = ({ cart, updateQuantity, removeFromCart }) => {
  const [serverCart, setServerCart] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('sweet_cake_user');
    const userObj = savedUser ? JSON.parse(savedUser) : null;
    setUser(userObj);

    if (userObj && userObj.id) {
      // Fetch server cart for logged-in user
      setLoading(true);
      fetchCart(userObj.id)
        .then(data => {
          setServerCart(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to fetch server cart:', err);
          setLoading(false);
        });
    }
  }, []);

  const handleServerUpdate = async (itemId: number, qty: number) => {
    try {
      await updateCartItem(itemId, qty);
      if (user && user.id) {
        const updated = await fetchCart(user.id);
        setServerCart(updated);
      }
    } catch (err) {
      console.error('Failed to update cart item:', err);
      alert('Cập nhật giỏ hàng thất bại');
    }
  };

  const handleServerDelete = async (itemId: number) => {
    try {
      await deleteCartItem(itemId);
      if (user && user.id) {
        const updated = await fetchCart(user.id);
        setServerCart(updated);
      }
    } catch (err) {
      console.error('Failed to delete cart item:', err);
      alert('Xóa sản phẩm thất bại');
    }
  };

  // Prefer local cart when it has items (App.addToCart currently writes to localStorage).
  // Fall back to server cart only when local cart is empty.
  const useServerCart = Boolean(
    user && user.id && serverCart && Array.isArray(serverCart.items) && serverCart.items.length > 0 && cart.length === 0
  );
  const displayCart = useServerCart ? serverCart.items : cart;
  
  // Calculate totals based on cart type
  const subtotal = displayCart.reduce((sum, item) => {
    // Handle both server cart items (with 'price') and local cart items (with 'product.price')
    const price = item.price || (item.product && item.product.price) || 0;
    const qty = item.quantity || 0;
    return sum + (price * qty);
  }, 0);
  const shipping = subtotal > 500000 ? 0 : 30000;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <span className="material-icons text-6xl text-slate-300 animate-spin mb-6">shopping_cart</span>
        <p className="text-slate-500">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  if (displayCart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
          <span className="material-icons text-4xl">shopping_basket</span>
        </div>
        <h2 className="text-3xl font-bold mb-4">Giỏ hàng trống</h2>
        <p className="text-slate-500 mb-8">Hãy chọn những món bánh ngọt ngào cho bữa tiệc của bạn nhé!</p>
        <Link to="/shop" className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20">Quay lại cửa hàng</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-10">Giỏ hàng của bạn <span className="text-primary font-normal text-lg">({displayCart.length} sản phẩm)</span></h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        <div className="flex-grow space-y-6">
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400">
            <div className="col-span-6">Sản phẩm</div>
            <div className="col-span-3 text-center">Số lượng</div>
            <div className="col-span-3 text-right">Giá</div>
          </div>

          {displayCart.map((item, idx) => {
            const itemPrice = item.price || (item.product && item.product.price) || 0;
            const productName = item.productName || (item.product && item.product.name) || 'Sản phẩm';
            const productImage = item.image || (item.product && item.product.image) || 'https://via.placeholder.com/300';
            const isServerItem = useServerCart;

            return (
              <div key={isServerItem ? item.id : `${item.product.id}-${item.size}`} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 soft-shadow flex gap-6 items-center">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                  <img src={productImage} alt={productName} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow grid grid-cols-1 md:grid-cols-12 items-center gap-4">
                  <div className="md:col-span-6">
                    <h3 className="font-bold text-lg">{productName}</h3>
                    <p className="text-xs text-slate-500 mt-1">{item.size || 'Kích thước mặc định'}</p>
                    <button 
                      onClick={() => {
                        if (isServerItem) {
                          handleServerDelete(item.id);
                        } else {
                          removeFromCart(item.product.id, item.size);
                        }
                      }}
                      className="mt-3 text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:text-red-500"
                    >
                      <span className="material-icons text-sm">delete_outline</span> Xóa
                    </button>
                  </div>
                  <div className="md:col-span-3 flex justify-center">
                    <div className="flex items-center border border-primary/20 rounded-full p-1">
                      <button 
                        onClick={() => {
                          if (isServerItem) {
                            handleServerUpdate(item.id, item.quantity - 1);
                          } else {
                            updateQuantity(item.product.id, item.quantity - 1, item.size);
                          }
                        }} 
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary hover:text-white rounded-full transition-all"
                      >
                        <span className="material-icons text-sm">remove</span>
                      </button>
                      <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => {
                          if (isServerItem) {
                            handleServerUpdate(item.id, item.quantity + 1);
                          } else {
                            updateQuantity(item.product.id, item.quantity + 1, item.size);
                          }
                        }} 
                        className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary hover:text-white rounded-full transition-all"
                      >
                        <span className="material-icons text-sm">add</span>
                      </button>
                    </div>
                  </div>
                  <div className="md:col-span-3 text-right">
                    <p className="font-bold text-lg">{(itemPrice * item.quantity).toLocaleString('vi-VN')}₫</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="w-full lg:w-[380px] shrink-0">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-primary/10 sticky top-32 shadow-xl shadow-primary/5">
            <h2 className="text-xl font-bold mb-6 text-primary">Tóm tắt đơn hàng</h2>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center text-slate-500">
                <span>Tạm tính</span>
                <span className="font-bold text-slate-800 dark:text-white">{subtotal.toLocaleString('vi-VN')}₫</span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Phí vận chuyển</span>
                <span className={`font-bold ${shipping === 0 ? 'text-green-500' : 'text-slate-800 dark:text-white'}`}>
                  {shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString('vi-VN')}₫`}
                </span>
              </div>
              <div className="pt-6 border-t border-dashed border-primary/20">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-bold">Tổng cộng</span>
                  <span className="text-2xl font-bold text-primary">{total.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>
            </div>
            <Link to="/checkout" className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-xl mt-8 flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
              Tiến hành thanh toán
              <span className="material-icons">arrow_forward</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
