/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Loyalty.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React from 'react';

const Loyalty: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl md:text-5xl font-black mb-8 text-center tracking-tighter text-primary">Khách Hàng Thân Thiết</h1>
      <p className="text-center text-slate-500 mb-12 max-w-2xl mx-auto">
        Sweet Cake Shop luôn trân trọng sự đồng hành của bạn. Tham gia ngay chương trình Khách hàng thân thiết để nhận các đặc quyền không giới hạn!
      </p>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl soft-shadow border border-slate-100 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 mb-6">
            <span className="material-icons text-3xl">star_border</span>
          </div>
          <h3 className="text-xl font-black mb-2 text-slate-700">Hạng Bạc</h3>
          <p className="text-sm font-medium text-slate-500 mb-4">Chi tiêu từ 0 - 2.000.000₫</p>
          <ul className="text-sm text-slate-600 space-y-3 text-left w-full">
            <li className="flex gap-2 items-start"><span className="material-icons text-primary text-[18px]">check_circle</span> Tích lũy 1% giá trị đơn hàng</li>
            <li className="flex gap-2 items-start"><span className="material-icons text-primary text-[18px]">check_circle</span> Quà tặng sinh nhật trị giá 50k</li>
          </ul>
        </div>

        <div className="bg-gradient-to-b from-primary/10 to-transparent p-8 rounded-3xl soft-shadow border border-primary/20 flex flex-col items-center text-center transform md:-translate-y-4">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white mb-6 shadow-lg shadow-primary/30">
            <span className="material-icons text-3xl">star</span>
          </div>
          <h3 className="text-xl font-black mb-2 text-primary">Hạng Vàng</h3>
          <p className="text-sm font-medium text-slate-500 mb-4">Chi tiêu từ 2 - 5.000.000₫</p>
          <ul className="text-sm text-slate-600 space-y-3 text-left w-full">
            <li className="flex gap-2 items-start"><span className="material-icons text-primary text-[18px]">check_circle</span> Tích lũy 3% giá trị đơn hàng</li>
            <li className="flex gap-2 items-start"><span className="material-icons text-primary text-[18px]">check_circle</span> Quà tặng sinh nhật trị giá 100k</li>
            <li className="flex gap-2 items-start"><span className="material-icons text-primary text-[18px]">check_circle</span> Miễn phí giao hàng (dưới 5km)</li>
          </ul>
        </div>

        <div className="bg-slate-900 p-8 rounded-3xl soft-shadow border border-slate-800 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-amber-400 rounded-full flex items-center justify-center text-slate-900 mb-6 shadow-lg">
            <span className="material-icons text-3xl">workspace_premium</span>
          </div>
          <h3 className="text-xl font-black mb-2 text-amber-400">Hạng Kim Cương</h3>
          <p className="text-sm font-medium text-slate-400 mb-4">Chi tiêu trên 5.000.000₫</p>
          <ul className="text-sm text-slate-300 space-y-3 text-left w-full">
            <li className="flex gap-2 items-start"><span className="material-icons text-amber-400 text-[18px]">check_circle</span> Tích lũy 5% giá trị đơn hàng</li>
            <li className="flex gap-2 items-start"><span className="material-icons text-amber-400 text-[18px]">check_circle</span> Bánh kem sinh nhật cao cấp miễn phí</li>
            <li className="flex gap-2 items-start"><span className="material-icons text-amber-400 text-[18px]">check_circle</span> Miễn phí giao hàng toàn thành phố</li>
          </ul>
        </div>
      </div>
      
      <div className="mt-16 bg-primary/5 p-8 rounded-3xl">
        <h3 className="font-bold text-xl mb-4">Lưu ý & Thể lệ</h3>
        <ul className="list-disc pl-5 space-y-2 text-slate-600 text-sm">
          <li>Thứ hạng được xét duyệt lại dựa trên tổng chi tiêu trong vòng 12 tháng gần nhất kể từ ngày nâng hạng.</li>
          <li>Điểm tích lũy có thể quy đổi thành tiền trừ trực tiếp vào hóa đơn ở những lần mua sau (1 điểm = 1 VNĐ).</li>
          <li>Chương trình không áp dụng song song với các chương trình khuyến mãi lớn (tùy thông báo).</li>
        </ul>
      </div>
    </div>
  );
};

export default Loyalty;
