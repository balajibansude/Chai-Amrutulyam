import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart, useSession } from '../../hooks/useStore';
import { ui, useUI } from '../../hooks/useUI';
import { authService } from '../../services/authService';
import { cx } from '../../utils/format';
import { Wordmark } from '../common/Brand';
import { EASE } from '../common/Motion';

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/teas', label: 'Our Teas' },
  { to: '/story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

/** Pages whose first section is a dark, full-bleed hero the header can float over. */
const TRANSPARENT_ROUTES = ['/', '/story'];

export function Header() {
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const overHero = TRANSPARENT_ROUTES.includes(pathname) && !scrolled;

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 420 && y > prev + 4 ? true : y < prev - 4 ? false : hidden);
  });

  useEffect(() => {
    setHidden(false);
    setScrolled(window.scrollY > 40);
  }, [pathname]);

  return (
    <motion.header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color,border-color] duration-500',
        overHero ? 'border-b border-ivory/10 bg-transparent text-ivory' : 'border-b border-line/70 bg-ivory/85 text-forest shadow-[0_8px_30px_-24px_rgba(23,63,50,0.4)] backdrop-blur-xl',
      )}
      onFocusCapture={() => setHidden(false)}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div className="shell grid h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 lg:h-[88px]">
        {/* Left — desktop nav / mobile menu */}
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className="link-line text-[13px] font-medium tracking-[0.04em]">
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={ui.toggleMenu} className="-ml-2 grid h-11 w-11 place-items-center rounded-full lg:hidden" aria-label="Open menu">
          <Menu size={22} strokeWidth={1.5} />
        </button>

        <Wordmark tone={overHero ? 'light' : 'dark'} className="justify-self-center" compact={false} />

        <div className="flex items-center justify-end gap-1 sm:gap-2">
          <IconButton label="Search teas" onClick={ui.openSearch}>
            <Search size={19} strokeWidth={1.6} />
          </IconButton>
          <span className="hidden sm:block">
            <AccountMenu />
          </span>
          <BagButton />
        </div>
      </div>
    </motion.header>
  );
}

function IconButton({ label, onClick, children, className }: { label: string; onClick?: () => void; children: React.ReactNode; className?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      aria-label={label}
      className={cx('relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 hover:bg-current/[0.07]', className)}
    >
      {children}
    </motion.button>
  );
}

function BagButton() {
  const { count } = useCart();
  const pulse = useUI((s) => s.cartPulse);
  return (
    <IconButton label={`Open bag, ${count} item${count === 1 ? '' : 's'}`} onClick={ui.openCart}>
      <motion.span key={pulse} animate={pulse ? { rotate: [0, -14, 10, -6, 0], scale: [1, 1.18, 1] } : undefined} transition={{ duration: 0.6 }}>
        <ShoppingBag size={19} strokeWidth={1.6} />
      </motion.span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18 }}
            className="absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-forest-deep"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </IconButton>
  );
}

function AccountMenu() {
  const session = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  if (!session)
    return (
      <IconButton label="Sign in" onClick={() => navigate('/login')}>
        <User size={19} strokeWidth={1.6} />
      </IconButton>
    );

  return (
    <div className="relative" ref={ref}>
      <IconButton label="Account menu" onClick={() => setOpen((o) => !o)}>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-[12px] font-bold text-forest-deep">{session.name[0]?.toUpperCase()}</span>
      </IconButton>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="absolute top-[calc(100%+10px)] right-0 w-64 origin-top-right overflow-hidden rounded-2xl border border-line bg-ivory p-2 text-forest shadow-[0_30px_60px_-30px_rgba(15,44,35,0.5)]"
            role="menu"
          >
            <div className="px-3 pt-2 pb-3">
              <p className="font-display text-xl">Namaste, {session.name.split(' ')[0]}</p>
              <p className="truncate text-xs text-muted">{session.email}</p>
            </div>
            <div className="h-px bg-line" />
            {session.role === 'admin' && (
              <MenuLink to="/admin" icon={<LayoutDashboard size={16} />} onClick={() => setOpen(false)}>
                Admin dashboard
              </MenuLink>
            )}
            <MenuLink to="/account" icon={<Package size={16} />} onClick={() => setOpen(false)}>
              My orders
            </MenuLink>
            <button
              role="menuitem"
              onClick={() => {
                authService.logout();
                setOpen(false);
                ui.toast({ title: 'Signed out', description: 'See you again soon.', tone: 'info' });
                navigate('/');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-cream"
            >
              <LogOut size={16} /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuLink({ to, icon, children, onClick }: { to: string; icon: React.ReactNode; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link role="menuitem" to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-cream">
      {icon}
      {children}
    </Link>
  );
}
