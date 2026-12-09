import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { MAX_QTY } from '../../services/cartService';
import { cx } from '../../utils/format';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  size = 'md',
  label = 'Quantity',
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  size?: 'sm' | 'md';
  label?: string;
}) {
  const h = size === 'sm' ? 'h-9' : 'h-12';
  const w = size === 'sm' ? 'w-8' : 'w-11';
  return (
    <div className={cx('inline-flex items-center rounded-full border border-line bg-white/60', h)} role="group" aria-label={label}>
      <button
        type="button"
        className={cx('grid h-full place-items-center rounded-full text-forest transition hover:bg-cream disabled:opacity-30', w)}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className="relative grid w-7 place-items-center overflow-hidden text-sm font-semibold tabular-nums" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.22 }}>
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        className={cx('grid h-full place-items-center rounded-full text-forest transition hover:bg-cream disabled:opacity-30', w)}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
