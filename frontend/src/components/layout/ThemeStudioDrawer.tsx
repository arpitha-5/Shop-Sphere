import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Palette, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  setAccentPreset,
  setCardRadius,
  setCurrency,
  setThemeStudioOpen,
  setThemeStyle,
} from '@/store/themeSlice';
import { AccentPreset, CardRadius, CurrencyCode, ThemeStyle } from '@/types';

const STYLE_PRESETS: {
  id: ThemeStyle;
  name: string;
  desc: string;
  previewBg: string;
  previewCard: string;
  previewText: string;
}[] = [
  {
    id: 'editorial',
    name: 'Editorial Luxury',
    desc: 'Warm alabaster canvas, serif headlines & tactile gallery whitespace.',
    previewBg: '#faf8f5',
    previewCard: '#ffffff',
    previewText: '#141210',
  },
  {
    id: 'minimal',
    name: 'Modern Minimal',
    desc: 'Crisp snow surfaces, geometric sans-serif typography & sharp grid clarity.',
    previewBg: '#ffffff',
    previewCard: '#f4f6f9',
    previewText: '#0b0d12',
  },
  {
    id: 'dark',
    name: 'Dark Luxury',
    desc: 'Deep obsidian surfaces, champagne gold highlights & cinematic contrast.',
    previewBg: '#09090b',
    previewCard: '#15151a',
    previewText: '#f6f5f2',
  },
];

const ACCENTS: { id: AccentPreset; label: string; hex: string }[] = [
  { id: 'bronze', label: 'Burnished Bronze', hex: '#9a6b4c' },
  { id: 'gold', label: 'Champagne Gold', hex: '#c89d47' },
  { id: 'obsidian', label: 'Obsidian Ink', hex: '#18181b' },
  { id: 'emerald', label: 'Atelier Emerald', hex: '#1b6b52' },
  { id: 'cobalt', label: 'Studio Cobalt', hex: '#2554e8' },
  { id: 'crimson', label: 'Couture Crimson', hex: '#b8323e' },
];

const RADII: { id: CardRadius; label: string }[] = [
  { id: 'sharp', label: 'Architectural (2px)' },
  { id: 'soft', label: 'Refined (12px)' },
  { id: 'rounded', label: 'Sculpted (22px)' },
];

export const ThemeStudioDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { style, accent, radius, currency, studioOpen } = useAppSelector(
    (s) => s.theme
  );

  return (
    <AnimatePresence>
      {studioOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
          onClick={() => dispatch(setThemeStudioOpen(false))}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[var(--ss-surface)] border-l border-[var(--ss-border)] p-6 overflow-y-auto flex flex-col justify-between"
          >
            <div className="space-y-7">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--ss-border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center">
                    <Palette size={18} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold">Theme Studio</h3>
                    <p className="text-xs text-[var(--ss-text-muted)]">
                      Customize the Arpitha visual experience
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(setThemeStudioOpen(false))}
                  className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                  aria-label="Close Theme Studio"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Three Premium Styles */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
                  01. Design Direction
                </h4>
                <div className="space-y-3">
                  {STYLE_PRESETS.map((preset) => {
                    const active = style === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => dispatch(setThemeStyle(preset.id))}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                          active
                            ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)]'
                            : 'border-[var(--ss-border)] hover:border-[var(--ss-text-muted)]'
                        }`}
                      >
                        <div
                          className="w-11 h-11 rounded-lg border border-black/10 shrink-0 flex items-center justify-center shadow-inner"
                          style={{ backgroundColor: preset.previewBg }}
                        >
                          <div
                            className="w-6 h-6 rounded"
                            style={{ backgroundColor: preset.previewCard }}
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-[var(--ss-text)]">
                              {preset.name}
                            </span>
                            {active && <Check size={16} className="text-[var(--ss-accent)]" />}
                          </div>
                          <p className="text-xs text-[var(--ss-text-muted)] mt-1 leading-relaxed">
                            {preset.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Colors */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
                  02. Signature Accent
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  {ACCENTS.map((item) => {
                    const active = accent === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => dispatch(setAccentPreset(item.id))}
                        className={`px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                          active
                            ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)]'
                            : 'border-[var(--ss-border)] hover:border-[var(--ss-text-muted)]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: item.hex }}
                        />
                        <span className="text-xs font-medium text-[var(--ss-text)] truncate">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Corner Radius */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
                  03. Card Geometry
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {RADII.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => dispatch(setCardRadius(r.id))}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-medium transition-all ${
                        radius === r.id
                          ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                          : 'border-[var(--ss-border)] text-[var(--ss-text)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Currency Selector */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
                  04. Store Currency
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  {(['USD', 'EUR', 'GBP', 'INR'] as CurrencyCode[]).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => dispatch(setCurrency(cur))}
                      className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                        currency === cur
                          ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                          : 'border-[var(--ss-border)] text-[var(--ss-text)]'
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--ss-border)] mt-6">
              <button
                type="button"
                onClick={() => dispatch(setThemeStudioOpen(false))}
                className="w-full ss-btn-primary py-3 text-sm font-semibold"
              >
                Done Customizing
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
