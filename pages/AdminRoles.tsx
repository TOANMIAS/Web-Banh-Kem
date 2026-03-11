/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminRoles.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import { fetchRoles, createRole, updateRole, deleteRole, fetchPermissions, fetchRolePermissions, updateRolePermissions } from '../services/api';
import AdminSidebar from '../components/AdminSidebar';

interface Role {
  Id: number;
  RoleName: string;
  Description?: string | null;
  CreatedDate?: string;
}

// Mô tả: Trang quản lý vai trò và phân quyền — tạo, sửa, gán quyền cho role
const AdminRoles: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [form, setForm] = useState({ roleName: '', description: '' });
  const [allPermissions, setAllPermissions] = useState<any[]>([]);
  const [permModalRole, setPermModalRole] = useState<Role | null>(null);
  const [permSelectedIds, setPermSelectedIds] = useState<number[]>([]);
  const [permLoading, setPermLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [roleData, permData] = await Promise.all([
        fetchRoles(),
        fetchPermissions(),
      ]);
      setRoles(roleData || []);
      setAllPermissions(permData || []);
      setLoading(false);
    };
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ roleName: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (role: Role) => {
    setEditing(role);
    setForm({ roleName: role.RoleName, description: role.Description || '' });
    setShowModal(true);
  };

  const saveRole = async () => {
    if (!form.roleName.trim()) return alert('Tên vai trò là bắt buộc');
    try {
      if (editing) {
        const res = await updateRole(editing.Id, { roleName: form.roleName, description: form.description });
        if (res && (res.updated === undefined || res.updated >= 0)) {
          setRoles(prev => prev.map(r => r.Id === editing.Id ? { ...r, RoleName: form.roleName, Description: form.description } : r));
        }
      } else {
        const created = await createRole({ roleName: form.roleName, description: form.description });
        if (created) {
          setRoles(prev => [created, ...prev]);
        }
      }
      setShowModal(false);
    } catch (err) {
      alert('Lỗi khi lưu vai trò');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa vai trò này? (Nếu đang được dùng sẽ không xóa được)')) return;
    try {
      const res = await deleteRole(id);
      if (res && res.deleted && res.deleted > 0) {
        setRoles(prev => prev.filter(r => r.Id !== id));
      } else if (res && res.error) {
        alert(res.error);
      }
    } catch (err) {
      alert('Lỗi khi xóa vai trò');
    }
  };

  const openPermissionModal = async (role: Role) => {
    setPermModalRole(role);
    setPermLoading(true);
    try {
      const ids = await fetchRolePermissions(role.Id);
      setPermSelectedIds(ids || []);
    } catch {
      setPermSelectedIds([]);
    } finally {
      setPermLoading(false);
    }
  };

  const togglePermission = (id: number) => {
    setPermSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  const saveRolePermissions = async () => {
    if (!permModalRole) return;
    try {
      const res = await updateRolePermissions(permModalRole.Id, permSelectedIds);
      if (!res || (res.updated !== undefined && res.updated < 0)) {
        alert('Cập nhật quyền thất bại');
      } else {
        alert('Đã lưu phân quyền cho vai trò');
        setPermModalRole(null);
      }
    } catch {
      alert('Lỗi khi lưu phân quyền');
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="roles" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Vai trò / Phân quyền</h1>
              <p className="text-slate-500">Tạo và chỉnh sửa các vai trò cho người dùng.</p>
            </div>
            <button onClick={openCreate} className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2">
              <span className="material-icons">shield</span>
              Thêm vai trò
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Tên vai trò</th>
                  <th className="px-6 py-4">Mô tả</th>
                  <th className="px-6 py-4">Ngày tạo</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center">Đang tải...</td></tr>
                ) : roles.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center">Chưa có vai trò nào</td></tr>
                ) : (
                  roles.map(role => (
                    <tr key={role.Id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-5 font-bold text-sm">{role.RoleName}</td>
                      <td className="px-6 py-5 text-sm text-slate-500">{role.Description}</td>
                      <td className="px-6 py-5 text-sm">{role.CreatedDate ? new Date(role.CreatedDate).toLocaleDateString() : ''}</td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openPermissionModal(role)}
                            className="h-8 rounded-lg bg-slate-100 text-slate-600 px-3 text-xs font-bold uppercase hover:bg-primary/10 hover:text-primary transition-all"
                          >
                            Quyền
                          </button>
                          <button onClick={() => openEdit(role)} className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                            <span className="material-icons text-sm">edit</span>
                          </button>
                          <button onClick={() => handleDelete(role.Id)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all">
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa vai trò' : 'Thêm vai trò'}</h3>
            <div className="space-y-3">
              <input
                value={form.roleName}
                onChange={(e) => setForm(s => ({ ...s, roleName: e.target.value }))}
                placeholder="Tên vai trò (VD: Admin, Staff)"
                className="w-full px-3 py-2 rounded-md border"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm(s => ({ ...s, description: e.target.value }))}
                placeholder="Mô tả vai trò"
                className="w-full px-3 py-2 rounded-md border"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button onClick={saveRole} className="px-4 py-2 rounded-lg bg-primary text-white">Lưu</button>
            </div>
          </div>
        </div>
      )}

      {permModalRole && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4">Phân quyền cho: {permModalRole.RoleName}</h3>
            {permLoading ? (
              <p className="text-center py-6">Đang tải danh sách quyền...</p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2">
                {allPermissions.length === 0 ? (
                  <p className="text-sm text-slate-500">Chưa có quyền nào. Hãy thêm bản ghi trong bảng CakePermission.</p>
                ) : (
                  allPermissions.map((p: any) => (
                    <label key={p.Id} className="flex items-center gap-3 text-sm px-2 py-1 rounded hover:bg-primary/5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permSelectedIds.includes(p.Id)}
                        onChange={() => togglePermission(p.Id)}
                      />
                      <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{p.Code}</span>
                      <span className="text-slate-600">{p.Description}</span>
                    </label>
                  ))
                )}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setPermModalRole(null)} className="px-4 py-2 rounded-lg border">Đóng</button>
              <button onClick={saveRolePermissions} className="px-4 py-2 rounded-lg bg-primary text-white">Lưu phân quyền</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminRoles;
