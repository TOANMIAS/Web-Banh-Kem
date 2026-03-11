/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminIngredients.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminIngredients, createIngredient, updateIngredient, deleteIngredient } from '../services/api';

interface IngredientRow {
  Id: number;
  IngredientName: string;
  Unit?: string | null;
}

// Mô tả: Trang quản lý nguyên liệu — khai báo, sửa, xóa nguyên liệu sử dụng trong công thức
const AdminIngredients: React.FC = () => {
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<IngredientRow | null>(null);
  const [form, setForm] = useState({ ingredientName: '', unit: '' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminIngredients();
      setIngredients(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ingredientName: '', unit: '' });
    setShowModal(true);
  };

  const openEdit = (row: IngredientRow) => {
    setEditing(row);
    setForm({ ingredientName: row.IngredientName, unit: row.Unit || '' });
    setShowModal(true);
  };

  const saveIngredient = async () => {
    if (!form.ingredientName.trim()) {
      alert('Tên nguyên liệu là bắt buộc');
      return;
    }
    const payload = { ingredientName: form.ingredientName.trim(), unit: form.unit.trim() || null };
    try {
      if (editing) {
        const res = await updateIngredient(editing.Id, payload);
        if (res && (res.updated === undefined || res.updated >= 0)) {
          setIngredients(prev => prev.map(i => (i.Id === editing.Id ? { ...i, IngredientName: payload.ingredientName, Unit: payload.unit } : i)));
        }
      } else {
        const created = await createIngredient(payload);
        if (created) {
          setIngredients(prev => [created, ...prev]);
        }
      }
      setShowModal(false);
    } catch (err) {
      alert('Lỗi khi lưu nguyên liệu');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa nguyên liệu này? (Nếu đang dùng cho sản phẩm sẽ không xóa được)')) return;
    try {
      const res = await deleteIngredient(id);
      if (res && res.deleted && res.deleted > 0) {
        setIngredients(prev => prev.filter(i => i.Id !== id));
      }
    } catch (err) {
      alert('Lỗi khi xóa nguyên liệu');
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="ingredients" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Nguyên liệu</h1>
              <p className="text-slate-500">Khai báo các nguyên liệu sử dụng trong công thức bánh.</p>
            </div>
            <button
              onClick={openCreate}
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2"
            >
              <span className="material-icons">add</span>
              Thêm nguyên liệu
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden max-w-3xl">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Tên nguyên liệu</th>
                  <th className="px-6 py-4">Đơn vị</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center">
                      Đang tải...
                    </td>
                  </tr>
                ) : ingredients.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center">
                      Chưa có nguyên liệu nào
                    </td>
                  </tr>
                ) : (
                  ingredients.map(i => (
                    <tr key={i.Id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold">{i.IngredientName}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{i.Unit}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(i)}
                            className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                          >
                            <span className="material-icons text-sm">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(i.Id)}
                            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all"
                          >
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
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa nguyên liệu' : 'Thêm nguyên liệu'}</h3>
            <div className="space-y-3">
              <input
                value={form.ingredientName}
                onChange={e => setForm(s => ({ ...s, ingredientName: e.target.value }))}
                placeholder="Tên nguyên liệu"
                className="w-full px-3 py-2 rounded-md border"
              />
              <input
                value={form.unit}
                onChange={e => setForm(s => ({ ...s, unit: e.target.value }))}
                placeholder="Đơn vị (vd: gram, ml, cái...)"
                className="w-full px-3 py-2 rounded-md border"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">
                Hủy
              </button>
              <button onClick={saveIngredient} className="px-4 py-2 rounded-lg bg-primary text-white">
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminIngredients;
