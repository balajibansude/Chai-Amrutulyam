import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { useEscape, useLockBody } from '../../hooks/useLockBody';
import { useSession } from '../../hooks/useStore';
import { ui, useUI } from '../../hooks/useUI';
import { Wordmark } from '../common/Brand';
import { EASE } from '../common/Motion';
import { SOCIALS, SocialIcon } from '../common/Social';
import { NAV_LINKS } from './Header';

export function MobileMenu() {
  const open = useUI((s) => s.menuOpen);
  const session = useSession();
  useLockBody(open);
  useEscape(open, useCallback(() => ui.closeMenu(), []));

  const links = [...NAV_LINKS, session ? { to: session.role === 'admin' ? '/admin' : '/account', label: session.role === 'admin' ? 'Dashboard' : 'My Account' } : { to: '/login', label: 'Sign In' }];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="grain fixed inset-0 z-[70] flex flex-col bg-forest-deep text-ivory lg:hidden"
          initial={{ clipPath: 'circle(0% at 32px 38px)' }}
          animate={{ clipPath: 'circle(150% at 32px 38px)' }}
          exit={{ clipPath: 'circle(0% at 32px 38px)' }}
          transition={{ duration: 0.75, ease: EASE }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="shell relative z-10 flex h-[76px] items-center justify-between">
            <span onClick={ui.closeMenu}>
              <Wordmark tone="light" />
            </span>
            <button onClick={ui.closeMenu} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-ivory/20">
              <X size={20} />
            </button>
          </div>
          <nav className="shell relative z-10 flex flex-1 flex-col justify-center gap-1" aria-label="Mobile">
            {links.map((l, i) => (
              <motion.div key={l.to} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07, duration: 0.7, ease: EASE }}>
                <NavLink
                  to={l.to}
                  end={l.to === '/'}
                  onClick={ui.closeMenu}
                  className={({ isActive }) =>
                    `group flex items-baseline justify-between border-b border-ivory/10 py-4 font-display text-[2.6rem] leading-none ${isActive ? 'text-gold' : ''}`
                  }
                >
                  <span>
                    <span className="mr-4 align-top font-sans text-[11px] tracking-[0.2em] text-gold-soft">0{i + 1}</span>
                    {l.label}
                  </span>
                  <ArrowUpRight className="opacity-40 transition group-hover:rotate-45 group-hover:opacity-100" />
                </NavLink>
              </motion.div>
            ))}
          </nav>
          <motion.div className="shell relative z-10 flex items-center justify-between pb-8 text-ivory/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <span className="text-xs tracking-[0.2em] uppercase">Brewed with love in India</span>
            <span className="flex gap-3">
              {SOCIALS.slice(0, 3).map((s) => (
                <span key={s} aria-label={`${s} (placeholder)`}>
                  <SocialIcon name={s} />
                </span>
              ))}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
