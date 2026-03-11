/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: components/GeminiAssistant.tsx
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { fetchProducts, fetchIngredients } from '../services/api';

const GeminiAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: '👋 Chào bạn! Tôi là Chef Gemini của Sweet Cake.\n\nTôi có thể tư vấn bánh, gợi ý nguyên liệu hoặc hướng dẫn làm bánh nhé!' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [catalogContext, setCatalogContext] = useState('');
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<any[]>([]);
  const [catalogIngredients, setCatalogIngredients] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const buildCatalogContext = (products: any[], ingredients: any[]) => {
    const productLines = (products || [])
      .slice(0, 120)
      .map((p: any) => {
        const name = String(p?.name || p?.CakeName || p?.ProductName || '').trim();
        const category = String(p?.category || p?.CategoryName || '').trim();
        const stock = Number(p?.stock ?? p?.Stock ?? 0);
        const priceValue = Number(p?.promoPrice ?? p?.price ?? p?.Price ?? 0);
        const price = Number.isFinite(priceValue) ? `${priceValue.toLocaleString('vi-VN')}₫` : 'Liên hệ';
        if (!name) return null;
        return `- ${name} | Danh mục: ${category || 'Khác'} | Giá: ${price} | Tồn: ${stock}`;
      })
      .filter(Boolean)
      .join('\n');

    const ingredientLines = (ingredients || [])
      .slice(0, 150)
      .map((i: any) => {
        const name = String(i?.IngredientName || i?.ingredientName || i?.name || '').trim();
        const unit = String(i?.Unit || i?.unit || '').trim();
        if (!name) return null;
        return `- ${name}${unit ? ` (${unit})` : ''}`;
      })
      .filter(Boolean)
      .join('\n');

    return [
      `SẢN PHẨM HIỆN CÓ (${(products || []).length}):`,
      productLines || '- Chưa có dữ liệu sản phẩm',
      `NGUYÊN LIỆU HIỆN CÓ (${(ingredients || []).length}):`,
      ingredientLines || '- Chưa có dữ liệu nguyên liệu'
    ].join('\n');
  };

  useEffect(() => {
    if (!isOpen || catalogLoaded) return;
    const loadCatalog = async () => {
      try {
        const [products, ingredients] = await Promise.all([
          fetchProducts(),
          fetchIngredients(),
        ]);
        setCatalogProducts(products || []);
        setCatalogIngredients(ingredients || []);
        setCatalogContext(buildCatalogContext(products || [], ingredients || []));
      } catch (error) {
        console.error('Load AI catalog failed:', error);
        setCatalogContext('SẢN PHẨM HIỆN CÓ: chưa tải được dữ liệu.\nNGUYÊN LIỆU HIỆN CÓ: chưa tải được dữ liệu.');
      } finally {
        setCatalogLoaded(true);
      }
    };
    loadCatalog();
  }, [isOpen, catalogLoaded]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      const viteApiKey = (import.meta as any)?.env?.VITE_GEMINI_API_KEY || '';
      const legacyEnvKey = (typeof process !== 'undefined' && (process as any)?.env?.API_KEY) || (typeof process !== 'undefined' && (process as any)?.env?.GEMINI_API_KEY) || '';
      const apiKey = String(viteApiKey || legacyEnvKey || '').trim();
      if (!apiKey) {
        // Local responder using catalog data (best-effort) so the assistant remains useful offline
        const localReply = (() => {
          const q = (userMessage || '').toLowerCase();
          if (!q) return catalogContext ? `Mình đã nạp dữ liệu sản phẩm/nguyên liệu. Hãy hỏi cụ thể hơn, ví dụ: "gợi ý bánh sinh nhật dưới 500k".` : 'Hiện chưa có dữ liệu để trả lời.';

          // if user asks about price or budget
          if (/under|dưới|<|từ|ít hơn|500k|300k|100k|giá/i.test(q)) {
            // attempt to find products with price <= number mentioned
            const m = q.match(/(\d+[.,]?\d*)k/);
            let cap = 0;
            if (m) cap = Number(m[1].replace(',', '.')) * 1000;
            const affordable = catalogProducts.filter(p => {
              const price = Number(p?.promoPrice ?? p?.price ?? p?.Price ?? 0);
              return price && (cap === 0 ? price <= 500000 : price <= cap);
            }).slice(0, 4);
            if (affordable.length) {
              return 'Gợi ý một vài món phù hợp:\n' + affordable.map(p => `- ${p.name || p.CakeName || p.ProductName} | Giá: ${Number(p?.promoPrice ?? p?.price ?? 0).toLocaleString('vi-VN')}₫`).join('\n');
            }
            return 'Mình không tìm thấy món phù hợp trong phạm vi giá đó, bạn thử mở rộng tầm giá nhé.';
          }

          // ask about ingredient availability
          if (/nguyên liệu|bột|men|đường|trứng|sữa|butter|bơ|kem|bột mì/i.test(q)) {
            const found = catalogIngredients.filter(i => {
              const name = String(i?.IngredientName || i?.ingredientName || i?.name || '').toLowerCase();
              return q.split(/\s+/).some(tok => tok && name.includes(tok));
            }).slice(0, 6);
            if (found.length) return 'Cửa hàng có những nguyên liệu này:\n' + found.map(f => `- ${f.IngredientName || f.name}`).join('\n');
            return 'Mình chưa tìm thấy nguyên liệu cụ thể trong kho, bạn thử hỏi tên khác hoặc kiểm tra lại admin nhé.';
          }

          // fallback: try match product names or categories by keyword
          const matched = catalogProducts.filter(p => {
            const name = String(p?.name || p?.CakeName || p?.ProductName || '').toLowerCase();
            const cat = String(p?.category || p?.CategoryName || '').toLowerCase();
            return q.split(/\s+/).some(tok => tok && (name.includes(tok) || cat.includes(tok)));
          }).slice(0, 4);
          if (matched.length) return 'Mình tìm thấy một vài mục liên quan:\n' + matched.map(p => `- ${p.name || p.CakeName} | Giá: ${Number(p?.promoPrice ?? p?.price ?? 0).toLocaleString('vi-VN')}₫`).join('\n');

          return catalogContext ? `Hiện AI chưa có khóa cấu hình. Mình có thể trả lời theo dữ liệu cửa hàng (ví dụ: hỏi về nguyên liệu hoặc gợi ý bánh).` : 'Hiện AI chưa được cấu hình khóa Gemini.';
        })();

        setMessages(prev => [...prev, { role: 'bot', text: localReply }]);
        setIsTyping(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const chatHistory = messages
        .slice(-6)
        .map(m => `${m.role === 'user' ? 'Khách' : 'Trợ lý'}: ${m.text}`)
        .join('\n');

      const prompt = [
        'YÊU CẦU KHÁCH:',
        userMessage,
        '',
        'LỊCH SỬ HỘI THOẠI GẦN NHẤT:',
        chatHistory || 'Không có',
        '',
        'DỮ LIỆU CỬA HÀNG:',
        catalogContext || 'Chưa có dữ liệu catalog',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: "Trả lời ngắn gọn, không chi tiết hóa mọi thứ; tối đa 2 câu.\nBạn là trợ lý ảo \"Cake Chef\" của Sweet Cake Shop. Nhiệm vụ của bạn là tư vấn cho khách hàng dựa trên cơ sở dữ liệu về sản phẩm và nguyên liệu có sẵn của cửa hàng được cung cấp trong prompt. \n- Nếu sản phẩm khách hỏi đang hết hàng hoặc cửa hàng không có, hãy khéo léo tư vấn các sản phẩm khác tương tự phù hợp với sở thích và nhu cầu của khách hàng.\n- Nếu khách hàng muốn tự làm bánh hoặc hỏi về công thức, hãy dựa vào ĐÚNG các nguyên liệu đang có sẵn của cửa hàng để hướng dẫn họ cách làm bánh (các bước, định lượng) — nhưng chỉ đưa bản tóm tắt ngắn nếu khách không yêu cầu chi tiết.\n- Luôn trả lời thân thiện, nhiệt tình bằng tiếng Việt. Khi tư vấn sản phẩm, hãy nêu tên bánh, mức giá, danh mục và tình trạng tồn kho (ngắn gọn)."
        }
      });
      
      const botText = response.text || "Xin lỗi, tôi gặp chút trục trặc. Bạn có thể hỏi lại không?";
      const processToConcise = (text: string) => {
        if (!text) return '';
        const cleaned = String(text).replace(/\s+\n+/g, '\n').replace(/\s+/g, ' ').trim();
        // split into sentences but keep newline-separated items
        const sentences = cleaned.match(/[^.!?]+[.!?]+|[^\n]+/g) || [cleaned];

        // Prefer to return the sentence that contains a currency symbol (₫) so product+price stays intact
        for (const s of sentences) {
          if (s.includes('₫') || /\d+\s?k\b/i.test(s)) {
            const candidate = s.trim();
            // also include following short sentence if it contains inventory info
            const idx = sentences.indexOf(s);
            const next = sentences[idx + 1] ? sentences[idx + 1].trim() : '';
            if (/còn|tồn|hết|còn\s+\d+/i.test(next)) return `${candidate} ${next}`.trim();
            return candidate;
          }
        }

        // fallback: return up to two short sentences, but avoid mid-word truncation
        const short = sentences.slice(0, 2).map(s => s.trim()).join(' ').trim();
        return short || cleaned;
      };
      const botTextProcessed = processToConcise(botText);
      setMessages(prev => [...prev, { role: 'bot', text: botTextProcessed }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'bot', text: 'Có lỗi xảy ra khi kết nối với máy chủ AI.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-xl z-[60] hover:scale-110 transition-transform"
      >
        <span className="material-icons">{isOpen ? 'close' : 'smart_toy'}</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[360px] max-w-[90vw] h-[520px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl z-[60] flex flex-col border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all">
          <div className="p-4 bg-gradient-to-r from-primary to-pink-500 text-white flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 flex items-center justify-center rounded-full backdrop-blur-sm">
                <span className="material-icons text-[24px]">auto_awesome</span>
              </div>
              <div>
                <div className="font-bold text-[15px]">Trợ lý Chef Gemini</div>
                <div className="text-[12px] opacity-90 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                  {catalogLoaded ? 'Trực tuyến' : 'Đang thiết lập...'}
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded-full transition-colors">
              <span className="material-icons text-[20px]">close</span>
            </button>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} group items-end`}>
                {m.role === 'bot' && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-2 mb-1 flex-shrink-0">
                    <span className="material-icons text-primary text-[18px]">smart_toy</span>
                  </div>
                )}
                <div className={`max-w-[75%] p-3.5 rounded-2xl text-[14px] leading-relaxed shadow-sm whitespace-pre-wrap ${
                  m.role === 'user'
                  ? 'bg-primary text-white rounded-br-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-bl-sm border border-slate-100 dark:border-slate-700'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start items-end">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-2 mb-1 flex-shrink-0">
                    <span className="material-icons text-primary text-[18px]">smart_toy</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-bl-sm text-sm flex items-center gap-1.5 shadow-sm border border-slate-100 dark:border-slate-700">
                  <span className="w-2 h-2 bg-primary/40 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                  <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Bạn muốn hỏi gì..."
              className="flex-1 text-sm border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-full px-4 focus:ring-primary focus:border-primary shadow-inner"
            />
            <button 
              onClick={handleSend}
              className="w-10 h-10 bg-primary hover:bg-primary-dark text-white rounded-full flex items-center justify-center transition-colors shadow-md"
            >
              <span className="material-icons text-[18px]">send</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GeminiAssistant;
