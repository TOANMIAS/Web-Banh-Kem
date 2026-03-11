/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminUsers.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useEffect, useState } from 'react';
import { createUser, updateUser, deleteUser, fetchRoles } from '../services/api';
import AdminSidebar from '../components/AdminSidebar';

type AdminUser = {
  id: number | string;
  username?: string;
  name?: string;
  email: string;
  role: string;
  joinDate?: string;
}

// Chức năng: Lấy danh sách người dùng từ backend
async function fetchUsers(): Promise<AdminUser[]> {
  const base = ((import.meta as any)?.env?.VITE_API_BASE || 'http://localhost:5001/api').replace(/\/$/, '');
  const res = await fetch(`${base}/users`);
  if (!res.ok) throw new Error('Failed to fetch users');
  const data = await res.json();
  // normalize possible backend field names and ensure safe shape
  return (data || []).map((u: any) => ({
    id: u.id,
    username: u.username,
    name: u.name ?? u.fullName ?? u.full_name ?? u.Username ?? u.username,
    email: u.email ?? u.Email,
    role: u.role ?? u.roleName ?? u.Role ?? 'Customer',
    joinDate: u.joinDate ?? u.createdDate ?? u.created_at ?? u.CreatedDate,
  }));
}

// Mô tả: Trang quản trị người dùng — danh sách, tạo, sửa, xóa và phân quyền
const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState({ username: '', name: '', email: '', role: 'Customer', password: '' });
  const [roles, setRoles] = useState<any[]>([]);

  useEffect(() => {
    setLoading(true);
    fetchUsers().then((data) => setUsers(data)).catch(() => setUsers([])).finally(() => setLoading(false));
    // load roles for phân quyền dropdown
    fetchRoles().then((data) => setRoles(data || [])).catch(() => setRoles([]));
  }, []);

  const API_BASE = (import.meta as any).env ? (import.meta as any).env.VITE_API_BASE : 'http://localhost:5001';

  // Chức năng: Xóa người dùng (gọi API và cập nhật UI)
  const handleDelete = async (id: number | string) => {
    if (!confirm('Xác nhận xóa người dùng này?')) return;
    try {
      const body = await deleteUser(id);
      if (body && body.deleted && body.deleted > 0) setUsers(prev => prev.filter(u => u.id !== id));
      else {
        // optimistic removal if backend returns no rowsAffected
        setUsers(prev => prev.filter(u => u.id !== id));
      }
    } catch (err: any) {
      alert('Lỗi khi xóa: ' + (err?.message ?? String(err)));
    }
  };

  // Chức năng: Mở modal để tạo người dùng mới
  const openCreate = () => {
    setEditing(null);
    setForm({ username: '', name: '', email: '', role: 'Customer', password: '' });
    setShowModal(true);
  };

  // Chức năng: Mở modal để chỉnh sửa người dùng
  const openEdit = (u: AdminUser) => {
    setEditing(u);
    setForm({ username: (u.username as string) || '', name: u.name || '', email: u.email || '', role: u.role || 'Customer', password: '' });
    setShowModal(true);
  };

  // Chức năng: Lưu người dùng (tạo mới hoặc cập nhật)
  const saveUser = async () => {
    if (!form.email) return alert('Email là bắt buộc');
    try {
      if (editing && editing.id) {
        const res = await updateUser(editing.id, { username: form.username, fullName: form.name, email: form.email, role: form.role });
        if (res && (res.updated === undefined || res.updated >= 0)) {
          setUsers(prev => prev.map(p => p.id === editing.id ? { ...p, username: form.username, name: form.name, email: form.email, role: form.role } : p));
        }
      } else {
        const created = await createUser({ username: form.username, fullName: form.name, email: form.email, role: form.role, password: form.password });
        if (created) setUsers(prev => [
          { id: created.id || created.Id || (created.email || form.email), username: created.username || form.username, name: created.name || created.FullName || form.name, email: created.email || form.email, role: created.role || form.role, joinDate: created.createdDate || created.CreatedDate },
          ...prev
        ]);
      }
      setShowModal(false);
    } catch (err) {
      alert('Lỗi khi lưu người dùng');
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
      <AdminSidebar active="users" />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-2xl font-bold">Quản lý User & Phân quyền</h1>
            <p className="text-slate-500">Điều chỉnh quyền hạn và thông tin thành viên hệ thống.</p>
          </div>
          <button onClick={openCreate} className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2">
            <span className="material-icons">person_add</span>
            Thêm người dùng mới
          </button>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
          <div className="p-6 border-b border-primary/5 flex items-center justify-between">
            <div className="relative w-96">
              <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <input className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm" placeholder="Tìm kiếm tên, email..." type="text"/>
            </div>
            <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm px-4 py-2.5 min-w-[140px]">
              <option>Tất cả vai trò</option>
              <option>Admin</option>
              <option>Staff</option>
              <option>Customer</option>
            </select>
          </div>

          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Người dùng</th>
                <th className="px-6 py-4">Vai trò</th>
                <th className="px-6 py-4">Ngày tham gia</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Hành động</th>
              </tr>
            </thead>
              <tbody className="divide-y divide-primary/5">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center">Đang tải...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center">Không có người dùng</td></tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                          <span className="font-bold text-primary">{user.name?.charAt(0) ?? user.username?.charAt(0) ?? '?'}</span>
                        </div>
                        <div>
                          <p className="font-bold text-sm">{user.name ?? user.username}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        user.role === 'Admin' ? 'bg-primary text-white' : 'bg-primary/10 text-primary border border-primary/20'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm">{user.joinDate ? new Date(user.joinDate).toLocaleDateString() : ''}</td>
                    <td className="px-6 py-5">
                      <span className="flex items-center gap-1.5 text-emerald-500 text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Hoạt động
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(user)} className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                          <span className="material-icons text-sm">edit</span>
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all">
                          <span className="material-icons text-sm">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
      </div>
      <UserModal visible={showModal} form={form} setForm={setForm} onClose={() => setShowModal(false)} onSave={saveUser} editing={!!editing} roles={roles} />
    </>
  );
};

export default AdminUsers;

// Modal markup inserted at end of file for create/edit
// Render modal via portal-like simple overlay
/* eslint-disable react/jsx-no-bind */
const UserModal: React.FC<any> = ({ visible, form, setForm, onClose, onSave, editing, roles }) => {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa người dùng' : 'Thêm người dùng'}</h3>
        <div className="space-y-3">
          <input value={form.username} onChange={(e) => setForm((s:any)=>({...s, username: e.target.value}))} placeholder="Tên đăng nhập" className="w-full px-3 py-2 rounded-md border" />
          <input value={form.name} onChange={(e) => setForm((s:any)=>({...s, name: e.target.value}))} placeholder="Họ và tên" className="w-full px-3 py-2 rounded-md border" />
          <input value={form.email} onChange={(e) => setForm((s:any)=>({...s, email: e.target.value}))} placeholder="Email" className="w-full px-3 py-2 rounded-md border" />
          <select
            value={form.role}
            onChange={(e) => setForm((s:any)=>({...s, role: e.target.value}))}
            className="w-full px-3 py-2 rounded-md border"
          >
            <option value="">Chọn vai trò</option>
            {roles && roles.map((r:any) => (
              <option key={r.Id} value={r.RoleName}>{r.RoleName}</option>
            ))}
          </select>
          {!editing && <input value={form.password} onChange={(e) => setForm((s:any)=>({...s, password: e.target.value}))} placeholder="Mật khẩu" type="password" className="w-full px-3 py-2 rounded-md border" />}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border">Hủy</button>
          <button onClick={onSave} className="px-4 py-2 rounded-lg bg-primary text-white">Lưu</button>
        </div>
      </div>
    </div>
  );
};

// Attach modal to window by patching default export rendering (simple approach)
// Note: this renders modal next to component in DOM; acceptable for admin panel.
// We augment AdminUsers to render modal by wrapping default export.

// Render modal from component state
const _ = null; // placeholder to keep file ending consistent

