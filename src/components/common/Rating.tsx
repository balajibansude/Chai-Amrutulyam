import { Star } from 'lucide-react';
import { cx } from '../../utils/format';

export function Rating({ value, reviews, className, size = 13 }: { value: number; reviews?: number; className?: string; size?: number }) {
  return (
    <div className={cx('flex items-center gap-2', className)} aria-label={`Rated ${value} out of 5${reviews ? ` from ${reviews} reviews` : ''}`}>
      <div className="flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-gold/30" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, value - i + 1)) * 100}%` }}>
              <Star size={size} className="text-gold" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        ))}
      </div>
      <span className="text-xs font-semibold tabular-nums">{value.toFixed(1)}</span>
      {reviews !== undefined && <span className="text-xs text-muted">({reviews})</span>}
    </div>
  );
}
