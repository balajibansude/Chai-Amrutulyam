import { AnimatePresence, motion } from 'motion/react';
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cx } from '../../utils/format';

interface Base {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.p id={id} className="field-error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function TextField({ label, error, hint, className, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {props.required && <span className="text-terracotta"> *</span>}
      </label>
      <input id={id} className="field" aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props} />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      <ErrorText id={`${id}-e`} error={error} />
    </div>
  );
}

export function SelectField({ label, error, className, children, ...props }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {props.required && <span className="text-terracotta"> *</span>}
      </label>
      <select id={id} className={cx('field appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10')} aria-invalid={!!error}
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='m1 1 5 5 5-5' fill='none' stroke='%23173F32' stroke-width='1.5'/%3E%3C/svg%3E\")" }}
        {...props}>
        {children}
      </select>
      <ErrorText id={`${id}-e`} error={error} />
    </div>
  );
}
