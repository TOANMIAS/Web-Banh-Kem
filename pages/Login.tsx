/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Login.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createUser, forgotPassword, loginUser } from '../services/api';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as any)?.redirectTo || '/';
  const redirectState = location.state;
  const normalizeEmail = (value: string) => value.trim().toLowerCase();
  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));

  const handleForgotPassword = async () => {
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      setMessage({ type: 'error', text: 'Nhập email hợp lệ để nhận mật khẩu tạm.' });
      return;
    }

    setIsResettingPassword(true);
    try {
      const result = await forgotPassword(normalizedEmail);
      const tempPasswordText = result?.temporaryPassword ? ` Mật khẩu tạm: ${result.temporaryPassword}` : '';
      setMessage({ type: 'success', text: `${result?.message || 'Đã xử lý yêu cầu quên mật khẩu.'}${tempPasswordText}`.trim() });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Không thể xử lý quên mật khẩu.' });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);

    if (!isLogin) {
      if (!isValidEmail(normalizedEmail)) {
        setMessage({ type: 'error', text: 'Vui lòng nhập email hợp lệ.' });
        return;
      }
      if (!name.trim()) {
        setMessage({ type: 'error', text: 'Vui lòng nhập họ và tên.' });
        return;
      }
      if (password.length < 6) {
        setMessage({ type: 'error', text: 'Mật khẩu phải có ít nhất 6 ký tự.' });
        return;
      }

      setIsSubmitting(true);
      try {
        const username = normalizedEmail.split('@')[0];
        const created = await createUser({ username, fullName: name.trim(), email: normalizedEmail, password, role: 'Customer' });

        const loggedUser: User = {
          id: (created.id ? String(created.id) : Math.random().toString(36).substr(2, 9)),
          name: created.name || name || username,
          email: created.email || normalizedEmail,
          role: 'Customer',
          joinDate: new Date(created.createdDate || Date.now()).toLocaleDateString('vi-VN'),
          status: 'Hoạt động'
        };

        onLogin(loggedUser);
        setMessage({ type: 'success', text: 'Đăng ký thành công — bạn sẽ được chuyển hướng.' });
        setTimeout(() => navigate(redirectTo, { state: redirectState }), 900);
      } catch (err: any) {
        setMessage({ type: 'error', text: 'Đăng ký thất bại: ' + (err?.message ?? String(err)) });
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      setMessage({ type: 'error', text: 'Vui lòng nhập email hợp lệ.' });
      return;
    }
    if (!password) {
      setMessage({ type: 'error', text: 'Vui lòng nhập mật khẩu.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const u = await loginUser(normalizedEmail, password);

      const roleName = u.role ? String(u.role).toLowerCase() : '';
      const adminRoles = ['admin', 'administrator', 'sysadmin'];
      const role = adminRoles.includes(roleName) ? 'Admin' : 'Customer';
      const loggedUser: User = {
        id: String(u.id || Math.random().toString(36).substr(2, 9)),
        name: u.name || u.username || normalizedEmail.split('@')[0],
        email: u.email || normalizedEmail,
        role: role,
        joinDate: u.joinDate ? new Date(u.joinDate).toLocaleDateString('vi-VN') : new Date().toLocaleDateString('vi-VN'),
        status: 'Hoạt động'
      };

      onLogin(loggedUser);
      setIsSubmitting(false);
      if (role === 'Admin') navigate('/admin/orders'); else navigate(redirectTo, { state: redirectState });
    } catch (err: any) {
      console.error('Login failed:', err);
      setMessage({ type: 'error', text: err?.message || 'Đăng nhập thất bại. Vui lòng thử lại.' });
      setIsSubmitting(false);
    }
  };

    useEffect(() => {
      if (!message) return;
      const t = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(t);
    }, [message]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 bg-background-light dark:bg-background-dark">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl soft-shadow border border-primary/10 overflow-hidden">
        <div className="p-8 md:p-10">
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <span className="material-icons">cake</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-primary">Sweet Cake</span>
            </Link>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isLogin ? 'Chào mừng trở lại!' : 'Tạo tài khoản mới'}
            </h2>
            <p className="text-slate-500 text-sm mt-2">
              {isLogin 
                ? 'Đăng nhập để nhận ưu đãi dành riêng cho bạn.' 
                : 'Tham gia cùng chúng tôi để nhận những chiếc bánh ngọt ngào nhất.'}
            </p>
            {isLogin && (
              <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/10 text-[10px] text-primary font-bold">
                Mẹo: tài khoản có quyền admin sẽ được chuyển vào trang quản trị sau khi đăng nhập, ví dụ admin@gmail.com nếu tài khoản đó được gán role admin.
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {message && (
              <div className={`px-4 py-3 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                {message.text}
              </div>
            )}
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Họ và tên</label>
                <div className="relative">
                  <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">person</span>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A" 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>
            )}

            {/* Name is shown only during registration (isLogin === false) */}

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Email của bạn</label>
              <div className="relative">
                <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">alternate_email</span>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com" 
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

              <div className="space-y-1.5">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mật khẩu</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={isResettingPassword}
                    className="text-xs font-bold text-primary hover:underline disabled:opacity-60"
                  >
                    {isResettingPassword ? 'Đang gửi...' : 'Quên mật khẩu?'}
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">lock</span>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 mt-4 flex items-center justify-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                  <span>{isLogin ? 'Đang xử lý...' : 'Đang đăng ký...'}</span>
                </>
              ) : (
                <>{isLogin ? 'Đăng nhập' : 'Đăng ký ngay'}</>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm">
            <span className="text-slate-500">{isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}</span>{' '}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-bold hover:underline"
            >
              {isLogin ? 'Đăng ký ngay' : 'Đăng nhập tại đây'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
