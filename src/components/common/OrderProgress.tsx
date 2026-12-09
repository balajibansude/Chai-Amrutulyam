import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import type { Order } from '../../types';
import { cx, formatDateTime } from '../../utils/format';
import { EASE } from './Motion';

const FLOW = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'] as const;

/** Horizontal fulfilment tracker used by customers. */
export function OrderProgress({ order }: { order: Order }) {
  if (order.status === 'Cancelled')
    return (
      <p className="flex items-center gap-2 rounded-xl bg-terracotta/8 p-4 text-sm text-terracotta">
        <X size={16} /> This order was cancelled.
      </p>
    );
  const idx = FLOW.indexOf(order.status as (typeof FLOW)[number]);
  return (
    <ol className="relative grid grid-cols-5">
      <div className="absolute top-3.5 right-[10%] left-[10%] h-[2px] bg-line" aria-hidden />
      <motion.div
        className="absolute top-3.5 left-[10%] h-[2px] bg-gold"
        initial={{ width: 0 }}
        animate={{ width: `${(idx / (FLOW.length - 1)) * 80}%` }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
        aria-hidden
      />
      {FLOW.map((s, i) => {
        const at = order.history.find((h) => h.status === s)?.at;
        const done = i <= idx;
        return (
          <li key={s} className="relative flex flex-col items-center text-center">
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.12, duration: 0.5, ease: EASE }}
              className={cx('relative z-10 grid h-7 w-7 place-items-center rounded-full border-2 text-[10px]', done ? 'border-gold bg-gold text-forest-deep' : 'border-line bg-ivory text-muted')}
            >
              {done ? <Check size={13} strokeWidth={3} /> : i + 1}
            </motion.span>
            <span className={cx('mt-2 text-[10px] font-semibold tracking-[0.08em] uppercase sm:text-[11px]', done ? 'text-forest' : 'text-muted')}>{s}</span>
            {at && <span className="mt-0.5 hidden text-[10px] text-muted sm:block">{formatDateTime(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
