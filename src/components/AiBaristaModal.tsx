'use client';

import { useState } from 'react';
import { API_BASE_URL } from '@/utils/api';
import { CloseIcon, ChatIcon, SpinnerIcon } from '@/components/Icons';
import { MenuItem } from '@/types/api';

interface ChatBubble {
  id: string;
  role: 'user' | 'model';
  text: string;
  products?: MenuItem[];
}

interface AiBaristaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRecommendedItem?: (item: MenuItem) => void;
}

export default function AiBaristaModal({
  isOpen,
  onClose,
  onAddRecommendedItem,
}: AiBaristaModalProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Halo! Tanya Barista AI untuk rekomendasi menu sesuai selera pelanggan di kasir (misal: "kopi ramah lambung" atau "makan tapi bukan nasi").',
    },
  ]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatBubble = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const history = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.success || !payload.data) {
        throw new Error(payload.message || 'Gagal menghubungi Barista AI.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: String(payload.data.reply || ''),
          products: Array.isArray(payload.data.recommendedProducts)
            ? payload.data.recommendedProducts
            : [],
        },
      ]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Layanan AI sedang sibuk.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#EBE6DF] rounded-2xl max-w-lg w-full h-[540px] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-[#EBE6DF] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2">
            <ChatIcon className="w-5 h-5 text-[#6E5545]" />
            <div>
              <h3 className="text-sm font-bold text-[#2C221E]">Asisten Barista AI (Gemini)</h3>
              <p className="text-[10px] text-[#7B6E65]">Rekomendasi menu real-time dari katalog MySQL</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#7B6E65] hover:text-[#2C221E] rounded-lg cursor-pointer"
            aria-label="Tutup Barista AI"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FDFBF7]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#6E5545] text-white'
                    : 'bg-white border border-[#EBE6DF] text-[#2C221E]'
                }`}
              >
                {msg.text}
              </div>

              {msg.products && msg.products.length > 0 && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                  {msg.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white border border-[#EBE6DF] rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs shadow-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#2C221E] truncate">{prod.name}</p>
                        <p className="text-[10px] text-[#7B6E65]">
                          Rp {Number(prod.price).toLocaleString('id-ID')}
                        </p>
                      </div>
                      {onAddRecommendedItem && (
                        <button
                          type="button"
                          onClick={() => onAddRecommendedItem(prod)}
                          className="px-2.5 py-1 bg-[#F5F2EC] hover:bg-[#6E5545] hover:text-white rounded-lg text-[10px] font-bold text-[#2C221E] cursor-pointer shrink-0"
                        >
                          + Keranjang
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#7B6E65]">
              <SpinnerIcon className="w-4 h-4 text-[#6E5545]" />
              <span>Barista AI sedang meracik rekomendasi...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-700">
              {errorMsg}
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-[#EBE6DF] bg-white flex gap-2">
          <input
            type="text"
            maxLength={500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Contoh: Kopi dingin yang gak terlalu pahit..."
            className="flex-1 px-3.5 py-2 bg-[#FAF7F2] border border-[#EBE6DF] rounded-xl text-xs text-[#2C221E] outline-none focus:border-[#6E5545]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-[#6E5545] hover:bg-[#584336] disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Kirim
          </button>
        </form>
      </div>
    </div>
  );
}
