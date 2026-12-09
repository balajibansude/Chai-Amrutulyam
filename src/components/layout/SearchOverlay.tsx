import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEscape, useLockBody } from '../../hooks/useLockBody';
import { useProducts } from '../../hooks/useStore';
import { ui, useUI } from '../../hooks/useUI';
import { productService } from '../../services/productService';
import { money } from '../../utils/format';
import { EASE } from '../common/Motion';

const SUGGESTIONS = ['Masala', 'Cardamom', 'Strong', 'Green', 'Ginger', 'Darjeeling'];

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen);
  const products = useProducts();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  useLockBody(open);
  useEscape(open, useCallback(() => ui.closeSearch(), []));

  useEffect(() => {
    if (open) {
      setQ('');
      setTimeout(() => input.current?.focus(), 80);
    }
  }, [open]);

  // Cmd/Ctrl + K opens search from anywhere.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ui.openSearch();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const results = useMemo(() => productService.search(products, q).slice(0, 6), [products, q]);

  const go = (to: string) => {
    ui.closeSearch();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[78]" role="dialog" aria-modal="true" aria-label="Search">
          <motion.div className="absolute inset-0 bg-forest-deep/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={ui.closeSearch} />
          <motion.div
            className="relative bg-ivory pb-8 shadow-2xl"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="shell pt-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  go(`/teas?q=${encodeURIComponent(q)}`);
                }}
                className="flex items-center gap-4 border-b-2 border-forest pb-3"
              >
                <Search size={26} className="shrink-0 text-gold" strokeWidth={1.5} />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search for a blend, spice or mood…"
                  className="w-full bg-transparent font-display text-3xl text-forest outline-none placeholder:text-muted/50 sm:text-5xl"
                  aria-label="Search products"
                />
                <button type="button" onClick={ui.closeSearch} aria-label="Close search" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition hover:rotate-90 hover:border-forest">
                  <X size={18} />
                </button>
              </form>

              {!q && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="mr-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">Popular</span>
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => setQ(s)} className="rounded-full border border-line px-4 py-1.5 text-sm text-forest transition hover:border-forest hover:bg-forest hover:text-ivory">
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {results.map((p, i) => (
                    <motion.button
                      layout
                      key={p.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      onClick={() => go(`/teas/${p.slug}`)}
                      className="group flex items-center gap-4 rounded-2xl p-2 text-left transition hover:bg-cream"
                    >
                      <img src={p.image} alt="" className="h-16 w-14 rounded-lg object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-xl leading-tight text-forest">{p.name}</span>
                        <span className="text-xs text-muted">
                          {p.category} · {money(p.price)}
                        </span>
                      </span>
                      <ArrowRight size={16} className="mr-2 -translate-x-2 text-gold opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
              {q && results.length === 0 && (
                <p className="mt-6 text-muted">
                  No blends match “{q}”. Try <button className="link-line text-forest" onClick={() => setQ('chai')}>chai</button> or{' '}
                  <button className="link-line text-forest" onClick={() => setQ('spice')}>spice</button>.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
