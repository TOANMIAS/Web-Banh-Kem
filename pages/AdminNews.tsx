/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/AdminNews.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import { createNews, deleteNews, fetchAdminNews, updateNews, uploadImage } from '../services/api';

interface NewsItem {
  Id: number;
  Title: string;
  Summary?: string | null;
  Content?: string | null;
  Type: 'article' | 'video' | string;
  MediaUrl?: string | null;
  ThumbnailUrl?: string | null;
  SourceUrl?: string | null;
  IsActive: boolean | number;
  CreatedDate?: string;
}

// Mô tả: Trang quản trị tin tức — tạo, sửa, xóa bài viết và video
const AdminNews: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [form, setForm] = useState({
    title: '',
    summary: '',
    content: '',
    type: 'article' as 'article' | 'video',
    mediaUrl: '',
    thumbnailUrl: '',
    sourceUrl: '',
    isActive: true,
  });

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAdminNews();
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm({
      title: '',
      summary: '',
      content: '',
      type: 'article',
      mediaUrl: '',
      thumbnailUrl: '',
      sourceUrl: '',
      isActive: true,
    });
  };

  const openCreate = () => {
    setEditing(null);
    resetForm();
    setShowModal(true);
  };

  const openEdit = (item: NewsItem) => {
    setEditing(item);
    setForm({
      title: item.Title || '',
      summary: item.Summary || '',
      content: item.Content || '',
      type: item.Type === 'video' ? 'video' : 'article',
      mediaUrl: item.MediaUrl || '',
      thumbnailUrl: item.ThumbnailUrl || '',
      sourceUrl: item.SourceUrl || '',
      isActive: Boolean(item.IsActive),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      alert('Vui lòng nhập tiêu đề tin tức');
      return;
    }

    const payload = {
      title: form.title.trim(),
      summary: form.summary.trim() || undefined,
      content: form.type === 'article' ? (form.content.trim() || undefined) : undefined,
      type: form.type,
      mediaUrl: form.type === 'video' ? (form.mediaUrl.trim() || undefined) : undefined,
      thumbnailUrl: form.thumbnailUrl.trim() || undefined,
      sourceUrl: form.sourceUrl.trim() || undefined,
      isActive: form.isActive,
    };

    try {
      if (editing) {
        const res = await updateNews(editing.Id, payload);
        if (res && (res.updated === undefined || res.updated > 0)) {
          await loadData();
          setShowModal(false);
        }
      } else {
        const created = await createNews(payload as any);
        if (created) {
          setItems(prev => [created, ...prev]);
          setShowModal(false);
        }
      }
    } catch (err) {
      alert('Lỗi khi lưu tin tức');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xác nhận xóa tin tức này?')) return;
    const res = await deleteNews(id);
    if (res && res.deleted && res.deleted > 0) {
      setItems(prev => prev.filter(item => item.Id !== id));
    }
  };

  return (
    <>
      <div className="flex min-h-screen">
        <AdminSidebar active="news" />

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h1 className="text-2xl font-bold">Quản lý Tin tức</h1>
              <p className="text-slate-500">CRUD bài báo hoặc video hiển thị ở trang Tin tức.</p>
            </div>
            <button
              onClick={openCreate}
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 flex items-center gap-2"
            >
              <span className="material-icons">post_add</span>
              Thêm tin tức
            </button>
          </header>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 soft-shadow overflow-hidden">
            <table className="w-full text-left align-top">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Tiêu đề</th>
                  <th className="px-6 py-4">Loại</th>
                  <th className="px-6 py-4">Ngày tạo</th>
                  <th className="px-6 py-4">Trạng thái</th>
                  <th className="px-6 py-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">Đang tải...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">Chưa có tin tức nào.</td>
                  </tr>
                ) : (
                  items.map(item => (
                    <tr key={item.Id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4 max-w-md">
                        <div className="font-bold line-clamp-2">{item.Title}</div>
                        <div className="text-xs text-slate-500 line-clamp-2 mt-1">{item.Summary || '(Không có mô tả ngắn)'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm">{item.Type === 'video' ? 'Video' : 'Bài báo'}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{item.CreatedDate ? new Date(item.CreatedDate).toLocaleString('vi-VN') : ''}</td>
                      <td className="px-6 py-4">
                        <span className={Boolean(item.IsActive) ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                          {Boolean(item.IsActive) ? 'Hiển thị' : 'Đã ẩn'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(item)} className="px-4 py-2 rounded-full border border-primary text-primary font-bold hover:bg-primary/10 transition-all">Sửa</button>
                          <button onClick={() => handleDelete(item.Id)} className="px-4 py-2 rounded-full bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all">Xóa</button>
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
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 p-6 rounded-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Sửa tin tức' : 'Thêm tin tức'}</h3>

            <div className="space-y-3">
              <input
                value={form.title}
                onChange={e => setForm(s => ({ ...s, title: e.target.value }))}
                placeholder="Tiêu đề"
                className="w-full px-3 py-2 rounded-md border"
              />

              <textarea
                value={form.summary}
                onChange={e => setForm(s => ({ ...s, summary: e.target.value }))}
                placeholder="Mô tả ngắn"
                className="w-full px-3 py-2 rounded-md border min-h-[80px]"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="text-sm">
                  <span className="block mb-1 font-medium">Loại tin</span>
                  <select
                    value={form.type}
                    onChange={e => setForm(s => ({ ...s, type: (e.target.value === 'video' ? 'video' : 'article') }))}
                    className="w-full px-3 py-2 rounded-md border"
                  >
                    <option value="article">Bài báo</option>
                    <option value="video">Video</option>
                  </select>
                </label>

                <label className="text-sm flex items-end gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e => setForm(s => ({ ...s, isActive: e.target.checked }))}
                  />
                  <span>Hiển thị ngoài trang khách</span>
                </label>
              </div>

              {form.type === 'article' ? (
                <textarea
                  value={form.content}
                  onChange={e => setForm(s => ({ ...s, content: e.target.value }))}
                  placeholder="Nội dung bài báo"
                  className="w-full px-3 py-2 rounded-md border min-h-[140px]"
                />
              ) : (
                <div className="space-y-2">
                  <input
                    value={form.mediaUrl}
                    onChange={e => setForm(s => ({ ...s, mediaUrl: e.target.value }))}
                    placeholder="Video URL (YouTube, MP4, ...)"
                    className="w-full px-3 py-2 rounded-md border"
                  />
                  <input
                    type="file"
                    accept="video/*"
                    onChange={async e => {
                      const file = e.target.files && e.target.files[0];
                      if (!file) return;
                      try {
                        setUploadingMedia(true);
                        const res = await uploadImage(file);
                        if (res && res.url) {
                          setForm(s => ({ ...s, mediaUrl: res.url }));
                        }
                      } catch (_) {
                        alert('Tải video thất bại');
                      } finally {
                        setUploadingMedia(false);
                      }
                    }}
                  />
                  {uploadingMedia && <p className="text-xs text-slate-500">Đang tải video...</p>}
                </div>
              )}

              <input
                value={form.thumbnailUrl}
                onChange={e => setForm(s => ({ ...s, thumbnailUrl: e.target.value }))}
                placeholder="Ảnh đại diện (thumbnail URL)"
                className="w-full px-3 py-2 rounded-md border"
              />
              <input
                type="file"
                accept="image/*"
                onChange={async e => {
                  const file = e.target.files && e.target.files[0];
                  if (!file) return;
                  try {
                    setUploadingThumb(true);
                    const res = await uploadImage(file);
                    if (res && res.url) {
                      setForm(s => ({ ...s, thumbnailUrl: res.url }));
                    }
                  } catch (_) {
                    alert('Tải ảnh thất bại');
                  } finally {
                    setUploadingThumb(false);
                  }
                }}
              />
              {uploadingThumb && <p className="text-xs text-slate-500">Đang tải ảnh...</p>}

              <input
                value={form.sourceUrl}
                onChange={e => setForm(s => ({ ...s, sourceUrl: e.target.value }))}
                placeholder="Link tham khảo (tuỳ chọn)"
                className="w-full px-3 py-2 rounded-md border"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border">Hủy</button>
              <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-primary text-white">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminNews;
