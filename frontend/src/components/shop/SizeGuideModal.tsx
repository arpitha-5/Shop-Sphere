import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, Sparkles, X } from 'lucide-react';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  category: string;
  onSelectRecommendedSize?: (size: string) => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  open,
  onClose,
  category,
  onSelectRecommendedSize,
}) => {
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(72);
  const [fitPref, setFitPref] = useState<'slim' | 'regular' | 'relaxed'>('regular');

  const computeRecommendedSize = () => {
    const score = weightKg * 0.65 + (heightCm - 150) * 0.55;
    let baseIdx = 1; // S
    if (score > 78) baseIdx = 3; // L
    else if (score > 64) baseIdx = 2; // M
    else if (score < 48) baseIdx = 0; // XS

    if (fitPref === 'relaxed') baseIdx = Math.min(4, baseIdx + 1);
    if (fitPref === 'slim') baseIdx = Math.max(0, baseIdx - 1);

    const labels = ['XS', 'S', 'M', 'L', 'XL'];
    return labels[baseIdx] ?? 'M';
  };

  const recommended = computeRecommendedSize();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl ss-card p-6 sm:p-8 max-h-[88vh] overflow-y-auto space-y-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[var(--ss-border)]">
              <div className="flex items-center gap-2.5">
                <Ruler size={18} className="text-[var(--ss-accent)]" />
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    Atelier Fit & Size Guide
                  </h3>
                  <p className="text-xs text-[var(--ss-text-muted)] capitalize">
                    {category} sizing measurements & interactive fit finder
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                aria-label="Close size guide"
              >
                <X size={18} />
              </button>
            </div>

            {/* Interactive Fit Calculator */}
            <div className="p-5 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-accent)] flex items-center gap-1.5">
                  <Sparkles size={13} /> Smart Fit Finder
                </span>
                <span className="text-sm font-bold">
                  Recommended: <span className="text-[var(--ss-accent)]">{recommended}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">
                    Height: {heightCm} cm
                  </label>
                  <input
                    type="range"
                    min={150}
                    max={200}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full accent-[var(--ss-accent)]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">
                    Weight: {weightKg} kg
                  </label>
                  <input
                    type="range"
                    min={45}
                    max={115}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full accent-[var(--ss-accent)]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Fit Preference</label>
                  <select
                    value={fitPref}
                    onChange={(e) =>
                      setFitPref(e.target.value as 'slim' | 'regular' | 'relaxed')
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--ss-surface)] border border-[var(--ss-border)]"
                  >
                    <option value="slim">Tailored / Slim</option>
                    <option value="regular">Classic Regular</option>
                    <option value="relaxed">Relaxed Drape</option>
                  </select>
                </div>
              </div>

              {onSelectRecommendedSize && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectRecommendedSize(recommended);
                    onClose();
                  }}
                  className="ss-btn-primary px-5 py-2 text-xs font-semibold"
                >
                  Apply Size {recommended}
                </button>
              )}
            </div>

            {/* Measurement Chart */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--ss-border)] text-[var(--ss-text-muted)] uppercase">
                    <th className="py-2.5">Size</th>
                    <th className="py-2.5">EU / IT</th>
                    <th className="py-2.5">Chest (in)</th>
                    <th className="py-2.5">Waist (in)</th>
                    <th className="py-2.5">Shoulder (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ss-border)]">
                  {[
                    ['XS', '44', '34–36', '27–28', '42'],
                    ['S', '46', '36–38', '29–30', '44'],
                    ['M', '48', '38–40', '31–32', '46'],
                    ['L', '50', '40–42', '33–34', '48'],
                    ['XL', '52', '42–44', '35–36', '50'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2.5 font-semibold">{row[0]}</td>
                      <td className="py-2.5">{row[1]}</td>
                      <td className="py-2.5">{row[2]}</td>
                      <td className="py-2.5">{row[3]}</td>
                      <td className="py-2.5">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
