import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/format';
import { EASE } from '../common/Motion';

/** Number that counts up when it scrolls into view. */
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString('en-IN') }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const from = useRef(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setShown(value);
    const c = animate(from.current, value, { duration: 1.4, ease: EASE, onUpdate: setShown });
    from.current = value;
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref}>{format(shown)}</span>;
}

export function KpiCard({
  label,
  value,
  format,
  icon: Icon,
  sub,
  accent = false,
  index = 0,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon: LucideIcon;
  sub?: ReactNode;
  accent?: boolean;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.06 }}
      className={cx(
        'group relative overflow-hidden rounded-2xl p-5 transition-shadow duration-500 hover:shadow-[0_20px_40px_-28px_rgba(15,44,35,0.5)]',
        accent ? 'bg-forest text-ivory' : 'border border-line bg-white',
      )}
    >
      <div className="flex items-start justify-between">
        <p className={cx('text-[11px] font-semibold tracking-[0.14em] uppercase', accent ? 'text-ivory/60' : 'text-muted')}>{label}</p>
        <span className={cx('grid h-9 w-9 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[-12deg]', accent ? 'bg-gold text-forest-deep' : 'bg-cream text-forest')}>
          <Icon size={16} />
        </span>
      </div>
      <p className={cx('mt-4 font-display text-[2.4rem] leading-none tabular-nums', accent ? 'text-ivory' : 'text-forest')}>
        <CountUp value={value} format={format} />
      </p>
      {sub && <div className={cx('mt-2 text-xs', accent ? 'text-ivory/60' : 'text-muted')}>{sub}</div>}
    </motion.div>
  );
}

export function Panel({ title, description, action, children, className, delay = 0 }: { title: string; description?: string; action?: ReactNode; children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay }} className={cx('rounded-2xl border border-line bg-white p-5 sm:p-6', className)}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl leading-tight text-forest">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cx('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300', checked ? 'bg-tea' : 'bg-sand')}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={cx('h-5 w-5 rounded-full bg-white shadow', checked ? 'ml-[22px]' : 'ml-0.5')} />
    </button>
  );
}

export function SourceTag({ source }: { source: 'demo' | 'live' }) {
  return source === 'demo' ? (
    <span className="rounded-md border border-dashed border-muted/40 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-[0.1em] text-muted uppercase">Demo</span>
  ) : (
    <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-[0.1em] text-[#8a6420] uppercase">Live</span>
  );
}

export function EmptyState({ icon: Icon, title, copy, action }: { icon: LucideIcon; title: string; copy: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-cream text-gold">
        <Icon size={26} strokeWidth={1.4} />
      </span>
      <p className="mt-5 font-display text-2xl text-forest">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{copy}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export const chartTooltip = {
  contentStyle: {
    background: '#0f2c23',
    border: 'none',
    borderRadius: 12,
    color: '#FAF5EB',
    fontSize: 12,
    padding: '10px 14px',
    boxShadow: '0 20px 40px -20px rgba(0,0,0,.5)',
  },
  itemStyle: { color: '#FAF5EB' },
  labelStyle: { color: '#DFBF7F', marginBottom: 4, fontWeight: 600 },
  cursor: { stroke: '#C99A43', strokeWidth: 1, strokeDasharray: '4 4' },
};
