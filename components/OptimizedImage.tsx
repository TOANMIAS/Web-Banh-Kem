/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: components/OptimizedImage.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useEffect, useState } from 'react';

type Props = {
  src: string;
  alt?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  sizes?: string;
  srcSet?: string;
  loading?: 'lazy' | 'eager';
};

function toVariant(src: string, ext: string) {
  return src.replace(/\.(jpe?g|png)$/i, `.${ext}`);
}

// Mô tả: Component ảnh tối ưu, thử load AVIF/WebP trước rồi fallback
const OptimizedImage: React.FC<Props> = ({ src, alt = '', className, width, height, sizes, srcSet, loading = 'lazy' }) => {
  const [hasAvif, setHasAvif] = useState(false);
  const [hasWebp, setHasWebp] = useState(false);

  useEffect(() => {
    if (!src) return;
    const avif = toVariant(src, 'avif');
    const webp = toVariant(src, 'webp');

    const check = (url: string, cb: (ok: boolean) => void) => {
      const img = new Image();
      img.onload = () => cb(true);
      img.onerror = () => cb(false);
      img.src = url;
    };

    check(avif, ok => { if (ok) setHasAvif(true); else {
      // still check webp if avif missing
      check(webp, ok2 => { if (ok2) setHasWebp(true); });
    }});

    // also check webp in parallel in case avif isn't available
    check(webp, ok => { if (ok) setHasWebp(true); });
  }, [src]);

  if (!src) return <img src={src} alt={alt} className={className} />;

  const avif = toVariant(src, 'avif');
  const webp = toVariant(src, 'webp');

  return (
    <picture>
      {hasAvif && <source srcSet={avif} type="image/avif" />}
      {hasWebp && <source srcSet={webp} type="image/webp" />}
      <img
        src={src}
        alt={alt}
        className={className}
        loading={loading}
        decoding="async"
        width={width}
        height={height}
        sizes={sizes}
        srcSet={srcSet}
      />
    </picture>
  );
};

export default OptimizedImage;
