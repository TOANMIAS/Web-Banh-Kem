/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: components/TwoColumnPromo.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React from 'react';

type Props = {
  videoSrc?: string;
  title?: string;
  content?: string; // HTML or plain text
};

const TwoColumnPromo: React.FC<Props> = ({ videoSrc, title, content }) => {
  // Helper: detect YouTube and return embed URL (supports start time like t=3s)
  const getYouTubeEmbed = (url: string) => {
    try {
      const u = new URL(url, window.location.href);
      let id = '';
      let start = '';

      if (u.hostname.includes('youtu.be')) {
        id = u.pathname.slice(1);
        if (u.searchParams.has('t')) start = u.searchParams.get('t') || '';
      } else if (u.hostname.includes('youtube.com')) {
        if (u.searchParams.has('v')) id = u.searchParams.get('v') || '';
        if (u.searchParams.has('t')) start = u.searchParams.get('t') || '';
        // support embed path already
        if (!id && u.pathname.startsWith('/embed/')) id = u.pathname.split('/embed/')[1] || '';
      }

      if (!id) return null;

      // Normalize start (e.g., 3s -> 3)
      if (start && start.endsWith('s')) start = start.slice(0, -1);
      const embed = `https://www.youtube.com/embed/${id}${start ? `?start=${encodeURIComponent(start)}` : ''}`;
      return embed;
    } catch (e) {
      return null;
    }
  };

  const isYouTube = videoSrc ? (/youtube\.com|youtu\.be/).test(videoSrc) : false;
  const embedUrl = isYouTube && videoSrc ? getYouTubeEmbed(videoSrc) : null;

  return (
    <section className="two-column-promo max-w-7xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="promo-video w-full rounded-2xl overflow-hidden bg-black/5">
          {videoSrc ? (
            embedUrl ? (
              <div className="w-full h-60 md:h-96">
                <iframe
                  title={title || 'Promo video'}
                  src={embedUrl}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            ) : (
              <video controls className="w-full h-full object-cover">
                <source src={videoSrc} />
                Trình duyệt của bạn không hỗ trợ thẻ video.
              </video>
            )
          ) : (
            <div className="w-full h-60 md:h-96 flex items-center justify-center text-slate-400">Video quảng cáo sẽ xuất hiện ở đây</div>
          )}
        </div>

        <div className="promo-content">
          {title ? <h3 className="text-3xl font-black mb-4">{title}</h3> : <h3 className="text-3xl font-black mb-4">Giới thiệu video</h3>}
          {content ? (
            <div className="text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: content }} />
          ) : (
            <p className="text-slate-600">Thêm mô tả cho video quảng cáo tại đây. Nội dung có thể được quản trị viên chỉnh sửa.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default TwoColumnPromo;
