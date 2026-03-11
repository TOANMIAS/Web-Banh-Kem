/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminPromotions.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { fetchAdminPromotions, createPromotion, updatePromotion, deletePromotion, assignPromotion, fetchPromotionAssignments } from '../services/api';
import { fetchProducts } from '../services/api';

interface Promotion {
  Id: number;
  Code: string;
  Title?: string;
  Type: 'percent' | 'fixed';
  Value: number;
  StartDate?: string | null;
  EndDate?: string | null;
  IsActive?: boolean | number;
  UsageLimit?: number | null;
  IsWelcomeVoucher?: boolean | number;
}

// Mô tả: Trang quản lý mã giảm giá — CRUD và phân phối áp dụng cho sản phẩm
const AdminPromotions: React.FC = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [form, setForm] = useState<any>({ code: '', title: '', type: 'percent', value: 0, startDate: '', endDate: '', isActive: true, usageLimit: '', isWelcomeVoucher: false });
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminPromotions();
      setPromotions(data || []);
      const prods = await fetchProducts();
      setProducts(prods || []);
      setLoading(false);
    };
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', title: '', type: 'percent', value: 0, startDate: '', endDate: '', isActive: true, usageLimit: '', isWelcomeVoucher: false });
    setSelectedProducts([]);
    setShowModal(true);
  };

  const openEdit = async (p: Promotion) => {
    setEditing(p);
    setForm({ code: p.Code, title: p.Title || '', type: p.Type || 'percent', value: p.Value || 0, startDate: p.StartDate || '', endDate: p.EndDate || '', isActive: p.IsActive === 1 || p.IsActive === true, usageLimit: p.UsageLimit || '', isWelcomeVoucher: p.IsWelcomeVoucher === 1 || p.IsWelcomeVoucher === true });
    const assigned = await fetchPromotionAssignments(p.Id);
    setSelectedProducts(Array.isArray(assigned?.productIds) ? assigned.productIds.map((v: any) => Number(v)).filter((v: number) => Number.isInteger(v) && v > 0) : []);
    setShowModal(true);
  };

  const savePromo = async () => {
    if (!form.code || !form.type || form.value == null) return alert('Mã, loại và giá trị là bắt buộc');
    const normalizedCode = String(form.code || '').trim().toUpperCase();
    if (!normalizedCode) return alert('Mã voucher là bắt buộc');
    try {
      if (editing) {
        const res = await updatePromotion(editing.Id, { code: normalizedCode, title: form.title, type: form.type, value: Number(form.value), startDate: form.startDate || null, endDate: form.endDate || null, isActive: form.isActive, usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit), isWelcomeVoucher: !!form.isWelcomeVoucher });
        if (res) setPromotions(prev => prev.map(pp => pp.Id === editing.Id ? { ...pp, Code: normalizedCode, Title: form.title, Type: form.type, Value: Number(form.value), UsageLimit: form.usageLimit === '' ? null : Number(form.usageLimit) } : pp));
        await assignPromotion(editing.Id, selectedProducts, []);
      } else {
        const created = await createPromotion({ code: normalizedCode, title: form.title, type: form.type, value: Number(form.value), startDate: form.startDate || null, endDate: form.endDate || null, isActive: form.isActive, usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit), isWelcomeVoucher: !!form.isWelcomeVoucher });
        if (created) setPromotions(prev => [created, ...prev]);
        if (created) await assignPromotion(created.Id, selectedProducts, []);
      }
      setShowModal(false);
    } catch (err) {
      alert('Lỗi khi lưu mã giảm giá');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa mã giảm giá này?')) return;
    const res = await deletePromotion(id);
    if (res && res.deleted && res.deleted > 0) setPromotions(prev => prev.filter(p => p.Id !== id));
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="promotions" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Mã giảm giá</h1>
              <p className="text-slate-500">Tạo mã giảm giá, chỉ định áp dụng cho sản phẩm và kiểm soát thời gian.</p>
            </div>
            <button onClick={openCreate} className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2">
              <span className="material-icons">local_offer</span>
              Thêm mã mới
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Mã</th>
                  <th className="px-6 py-4">Tiêu đề</th>
                  <th className="px-6 py-4">Loại</th>
                  <th className="px-6 py-4">Giá trị</th>
                  <th className="px-6 py-4">Voucher khách mới</th>
                  <th className="px-6 py-4">Thời gian</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr><td colSpan={7} className="px-6 py-8 text-center">Đang tải...</td></tr>
                ) : promotions.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-8 text-center">Chưa có mã giảm giá</td></tr>
                ) : (
                  promotions.map(p => (
                    <tr key={p.Id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-primary">{p.Code}</td>
                      <td className="px-6 py-4 text-sm">{p.Title}</td>
                      <td className="px-6 py-4 text-sm">{p.Type}</td>
                      <td className="px-6 py-4 text-sm">{p.Value}</td>
                      <td className="px-6 py-4 text-sm">{p.IsWelcomeVoucher ? 'Có' : 'Không'}</td>
                      <td className="px-6 py-4 text-sm">{p.StartDate ? new Date(p.StartDate).toLocaleDateString() : ''} - {p.EndDate ? new Date(p.EndDate).toLocaleDateString() : ''}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all"><span className="material-icons text-sm">edit</span></button>
                          <button onClick={() => handleDelete(p.Id)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all"><span className="material-icons text-sm">delete</span></button>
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
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={form.code} onChange={e => setForm((s:any)=>({...s, code: e.target.value}))} placeholder="Mã (VD: SALE20)" className="px-3 py-2 rounded-md border" />
              <input value={form.title} onChange={e => setForm((s:any)=>({...s, title: e.target.value}))} placeholder="Tiêu đề" className="px-3 py-2 rounded-md border" />
              <select value={form.type} onChange={e => setForm((s:any)=>({...s, type: e.target.value}))} className="px-3 py-2 rounded-md border">
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Tiền cố định</option>
              </select>
              <input value={form.value} onChange={e => setForm((s:any)=>({...s, value: e.target.value}))} placeholder="Giá trị" type="number" className="px-3 py-2 rounded-md border" />
              <input value={form.startDate} onChange={e => setForm((s:any)=>({...s, startDate: e.target.value}))} placeholder="Ngày bắt đầu" type="date" className="px-3 py-2 rounded-md border" />
              <input value={form.endDate} onChange={e => setForm((s:any)=>({...s, endDate: e.target.value}))} placeholder="Ngày kết thúc" type="date" className="px-3 py-2 rounded-md border" />
              <input value={form.usageLimit} onChange={e => setForm((s:any)=>({...s, usageLimit: e.target.value}))} placeholder="Giới hạn lượt dùng (để trống = không giới hạn)" type="number" className="md:col-span-2 px-3 py-2 rounded-md border" />
              <div className="col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm((s:any)=>({...s, isActive: e.target.checked}))} />
                  <span>Đang kích hoạt</span>
                </label>
              </div>
              <div className="col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!form.isWelcomeVoucher} onChange={e => setForm((s:any)=>({...s, isWelcomeVoucher: e.target.checked}))} />
                  <span>Voucher cho khách đăng ký email lần đầu (áp dụng đơn đầu tiên)</span>
                </label>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-bold mb-2">Áp dụng cho sản phẩm (chọn nhiều)</label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-auto border rounded-md p-2">
                  {products.map(prod => (
                    <label key={prod.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" value={prod.id} checked={selectedProducts.includes(Number(prod.id))} onChange={e => {
                        const id = Number(e.target.value);
                        setSelectedProducts(prev => e.target.checked ? [...prev, id] : prev.filter(x => x !== id));
                      }} />
                      <span>{prod.name}</span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button onClick={savePromo} className="px-4 py-2 rounded-lg bg-primary text-white">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminPromotions;
