/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/ShippingPolicy.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React from 'react';

const ShippingPolicy: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-black mb-8 text-slate-800 dark:text-white tracking-tighter">Chính Sách Giao Hàng</h1>
      
      <div className="space-y-8 text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
        <section>
          <div className="flex items-center gap-3 mb-4 text-primary">
            <span className="material-icons text-3xl">local_shipping</span>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">1. Thời gian giao hàng</h2>
          </div>
          <p className="mb-3">
            - Đơn hàng nội thành: Giao trong vòng <span className="font-bold text-slate-800">2 - 4 tiếng</span> kể từ khi chốt đơn. <br/>
            - Đơn bánh đặt làm (Bánh cưới, bánh sinh nhật cắt tạo hình): Cần đặt trước ít nhất <span className="font-bold text-slate-800">24 đến 48 tiếng</span> (Tùy độ khó của bánh).
          </p>
          <p className="italic text-slate-500 text-xs">Giờ giao hàng: 08:30 - 20:30 mỗi ngày (Kể cả T7 & CN).</p>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4 text-primary">
            <span className="material-icons text-3xl">payments</span>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">2. Phí giao hàng (Theo khoảng cách)</h2>
          </div>
          <ul className="space-y-3 bg-slate-50 dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
            <li className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2">
              <span>Bán kính &lt; 3km</span>
              <span className="font-bold text-slate-800 dark:text-white pb-0">Miễn phí giao hàng</span>
            </li>
            <li className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2">
              <span>Bán kính từ 3km - 10km</span>
              <span className="font-bold text-slate-800 dark:text-white pb-0">30.000₫</span>
            </li>
            <li className="flex justify-between items-center">
              <span>Bán kính &gt; 10km</span>
              <span className="font-bold text-slate-800 dark:text-white pb-0">Thỏa thuận qua Ahamove/Grab</span>
            </li>
          </ul>
          <p className="mt-4 text-green-600 font-bold bg-green-50 p-3 rounded-lg border border-green-100 text-xs flex items-center gap-2">
            <span className="material-icons">stars</span> Đặc biệt: Miễn phí vận chuyển cho TẤT CẢ hóa đơn trên 500.000₫ (Áp dụng bán kính &lt; 10km).
          </p>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4 text-primary">
            <span className="material-icons text-3xl">info</span>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">3. Đóng gói & Bảo quản lúc giao</h2>
          </div>
          <p>
            - Kể từ quy trình làm bánh đến khi giao hàng, chúng tôi sẽ cấp một bộ dao nhựa, dĩa, và nến nhỏ đi kèm (Nếu khách hàng có yêu cầu).<br/>
            - Bánh luôn được đóng hộp giấy bìa cứng kèm đế bánh chống trượt. <br/>
            - Đối với bánh có kem lạnh, nhân viên sẽ dặn dò kiểm tra nhiệt độ hoặc trữ tủ lạnh khi vừa nhận hàng để bánh không bị chảy.
          </p>
        </section>
      </div>
    </div>
  );
};

export default ShippingPolicy;
