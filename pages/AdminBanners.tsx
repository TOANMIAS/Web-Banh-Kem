/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminBanners.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import { fetchAdminBanners, createBanner, updateBanner, deleteBanner, uploadImage } from '../services/api';
import AdminSidebar from '../components/AdminSidebar';

interface Banner {
  Id: number;
  Title?: string | null;
  ImageUrl?: string | null;
  IsActive: boolean | number | null;
}

// Mô tả: Trang quản trị banner — quản lý banner hiển thị trang chủ
const AdminBanners: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState({ imageUrl: '', isActive: true });
  const [link, setLink] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchAdminBanners();
      setBanners(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ imageUrl: '', isActive: true });
    setLink('');
    setShowModal(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      imageUrl: banner.ImageUrl || '',
      isActive: banner.IsActive === 1 || banner.IsActive === true,
    });
    setLink((banner as any).Link || '');
    setShowModal(true);
  };

  const saveBanner = async () => {
    try {
        if (editing) {
        const res = await updateBanner(editing.Id, {
          imageUrl: form.imageUrl,
          link: link,
          isActive: form.isActive,
        });
        if (res && (res.updated === undefined || res.updated >= 0)) {
          setBanners(prev =>
            prev.map(b =>
              b.Id === editing.Id
                    ? { ...b, ImageUrl: form.imageUrl, Link: link, IsActive: form.isActive ? 1 : 0 }
                : b,
            ),
          );
        }
      } else {
        const created = await createBanner({
          imageUrl: form.imageUrl,
          link: link,
          isActive: form.isActive,
        });
        if (created) {
          setBanners(prev => [created, ...prev]);
        }
      }
      setShowModal(false);
    } catch (err) {
      alert('Lỗi khi lưu banner');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa banner này?')) return;
    try {
      const res = await deleteBanner(id);
      if (res && res.deleted && res.deleted > 0) {
        setBanners(prev => prev.filter(b => b.Id !== id));
      }
    } catch (err) {
      alert('Lỗi khi xóa banner');
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="banners" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Banner cửa hàng</h1>
              <p className="text-slate-500">Thêm, sửa, xóa các banner hiển thị trên trang chủ.</p>
            </div>
            <button
              onClick={openCreate}
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2"
            >
              <span className="material-icons">add_photo_alternate</span>
              Thêm banner
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Hình ảnh</th>
                  <th className="px-6 py-4">Link</th>
                  <th className="px-6 py-4">Trạng thái</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center">
                      Đang tải...
                    </td>
                  </tr>
                ) : banners.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center">
                      Chưa có banner nào.
                    </td>
                  </tr>
                ) : (
                  banners.map(banner => (
                    <tr
                      key={banner.Id}
                      className={`transition-colors ${banner.IsActive ? 'hover:bg-primary/5' : 'opacity-50'}`}
                    >
                      <td className="px-6 py-4">
                        {banner.ImageUrl ? (
                          <img src={banner.ImageUrl} alt={banner.Title || ''} className="w-32 h-16 object-cover rounded-lg" />
                        ) : (
                          <span className="text-xs text-slate-400">(Không có hình)</span>
                        )}
                      </td>
                      <td className="px-6 py-4 max-w-xs break-words">
                        {banner.Link || '(Không có liên kết)'}
                      </td>
                      <td className="px-6 py-4">
                        {banner.IsActive ? (
                          <span className="text-green-600 font-bold">Hoạt động</span>
                        ) : (
                          <span className="text-red-600 font-bold">Đã ẩn</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={async () => {
                              const updatedBanner = {
                                ...banner,
                                IsActive: banner.IsActive ? 0 : 1,
                              };
                              const res = await updateBanner(banner.Id, updatedBanner);
                              if (res && (res.updated === undefined || res.updated >= 0)) {
                                setBanners(prev =>
                                  prev.map(b =>
                                    b.Id === banner.Id ? { ...b, IsActive: updatedBanner.IsActive } : b,
                                  ),
                                );
                              }
                            }}
                            className={`px-4 py-2 rounded-full text-white font-bold transition-all ${
                              banner.IsActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                            }`}
                          >
                            {banner.IsActive ? 'Ẩn' : 'Hiển thị'}
                          </button>

                          <button
                            onClick={() => openEdit(banner)}
                            className="px-4 py-2 rounded-full border border-primary text-primary font-bold hover:bg-primary/10 transition-all"
                          >
                            Sửa
                          </button>

                          <button
                            onClick={() => handleDelete(banner.Id)}
                            className="px-4 py-2 rounded-full bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all"
                          >
                            Xóa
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
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa banner' : 'Thêm banner'}</h3>
            <div className="space-y-3">
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    value={form.imageUrl}
                    onChange={e => setForm(s => ({ ...s, imageUrl: e.target.value }))}
                    placeholder="Image URL or upload file"
                    className="w-full px-3 py-2 rounded-md border"
                  />
                  <input value={link} onChange={e => setLink(e.target.value)} placeholder="Link (optional)" className="w-full px-3 py-2 rounded-md border mt-2" />
                  <input type="file" accept="image/*" onChange={async (e) => {
                    const f = e.target.files && e.target.files[0];
                    if (!f) return;
                    try {
                      setUploading(true);
                      const res = await uploadImage(f);
                      if (res && res.url) {
                        setForm(s => ({ ...s, imageUrl: res.url }));
                      }
                    } catch (err) {
                      console.error('Upload image failed', err);
                      alert('Tải ảnh lên thất bại');
                    } finally {
                      setUploading(false);
                    }
                  }} className="mt-2" />
                </div>
                <div className="w-36 h-24 rounded overflow-hidden border">
                  {form.imageUrl ? (
                    <img src={form.imageUrl} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">Preview</div>
                  )}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm(s => ({ ...s, isActive: e.target.checked }))}
                />
                <span>Đang hiển thị trên trang chủ</span>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">
                Hủy
              </button>
              <button onClick={saveBanner} className="px-4 py-2 rounded-lg bg-primary text-white">
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminBanners;
