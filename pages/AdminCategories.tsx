/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminCategories.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminCategories, createCategory, updateCategory, deleteCategory, uploadImage } from '../services/api';

interface Category {
  Id: number;
  CategoryName: string;
  Slug?: string | null;
  ParentCategoryId?: number | null;
  ImageUrl?: string | null;
  CreatedDate?: string;
}

// Mô tả: Trang quản lý danh mục (admin) — tạo, sửa, xóa danh mục
const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ categoryName: '', slug: '', parentCategoryId: '' as string });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminCategories();
      setCategories(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ categoryName: '', slug: '', parentCategoryId: '' });
    setImagePreview(null);
    console.log('openCreate called');
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      categoryName: cat.CategoryName,
      slug: cat.Slug || '',
      parentCategoryId: cat.ParentCategoryId ? String(cat.ParentCategoryId) : '',
    });
    setImagePreview((cat as any).ImageUrl || null);
    console.log('openEdit', cat);
    setShowModal(true);
  };

  const saveCategory = async () => {
    if (!form.categoryName.trim()) {
      alert('Tên danh mục là bắt buộc');
      return;
    }
    const payload: any = {
      categoryName: form.categoryName.trim(),
      slug: form.slug.trim() || null,
      parentCategoryId: form.parentCategoryId ? Number(form.parentCategoryId) : null,
      imageUrl: imagePreview || null,
    };
    try {
      console.log('saveCategory payload', payload, 'editing=', editing);
      if (editing) {
        const res = await updateCategory(editing.Id, payload);
        console.log('updateCategory response', res);
        if (res && (res.updated === undefined || res.updated >= 0)) {
          setCategories(prev =>
            prev.map(c => (c.Id === editing.Id ? { ...c, CategoryName: payload.categoryName, Slug: payload.slug, ParentCategoryId: payload.parentCategoryId, ImageUrl: payload.imageUrl } : c)),
          );
        }
      } else {
        const created = await createCategory(payload);
        console.log('createCategory response', created);
        if (created) {
          // ensure created has ImageUrl if backend doesn't return it
          const item = { ...created, ImageUrl: created.ImageUrl || created.imageUrl || payload.imageUrl };
          setCategories(prev => [item as any, ...prev]);
        }
      }
      setShowModal(false);
    } catch (err: any) {
      console.error('Lỗi khi lưu danh mục:', err);
      alert('Lỗi khi lưu danh mục: ' + (err?.message || 'Unknown error'));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa danh mục này? (Nếu có sản phẩm sẽ không xóa được)')) return;
    try {
      console.log('deleteCategory id=', id);
      const res = await deleteCategory(id);
      console.log('deleteCategory response', res);
      if (res && res.deleted && res.deleted > 0) {
        setCategories(prev => prev.filter(c => c.Id !== id));
      }
    } catch (err: any) {
      console.error('Lỗi khi xóa danh mục:', err);
      alert('Lỗi khi xóa danh mục: ' + (err?.message || 'Unknown error'));
    }
  };

  const findParentName = (parentId?: number | null) => {
    if (!parentId) return '';
    const p = categories.find(c => c.Id === parentId);
    return p ? p.CategoryName : '';
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      setUploading(true);
      const res = await uploadImage(f);
      // res expected { url, filename }
      setImagePreview(res.url || res.Url || null);
    } catch (err: any) {
      console.error('Upload error', err);
      alert('Lỗi upload ảnh: ' + (err?.message || 'Unknown'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="categories" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Danh mục</h1>
              <p className="text-slate-500">Tổ chức các nhóm sản phẩm bánh theo danh mục.</p>
            </div>
            <button
              onClick={openCreate}
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2"
            >
              <span className="material-icons">add</span>
              Thêm danh mục
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Ảnh</th>
                  <th className="px-6 py-4">Tên danh mục</th>
                  <th className="px-6 py-4">Slug</th>
                  <th className="px-6 py-4">Danh mục cha</th>
                  <th className="px-6 py-4">Ngày tạo</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      Đang tải...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      Chưa có danh mục nào
                    </td>
                  </tr>
                ) : (
                  categories.map(cat => (
                    <tr key={cat.Id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 text-sm">
                        <img src={(cat as any).ImageUrl || (cat as any).imageUrl || 'https://via.placeholder.com/80'} alt={cat.CategoryName} className="w-16 h-10 object-cover rounded-md" />
                      </td>
                      <td className="px-6 py-4 text-sm font-bold">{cat.CategoryName}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{cat.Slug}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{findParentName(cat.ParentCategoryId)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {cat.CreatedDate ? new Date(cat.CreatedDate).toLocaleDateString('vi-VN') : ''}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(cat)}
                            className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                          >
                            <span className="material-icons text-sm">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(cat.Id)}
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
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa danh mục' : 'Thêm danh mục'}</h3>
            <div className="space-y-3">
              <input
                value={form.categoryName}
                onChange={e => setForm(s => ({ ...s, categoryName: e.target.value }))}
                placeholder="Tên danh mục"
                className="w-full px-3 py-2 rounded-md border"
              />
              <input
                value={form.slug}
                onChange={e => setForm(s => ({ ...s, slug: e.target.value }))}
                placeholder="Slug (tuỳ chọn)"
                className="w-full px-3 py-2 rounded-md border"
              />
              <select
                value={form.parentCategoryId}
                onChange={e => setForm(s => ({ ...s, parentCategoryId: e.target.value }))}
                className="w-full px-3 py-2 rounded-md border text-sm"
              >
                <option value="">Không có danh mục cha</option>
                {categories.map(c => (
                  <option key={c.Id} value={c.Id}>
                    {c.CategoryName}
                  </option>
                ))}
              </select>
              <div className="mt-2">
                <label className="text-sm font-medium mb-1 block">Ảnh danh mục (tuỳ chọn)</label>
                <div className="flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={handleFileChange} />
                  {uploading && <span className="text-sm text-slate-500">Đang upload...</span>}
                </div>
                {imagePreview && (
                  <div className="mt-3">
                    <img src={imagePreview} alt="preview" className="w-40 h-24 object-cover rounded-md" />
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">
                Hủy
              </button>
              <button onClick={saveCategory} className="px-4 py-2 rounded-lg bg-primary text-white">
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminCategories;
