import type { OrderStatus } from '../../types';
import { cx } from '../../utils/format';

export const STATUS_STYLES: Record<OrderStatus, { dot: string; chip: string; color: string }> = {
  Pending: { dot: 'bg-gold', chip: 'bg-gold/15 text-[#8a6420]', color: '#C99A43' },
  Confirmed: { dot: 'bg-[#4f7f9c]', chip: 'bg-[#4f7f9c]/12 text-[#335d77]', color: '#4F7F9C' },
  Processing: { dot: 'bg-[#7d6aa8]', chip: 'bg-[#7d6aa8]/12 text-[#5c4b85]', color: '#7D6AA8' },
  Shipped: { dot: 'bg-tea', chip: 'bg-tea/12 text-tea', color: '#3B7A5C' },
  Delivered: { dot: 'bg-forest', chip: 'bg-forest text-ivory', color: '#173F32' },
  Cancelled: { dot: 'bg-terracotta', chip: 'bg-terracotta/12 text-terracotta', color: '#A85C3D' },
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const s = STATUS_STYLES[status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap', s.chip, className)}>
      <span className={cx('h-1.5 w-1.5 rounded-full', status === 'Delivered' ? 'bg-gold' : s.dot)} />
      {status}
    </span>
  );
}
