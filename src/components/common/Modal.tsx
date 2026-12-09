import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEscape, useLockBody } from '../../hooks/useLockBody';
import { cx } from '../../utils/format';
import { EASE } from './Motion';

/** Centered dialog with a soft scale/blur entrance. Focus moves into the panel on open. */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useLockBody(open);
  useEscape(open, onClose);
  useEffect(() => {
    if (open) requestAnimationFrame(() => panel.current?.focus());
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-forest-deep/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.5, ease: EASE }}
            className={cx(
              'relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-ivory p-6 shadow-2xl outline-none sm:rounded-3xl sm:p-8',
              size === 'sm' && 'sm:max-w-md',
              size === 'md' && 'sm:max-w-xl',
              size === 'lg' && 'sm:max-w-3xl',
            )}
          >
            <div className="mb-6 flex items-start justify-between gap-6">
              <div>
                <h2 id={id} className="text-3xl text-forest">
                  {title}
                </h2>
                {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
              </div>
              <button onClick={onClose} aria-label="Close dialog" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition hover:rotate-90 hover:border-forest">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  tone?: 'danger' | 'default';
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <div className="text-sm leading-relaxed text-muted">{message}</div>
      <div className="mt-8 flex justify-end gap-3">
        <button className="btn btn-ghost text-forest" onClick={onCancel}>
          Cancel
        </button>
        <button className={cx('btn', tone === 'danger' ? 'bg-terracotta text-ivory hover:bg-[#8f4c31]' : 'btn-primary')} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
