/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: pages/Contact.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */


import React, { useState } from 'react';
import { sendContactMessage } from '../services/api';

const STORE_EMAIL = ((import.meta as any)?.env?.VITE_STORE_EMAIL || 'yourgmail@gmail.com').trim();

const Contact: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email,      setEmail]      = useState('');
  const [phone,      setPhone]      = useState('');
  const [title,      setTitle]      = useState('');
  const [content,    setContent]    = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !content.trim()) {
      alert('Vui lòng nhập email và nội dung liên hệ');
      return;
    }
    try {
      setSubmitting(true);
      const message = title ? `${title}\n\n${content}` : content;
      await sendContactMessage({ fullName: fullName || undefined, email: email.trim(), message });
      alert('Đã gửi tin nhắn thành công, cảm ơn bạn!');
      setFullName('');
      setEmail('');
      setPhone('');
      setTitle('');
      setContent('');
    } catch (err) {
      alert('Gửi tin nhắn thất bại, vui lòng thử lại sau');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold mb-4">Liên hệ với chúng tôi</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">Chúng tôi luôn sẵn lòng lắng nghe những ý kiến đóng góp và phản hồi từ bạn. Hãy liên hệ qua các kênh dưới đây hoặc để lại tin nhắn.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl soft-shadow border border-primary/5">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <span className="material-icons">location_on</span>
              </div>
              <div>
                <h3 className="font-bold">Địa chỉ</h3>
                <p className="text-sm text-slate-500">Khánh An , An Phú, Trung tâm thươn mại An Giang</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <span className="material-icons">phone</span>
              </div>
              <div>
                <h3 className="font-bold">Hotline</h3>
                <p className="text-sm text-slate-500">0398 834 259</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <span className="material-icons">email</span>
              </div>
              <div>
                <h3 className="font-bold">Email</h3>
                <p className="text-sm text-slate-500">{STORE_EMAIL}</p>
              </div>
            </div>
          </div>

          <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden">
            <h3 className="text-xl font-bold mb-2">Giờ mở cửa</h3>
            <ul className="text-sm space-y-2 opacity-90">
              <li className="flex justify-between"><span>Thứ 2 - Thứ 6:</span><span>08:00 - 21:00</span></li>
              <li className="flex justify-between"><span>Thứ 7 - CN:</span><span>07:30 - 22:00</span></li>
            </ul>
            <span className="material-icons absolute -bottom-4 -right-4 text-7xl opacity-20">schedule</span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 p-8 md:p-10 rounded-3xl soft-shadow border border-primary/5">
            <h2 className="text-2xl font-bold mb-8">Gửi tin nhắn cho chúng tôi</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">Họ và tên</label>
                  <input
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                    placeholder="Nguyễn Văn A"
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">Số điện thoại</label>
                  <input
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                    placeholder="090..."
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Email</label>
                <input
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                  placeholder="yourname@gmail.com"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Tiêu đề</label>
                <input
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20"
                  placeholder="Bạn muốn hỏi gì?"
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Nội dung</label>
                <textarea
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/20 h-32"
                  placeholder="Chi tiết tin nhắn..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? 'Đang gửi...' : 'Gửi tin nhắn ngay'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
