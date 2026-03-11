/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Profile.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { changeUserPassword } from '../services/api';

const Profile: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const saved = localStorage.getItem('sweet_cake_user');
  const user: User | null = saved ? JSON.parse(saved) : null;

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <p className="text-lg">Bạn chưa đăng nhập.</p>
        <button onClick={() => navigate('/login')} className="mt-4 px-6 py-2 bg-primary text-white rounded-xl">Đăng nhập</button>
      </div>
    );
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      setPasswordMessage({ type: 'error', text: 'Không xác định người dùng.' });
      return;
    }
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Vui lòng nhập đầy đủ thông tin.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setIsChangingPassword(true);
    try {
      await changeUserPassword(user.id, oldPassword, newPassword);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ type: 'success', text: 'Đổi mật khẩu thành công.' });
    } catch (err: any) {
      setPasswordMessage({ type: 'error', text: err?.message || 'Đổi mật khẩu thất bại.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow p-6 sticky top-28 border border-primary/5">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                <span>{String(user.name || '').charAt(0).toUpperCase() || 'U'}</span>
              </div>
              <div>
                <p className="font-bold">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm text-slate-500">Ngày tham gia</div>
              <div className="font-medium">{user.joinDate}</div>
            </div>

            <div className="pt-6 mt-6 border-t border-primary/10">
              <button onClick={() => { localStorage.removeItem('sweet_cake_user'); onLogout && onLogout(); navigate('/'); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-50 transition-all">
                <span className="material-icons">logout</span>
                <span className="font-medium">Đăng xuất</span>
              </button>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow overflow-hidden border border-primary/5 p-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">Thông tin cá nhân</h1>
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/20 text-primary font-bold hover:bg-primary/5 transition-all"
                title="Quay lại"
              >
                <span className="material-icons text-[18px]">arrow_back</span>
                Quay lại
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-sm text-slate-500">Họ và tên</div>
                <div className="font-medium">{user.name}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Email</div>
                <div className="font-medium">{user.email}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Vai trò</div>
                <div className="font-medium">{user.role}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Trạng thái</div>
                <div className="font-medium">{user.status}</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl soft-shadow overflow-hidden border border-primary/5 p-8 mt-6">
            <h2 className="text-xl font-bold mb-4">Đổi mật khẩu</h2>
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
              {passwordMessage && (
                <div className={`px-4 py-3 rounded-lg text-sm font-medium ${passwordMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                  {passwordMessage.text}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                  placeholder="Nhập mật khẩu hiện tại"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu mới</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                  placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                  placeholder="Nhập lại mật khẩu mới"
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:brightness-95 transition-all disabled:opacity-70"
              >
                {isChangingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
