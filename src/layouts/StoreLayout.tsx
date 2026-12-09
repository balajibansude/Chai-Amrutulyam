import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CartDrawer } from '../components/cart/CartDrawer';
import { EASE } from '../components/common/Motion';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { MobileMenu } from '../components/layout/MobileMenu';
import { SearchOverlay } from '../components/layout/SearchOverlay';
import { ui } from '../hooks/useUI';

/** Storefront chrome + cross-fade page transitions. */
export function StoreLayout() {
  const location = useLocation();

  useEffect(() => {
    ui.closeMenu();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <Header />
      <MobileMenu />
      <SearchOverlay />
      <CartDrawer />
      {/* Enter transition keyed by route; <Outlet/> stays live for query-string updates. */}
      <motion.main id="main" key={location.pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }} className="min-h-[70vh]">
        <Outlet />
      </motion.main>
      <Footer />
    </>
  );
}
