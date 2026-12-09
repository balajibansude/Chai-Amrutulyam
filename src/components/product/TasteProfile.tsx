import { motion } from 'motion/react';
import type { TastingNote } from '../../types';
import { cx } from '../../utils/format';
import { EASE } from '../common/Motion';

export function TasteProfile({ profile, className, tone = 'dark' }: { profile: TastingNote[]; className?: string; tone?: 'dark' | 'light' }) {
  return (
    <dl className={cx('grid grid-cols-2 gap-x-8 gap-y-4', className)}>
      {profile.map((n, i) => (
        <div key={n.label}>
          <div className="flex justify-between text-[11px] font-semibold tracking-[0.16em] uppercase">
            <dt className={tone === 'dark' ? 'text-muted' : 'text-ivory/60'}>{n.label}</dt>
            <dd className={tone === 'dark' ? 'text-forest' : 'text-ivory'}>{n.value}/5</dd>
          </div>
          <div className={cx('mt-2 flex gap-1')} aria-hidden>
            {[1, 2, 3, 4, 5].map((s) => (
              <motion.span
                key={s}
                className={cx('h-[3px] flex-1 origin-left rounded-full', s <= n.value ? 'bg-gold' : tone === 'dark' ? 'bg-line' : 'bg-ivory/15')}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 + s * 0.05 }}
              />
            ))}
          </div>
        </div>
      ))}
    </dl>
  );
}
