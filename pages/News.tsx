/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/News.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useEffect, useMemo, useState } from 'react';
import { fetchNews } from '../services/api';

interface NewsItem {
  Id: number;
  Title: string;
  Summary?: string | null;
  Content?: string | null;
  Type: 'article' | 'video' | string;
  MediaUrl?: string | null;
  ThumbnailUrl?: string | null;
  SourceUrl?: string | null;
  CreatedDate?: string;
}

const News: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'article' | 'video'>('all');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchNews();
      setItems(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return items;
    return items.filter(item => String(item.Type || 'article') === activeTab);
  }, [items, activeTab]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-extrabold mb-4">Góc bánh ngọt</h1>
          <p className="text-slate-500">Nơi chia sẻ kiến thức, tin tức và những câu chuyện ngọt ngào về thế giới bánh.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${activeTab === 'all' ? 'bg-primary/10 border-primary/20 text-primary' : 'border-primary/10 hover:bg-primary/5'}`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setActiveTab('article')}
            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${activeTab === 'article' ? 'bg-primary/10 border-primary/20 text-primary' : 'border-primary/10 hover:bg-primary/5'}`}
          >
            Bài báo
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${activeTab === 'video' ? 'bg-primary/10 border-primary/20 text-primary' : 'border-primary/10 hover:bg-primary/5'}`}
          >
            Video
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {loading ? (
          <div className="col-span-full text-center py-10 text-slate-500">Đang tải tin tức...</div>
        ) : filteredItems.length === 0 ? (
          <div className="col-span-full text-center py-10 text-slate-500">Chưa có tin tức phù hợp.</div>
        ) : (
          filteredItems.map(item => {
            const isVideo = item.Type === 'video';
            const published = item.CreatedDate ? new Date(item.CreatedDate).toLocaleDateString('vi-VN') : '';
            const image = item.ThumbnailUrl || '/images/products/1-2-480x720.jpg';
            const summary = item.Summary || item.Content || (isVideo ? 'Video mới từ Sweet Cake Shop.' : 'Bài viết mới từ Sweet Cake Shop.');

            return (
              <div key={item.Id} className="group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden soft-shadow border border-primary/5 transition-all hover:-translate-y-2">
                <div className="relative aspect-video overflow-hidden">
                  <img src={image} alt={item.Title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-primary uppercase">{isVideo ? 'Video' : 'Bài báo'}</span>
                </div>
                <div className="p-8">
                  <span className="text-xs text-slate-400 font-medium">{published}</span>
                  <h3 className="text-xl font-bold mt-2 mb-4 group-hover:text-primary transition-colors line-clamp-2">{item.Title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-6 line-clamp-3">{summary}</p>
                  {isVideo ? (
                    <a
                      href={item.MediaUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Xem video <span className="material-icons text-sm">play_circle</span>
                    </a>
                  ) : (
                    <a
                      href={item.SourceUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Đọc thêm <span className="material-icons text-sm">arrow_forward</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default News;
