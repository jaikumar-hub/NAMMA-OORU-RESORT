import { useEffect, useState } from 'react';
import { FiMessageSquare, FiX, FiSend } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { fetchUserSupportChats, sendSupportChatMessage } from '../services/userFeaturesService';

const QUICK_FAQS = [
  {
    q: 'Check-in & Check-out times?',
    a: 'Standard check-in is 2:00 PM and check-out is 11:00 AM. Early check-in is subject to suite availability.'
  },
  {
    q: 'Cancellation policy?',
    a: 'Free cancellation up to 48 hours prior to check-in. Verified refunds are initiated within 5–7 business days.'
  },
  {
    q: 'Airport & cab transfers?',
    a: 'All NAMMA ORU resorts provide chauffeur-driven luxury transfers upon prior request in your booking notes.'
  }
];

export default function ChatSupportWidget() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'concierge',
      message: 'Namaste! Welcome to NAMMA ORU RESORT Concierge. How may we elevate your stay today?'
    }
  ]);

  useEffect(() => {
    if (!open || !user) return;
    fetchUserSupportChats(user.uid)
      .then((history) => {
        if (history.length > 0) {
          setMessages([
            {
              id: 'welcome',
              sender: 'concierge',
              message: 'Namaste! Welcome back to NAMMA ORU RESORT Concierge.'
            },
            ...history
          ]);
        }
      })
      .catch(() => {});
  }, [open, user]);

  const handleSend = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text) return;
    setInput('');

    const userMsg = { id: `local-${Date.now()}`, sender: 'user', message: text };
    setMessages((prev) => [...prev, userMsg]);

    if (user) {
      sendSupportChatMessage(user.uid, profile?.fullName || user.displayName || 'Guest', text).catch(
        () => {}
      );
    }

    const matchedFaq = QUICK_FAQS.find((f) => f.q === text);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          sender: 'concierge',
          message:
            matchedFaq?.a ||
            'Thank you for reaching out! Our 24/7 hospitality desk has logged your message and will respond shortly via email or phone (+91 98765 43210).'
        }
      ]);
    }, 450);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="mb-3 flex h-[430px] w-80 flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-white shadow-2xl sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#0F3D2E] px-4 py-3 text-white">
              <div>
                <h4 className="font-display text-base font-bold text-[#D4AF37]">
                  24/7 Resort Concierge
                </h4>
                <p className="text-[11px] text-emerald-100/80">Instant Hospitality Support</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-emerald-100 hover:bg-emerald-800"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF9F5] p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#0F3D2E] text-white'
                        : 'border border-[#0F3D2E]/10 bg-white text-[#1B2420]'
                    }`}
                  >
                    {m.message}
                  </div>
                </div>
              ))}

              {/* Quick Suggestions */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {QUICK_FAQS.map((faq) => (
                  <button
                    key={faq.q}
                    type="button"
                    onClick={() => handleSend(faq.q)}
                    className="rounded-full border border-[#D4AF37]/50 bg-[#FBF6E6] px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E] transition hover:bg-[#D4AF37] hover:text-white"
                  >
                    {faq.q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about rooms, transfers, offers..."
                className="flex-1 rounded-xl border border-slate-200 bg-[#FAF9F5] px-3 py-2 text-xs outline-none focus:border-[#0F3D2E]"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F3D2E] text-[#D4AF37] transition hover:bg-[#16533F]"
                aria-label="Send message"
              >
                <FiSend className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-[#D4AF37] bg-[#0F3D2E] px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105"
      >
        <FiMessageSquare className="h-5 w-5 text-[#D4AF37]" />
        <span className="hidden sm:inline">Concierge</span>
      </button>
    </div>
  );
}
