import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EASE, SplitWords } from './Motion';

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            {it.to ? (
              <Link to={it.to} className="link-line hover:text-forest">
                {it.label}
              </Link>
            ) : (
              <span className="text-forest" aria-current="page">
                {it.label}
              </span>
            )}
            {i < items.length - 1 && <span className="text-gold">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Editorial page opener used on inner storefront pages. */
export function PageHeader({ eyebrow, title, intro, crumbs, aside }: { eyebrow: string; title: string; intro?: string; crumbs?: { label: string; to?: string }[]; aside?: ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line pt-32 pb-14 lg:pt-44 lg:pb-20">
      <div className="pointer-events-none absolute -top-24 -right-24 h-[420px] w-[420px] rounded-full border border-gold/20" aria-hidden />
      <div className="pointer-events-none absolute -top-10 -right-10 h-[420px] w-[420px] rounded-full border border-gold/10" aria-hidden />
      <div className="shell relative grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          {crumbs && <Breadcrumbs items={crumbs} />}
          <motion.p className="eyebrow mt-8 text-terracotta" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            {eyebrow}
          </motion.p>
          <SplitWords as="h1" immediate text={title} className="display-lg mt-5 text-forest" delay={0.1} />
        </div>
        {(intro || aside) && (
          <motion.div className="lg:col-span-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}>
            {intro && <p className="text-[16px] leading-relaxed text-muted">{intro}</p>}
            {aside}
          </motion.div>
        )}
      </div>
    </header>
  );
}
