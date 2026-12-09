import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { ui, useUI } from '../../hooks/useUI';
import { EASE } from './Motion';

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-[90] flex flex-col items-end gap-3 sm:left-auto" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, transition: { duration: 0.3 } }}
            transition={{ duration: 0.55, ease: EASE }}
            className="pointer-events-auto flex w-full items-center gap-4 rounded-2xl bg-forest-deep p-3 pr-4 text-ivory shadow-[0_24px_60px_-20px_rgba(15,44,35,0.7)] sm:w-[360px]"
          >
            {t.image ? (
              <img src={t.image} alt="" className="h-14 w-12 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
                {t.tone === 'error' ? <CircleAlert size={18} className="text-gold-soft" /> : t.tone === 'success' ? <CircleCheck size={18} className="text-gold" /> : <Info size={18} />}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                {t.image && <CircleCheck size={14} className="text-gold" />}
                {t.title}
              </p>
              {t.description && <p className="truncate text-xs text-ivory/70">{t.description}</p>}
              {t.image && (
                <button onClick={() => { ui.dismiss(t.id); ui.openCart(); }} className="link-line mt-1 text-xs font-semibold text-gold-soft">
                  View bag
                </button>
              )}
            </div>
            <button onClick={() => ui.dismiss(t.id)} aria-label="Dismiss notification" className="grid h-8 w-8 place-items-center rounded-full text-ivory/60 hover:bg-white/10 hover:text-ivory">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
