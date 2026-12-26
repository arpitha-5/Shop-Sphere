import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, ShoppingBag, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { addToCart } from '@/store/cartSlice';
import { conciergeService } from '@/services/shopService';
import { Product } from '@/types';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatCurrency } from '@/utils/pricing';

interface Message {
  id: string;
  sender: 'user' | 'concierge';
  text: string;
  products?: Product[];
}

const QUICK_PROMPTS = [
  'Gifts under $200',
  'Winter cashmere coat',
  'Noise cancelling headphones',
  'Evening silk dress',
];

export const ConciergeWidget: React.FC = () => {
  const dispatch = useAppDispatch();
  const catalogProducts = useAppSelector((s) => s.catalog.products);
  const currency = useAppSelector((s) => s.theme.currency);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'concierge',
      text: 'Welcome to the Arpitha style assistant. Tell me your occasion, style, or budget and I will help narrow the collection.',
    },
  ]);

  const localRecommend = (query: string): { reply: string; products: Product[] } => {
    const q = query.toLowerCase();
    const budgetMatch = q.match(/(?:under|below|<|max)\s*\$?\s*(\d+)/i);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;
    const words = q.split(/\s+/).filter((w) => w.length > 2);

    let filtered = catalogProducts.map((p) => {
      let score = p.rating;
      const hay = `${p.name} ${p.brand} ${p.category} ${p.shortDescription}`.toLowerCase();
      for (const w of words) {
        if (hay.includes(w)) score += 6;
      }
      return { p, score };
    });

    if (maxBudget) {
      filtered = filtered.filter((item) => item.p.price <= maxBudget);
    }
    filtered.sort((a, b) => b.score - a.score);
    const picks = filtered.slice(0, 3).map((i) => i.p);
    return {
      reply: maxBudget
        ? `Curated selections under $${maxBudget}:`
        : 'Here are curated pieces from our Atelier tailored to your request:',
      products: picks.length > 0 ? picks : catalogProducts.slice(0, 3),
    };
  };

  const sendQuery = async (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || loading) return;

    const userMsg: Message = { id: `u-${Date.now()}`, sender: 'user', text: cleaned };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiRes = await conciergeService.recommend(cleaned);
      const result = apiRes ?? localRecommend(cleaned);
      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          sender: 'concierge',
          text: result.reply,
          products: result.products,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 ss-btn-primary px-4 py-3 shadow-2xl inline-flex items-center gap-2 text-xs font-semibold"
        aria-label="Open Style Concierge"
      >
        <Sparkles size={16} />
        <span className="hidden sm:inline">Style Concierge</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-md h-[540px] ss-card overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-4 border-b border-[var(--ss-border)] bg-[var(--ss-surface-elevated)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] flex items-center justify-center">
                  <Sparkles size={15} />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold leading-tight">
                    Atelier Style Concierge
                  </h4>
                  <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">
                    Live Catalog Advisor
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--ss-surface)]"
                aria-label="Close concierge"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] rounded-br-sm'
                        : 'bg-[var(--ss-surface-elevated)] text-[var(--ss-text)] rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>

                  {m.products && m.products.length > 0 && (
                    <div className="mt-2.5 w-full space-y-2">
                      {m.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-2.5 rounded-xl border border-[var(--ss-border)] bg-[var(--ss-surface)] flex items-center gap-3"
                        >
                          <Link
                            to={`/product/${prod.id}`}
                            onClick={() => setOpen(false)}
                            className="w-12 h-14 rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]"
                          >
                            <SafeImage
                              src={prod.images[0]}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/product/${prod.id}`}
                              onClick={() => setOpen(false)}
                              className="text-xs font-semibold block truncate hover:text-[var(--ss-accent)]"
                            >
                              {prod.name}
                            </Link>
                            <span className="text-[11px] font-semibold text-[var(--ss-accent)]">
                              {formatCurrency(prod.price, currency)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              dispatch(addToCart({ product: prod }));
                              toast.success(`Added ${prod.name} to bag`);
                            }}
                            className="p-2 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] hover:bg-[var(--ss-accent)] hover:text-[var(--ss-accent-contrast)] transition-colors"
                            aria-label="Add recommended product"
                          >
                            <ShoppingBag size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs text-[var(--ss-text-muted)] italic">
                  Curating recommendations...
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 border-t border-[var(--ss-border)] flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuery(q)}
                  className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-[var(--ss-surface-elevated)] hover:bg-[var(--ss-accent-soft)] hover:text-[var(--ss-accent)] shrink-0 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(input);
              }}
              className="p-3 border-t border-[var(--ss-border)] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for coats, tech, gifts under $250..."
                className="flex-1 px-3.5 py-2 rounded-full bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
              />
              <button
                type="submit"
                disabled={loading}
                className="ss-btn-primary p-2.5"
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
