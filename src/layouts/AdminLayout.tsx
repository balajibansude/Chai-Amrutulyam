import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ChartNoAxesCombined, ExternalLink, LayoutDashboard, LogOut, Menu, Package, Settings, ShoppingBag, Users, X } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Switch } from '../components/admin/AdminUI';
import { BrandMark } from '../components/common/Brand';
import { EASE } from '../components/common/Motion';
import { setIncludeDemo, useIncludeDemo } from '../hooks/useAdminPrefs';
import { useOrders, useSession } from '../hooks/useStore';
import { ui } from '../hooks/useUI';
import { authService } from '../services/authService';
import type { Order } from '../types';
import { cx, initials } from '../utils/format';

export interface AdminContext {
  orders: Order[];
  includeDemo: boolean;
}

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const session = useSession()!;
  const orders = useOrders();
  const navigate = useNavigate();
  const pending = orders.filter((o) => o.status === 'Pending').length;

  return (
    <div className="grain flex h-full flex-col bg-forest-deep text-ivory">
      <div className="relative z-10 flex items-center gap-3 px-6 pt-7 pb-8">
        <BrandMark className="h-10 w-10 text-ivory" />
        <div className="leading-tight">
          <p className="font-display text-xl">Amrutulyam</p>
          <p className="text-[9px] font-semibold tracking-[0.32em] text-gold uppercase">Admin Studio</p>
        </div>
      </div>
      <nav className="relative z-10 flex-1 space-y-1 px-3" aria-label="Admin">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.24em] text-ivory/35 uppercase">Manage</p>
        <LayoutGroup id="admin-nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onNavigate} className="relative block">
              {({ isActive }) => (
                <span className={cx('relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors', isActive ? 'text-forest-deep' : 'text-ivory/70 hover:bg-white/5 hover:text-ivory')}>
                  {isActive && <motion.span layoutId="admin-active" className="absolute inset-0 rounded-xl bg-ivory" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <Icon size={17} className="relative" strokeWidth={1.7} />
                  <span className="relative font-medium">{label}</span>
                  {label === 'Orders' && pending > 0 && (
                    <span className={cx('relative ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold', isActive ? 'bg-forest text-ivory' : 'bg-gold text-forest-deep')}>{pending}</span>
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </LayoutGroup>
      </nav>
      <div className="relative z-10 space-y-3 p-4">
        <Link to="/" className="flex items-center justify-between rounded-xl border border-ivory/10 px-4 py-3 text-sm text-ivory/80 transition hover:border-gold/50 hover:text-ivory">
          View storefront <ExternalLink size={14} />
        </Link>
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-xs font-bold text-forest-deep">{initials(session.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{session.name}</p>
            <p className="truncate text-[11px] text-ivory/50">Super Admin</p>
          </div>
          <button
            onClick={() => {
              authService.logout();
              ui.toast({ title: 'Signed out of Admin Studio', tone: 'info' });
              navigate('/login');
            }}
            aria-label="Sign out"
            className="grid h-8 w-8 place-items-center rounded-full text-ivory/60 transition hover:bg-white/10 hover:text-ivory"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const location = useLocation();
  const allOrders = useOrders();
  const includeDemo = useIncludeDemo();
  const [mobileNav, setMobileNav] = useState(false);
  const orders = useMemo(() => (includeDemo ? allOrders : allOrders.filter((o) => o.source === 'live')), [allOrders, includeDemo]);
  const current = NAV.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)));

  useEffect(() => setMobileNav(false), [location.pathname]);
  useEffect(() => {
    document.title = `${current?.label ?? 'Admin'} · Chai Amrutulyam Admin`;
    return () => {
      document.title = 'Chai Amrutulyam — Where Every Sip Feels Like Home';
    };
  }, [current]);

  return (
    <div className="min-h-screen bg-[#f6f1e7]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">
        <Sidebar />
      </aside>

      <AnimatePresence>
        {mobileNav && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-forest-deep/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNav(false)} />
            <motion.aside className="absolute inset-y-0 left-0 w-[280px]" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.5, ease: EASE }}>
              <Sidebar onNavigate={() => setMobileNav(false)} />
              <button onClick={() => setMobileNav(false)} aria-label="Close navigation" className="absolute top-6 -right-14 grid h-10 w-10 place-items-center rounded-full bg-ivory text-forest">
                <X size={18} />
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-[#f6f1e7]/85 backdrop-blur-xl">
          <div className="flex h-[68px] items-center gap-4 px-4 sm:px-8">
            <button onClick={() => setMobileNav(true)} className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.24em] text-gold uppercase">Admin Studio</p>
              <h1 className="truncate font-display text-2xl leading-none text-forest">{current?.label}</h1>
            </div>
            <label className="ml-auto flex cursor-pointer items-center gap-3 rounded-full border border-line bg-white px-3 py-1.5 text-xs text-forest sm:px-4">
              <span className="hidden sm:inline">Include demo data</span>
              <span className="sm:hidden">Demo</span>
              <Switch checked={includeDemo} onChange={setIncludeDemo} label="Include seeded demo orders" />
            </label>
          </div>
          {!includeDemo && <div className="bg-gold/15 px-4 py-1.5 text-center text-[11px] font-medium text-[#8a6420] sm:px-8">Showing live orders only — seeded demo orders are hidden.</div>}
        </header>

        <motion.main key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="px-4 py-6 sm:px-8 sm:py-8">
          <OutletWithContext ctx={{ orders, includeDemo }}>
            <Outlet />
          </OutletWithContext>
        </motion.main>
      </div>
    </div>
  );
}

/* Admin pages read the filtered order list from context. */
const Ctx = createContext<AdminContext>({ orders: [], includeDemo: true });
function OutletWithContext({ ctx, children }: { ctx: AdminContext; children: ReactNode }) {
  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}
export const useAdmin = () => useContext(Ctx);
