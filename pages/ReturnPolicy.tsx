/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/ReturnPolicy.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React from 'react';

const ReturnPolicy: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-black mb-8 text-slate-800 dark:text-white tracking-tighter">Chính Sách Đổi Trả</h1>
      
      <div className="space-y-8 text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
        
        <p className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm italic">
          Bánh ngọt, thực phẩm là một ngành hàng đặc biệt và có hạn sử dụng ngắn. Chúng tôi rất mong quý khách thông cảm kiểm tra kỹ sản phẩm trước khi thanh toán và nhận hàng.
        </p>

        <section>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-3">1. Các trường hợp được Đổi / Trả</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Bánh bị hư hỏng, biến dạng, đổ vỡ vật lý nghiêm trọng <strong>trong quá trình nhân viên shipper giao hàng</strong>.</li>
            <li>Giao sai mẫu bánh, sai kích thước hoặc thiếu phụ kiện đã đặt (sai lời chúc, sai hình trang trí đã chốt với tư vấn viên).</li>
            <li>Bánh có mùi vị lạ bất thường do lỗi từ bếp ngay tại thời điểm cắt bánh.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-3">2. Các trường hợp KHÔNG Đổi / Trả</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Khách hàng đã nhận hàng, ký xác nhận hoặc thanh toán với shipper nhưng sau đó tự làm rơi vỡ, bảo quản sai cách (để nắng nóng) gây hỏng bánh.</li>
            <li>Trường hợp khách hàng <span className="font-bold border-b border-rose-400">tự gọi xe ngoài</span> (không qua dịch vụ vận chuyển của tiệm), cửa hàng sẽ không chịu trách nhiệm đổi trả nếu hỏng hóc trong quá trình vận chuyển.</li>
            <li>Muốn đổi trả vị bánh vì không hợp khẩu vị cá nhân mặc dù bánh không có mùi vị hư hỏng.</li>
          </ul>
        </section>

        <section className="bg-primary/5 p-6 rounded-2xl border border-primary/10">
          <h2 className="text-xl font-bold text-primary mb-3">3. Quy trình giải quyết & Hoàn tiền</h2>
          <p className="mb-4">
            Nếu gặp sự cố, xin vui lòng:
          </p>
          <ol className="list-decimal pl-5 space-y-2 mb-4 font-medium text-slate-700">
            <li>Khoan nhận hàng, chụp lại hình ảnh thực tế của bánh ngay lúc đó.</li>
            <li>Gọi ngay cho Hotline: <a href="tel:0398834259" className="text-primary font-bold hover:underline">0398834259</a> hoặc nhắn tin qua Zalo cửa hàng kèm hình minh chứng.</li>
          </ol>
          <p>
            <strong>Hướng xử lý:</strong><br/>
            - <strong>Sửa chữa:</strong> Nếu là lỗi nhỏ, cửa hàng sẽ thu hồi bánh và làm lại hình dáng/ chữ trong vòng vài giờ.<br/>
            - <strong>Tặng mới hoặc Hoàn tiền:</strong> Nếu bánh hỏng nặng do shipper, cửa hàng sẽ hoàn trả 100% tiền qua tài khoản ngân hàng hoặc cấp cho khách thẻ giảm giá/Bánh mới miễn phí tuỳ theo thương lượng.
          </p>
        </section>

      </div>
    </div>
  );
};

export default ReturnPolicy;
