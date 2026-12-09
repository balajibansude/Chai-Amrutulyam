import { Link } from 'react-router-dom';
import { cx } from '../../utils/format';

/** Leaf-in-a-drop monogram used in the wordmark and favicon. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cx('h-9 w-9', className)} aria-hidden>
      <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" strokeOpacity=".35" />
      <path d="M20 8.5c5.6 4.4 8.4 9.2 8.4 14.4a8.4 8.4 0 0 1-16.8 0c0-5.2 2.8-10 8.4-14.4Z" fill="none" stroke="var(--color-gold)" strokeWidth="1.4" />
      <path d="M20 14v17M20 20.5l-3.2-2.6M20 25l3.4-2.8" stroke="var(--color-gold)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ tone = 'dark', className, compact = false }: { tone?: 'dark' | 'light'; className?: string; compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Chai Amrutulyam — home"
      className={cx('group inline-flex items-center gap-3', tone === 'light' ? 'text-ivory' : 'text-forest', className)}
    >
      <BrandMark className="h-8 w-8 shrink-0 transition-transform duration-700 ease-(--ease-silk) group-hover:rotate-[18deg] sm:h-9 sm:w-9" />
      <span className="flex flex-col leading-none whitespace-nowrap">
        <span className="font-display text-[1.2rem] font-semibold tracking-[0.02em] sm:text-[1.45rem]">
          Chai <span className="italic font-medium">Amrutulyam</span>
        </span>
        {!compact && (
          <span className={cx('mt-1 hidden text-[8.5px] font-semibold tracking-[0.42em] uppercase sm:block', tone === 'light' ? 'text-gold-soft' : 'text-gold')}>
            Nectar in every cup
          </span>
        )}
      </span>
    </Link>
  );
}
