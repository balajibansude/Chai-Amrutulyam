import { MotionConfig } from 'motion/react';
import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { BrandMark } from './components/common/Brand';
import { RequireRole } from './components/common/RouteGuards';
import { Toaster } from './components/common/Toaster';
import { StoreLayout } from './layouts/StoreLayout';
import HomePage from './pages/Home/HomePage';
import NotFound from './pages/NotFound';

const ShopPage = lazy(() => import('./pages/Shop/ShopPage'));
const ProductPage = lazy(() => import('./pages/Product/ProductPage'));
const CartPage = lazy(() => import('./pages/Cart/CartPage'));
const CheckoutPage = lazy(() => import('./pages/Checkout/CheckoutPage'));
const ConfirmationPage = lazy(() => import('./pages/Orders/ConfirmationPage'));
const AccountPage = lazy(() => import('./pages/Orders/AccountPage'));
const AuthPage = lazy(() => import('./pages/Auth/AuthPage'));
const StoryPage = lazy(() => import('./pages/Story/StoryPage'));
const ContactPage = lazy(() => import('./pages/Contact/ContactPage'));

// Admin is a separate chunk (charts etc.) — customers never download it.
const AdminLayout = lazy(() => import('./layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const Overview = lazy(() => import('./pages/Admin/Overview'));
const Orders = lazy(() => import('./pages/Admin/Orders'));
const Products = lazy(() => import('./pages/Admin/Products'));
const Customers = lazy(() => import('./pages/Admin/Customers'));
const Analytics = lazy(() => import('./pages/Admin/Analytics'));
const SettingsPage = lazy(() => import('./pages/Admin/SettingsPage'));

/** Elegant brand loader shown while a route chunk downloads. */
export function PageLoader({ full = false }: { full?: boolean }) {
  return (
    <div className={`grid place-items-center ${full ? 'min-h-screen' : 'min-h-[70vh]'}`} role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-4 text-forest">
        <BrandMark className="h-14 w-14 animate-pulse" />
        <span className="h-[2px] w-24 overflow-hidden rounded-full bg-line">
          <span className="block h-full w-1/2 animate-[marquee_1.2s_ease-in-out_infinite_alternate] bg-gold" />
        </span>
      </div>
    </div>
  );
}

const S = ({ children }: { children: ReactNode }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>;

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<HomePage />} />
            <Route path="teas" element={<S><ShopPage /></S>} />
            <Route path="teas/:slug" element={<S><ProductPage /></S>} />
            <Route path="story" element={<S><StoryPage /></S>} />
            <Route path="contact" element={<S><ContactPage /></S>} />
            <Route path="cart" element={<S><CartPage /></S>} />
            <Route path="checkout" element={<S><CheckoutPage /></S>} />
            <Route path="order/:id" element={<S><ConfirmationPage /></S>} />
            <Route path="account" element={<RequireRole role="any"><S><AccountPage /></S></RequireRole>} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="login" element={<Suspense fallback={<PageLoader full />}><AuthPage mode="login" /></Suspense>} />
          <Route path="register" element={<Suspense fallback={<PageLoader full />}><AuthPage mode="register" /></Suspense>} />

          <Route
            path="admin"
            element={
              <RequireRole role="admin">
                <Suspense fallback={<PageLoader full />}>
                  <AdminLayout />
                </Suspense>
              </RequireRole>
            }
          >
            <Route index element={<S><Overview /></S>} />
            <Route path="orders" element={<S><Orders /></S>} />
            <Route path="products" element={<S><Products /></S>} />
            <Route path="customers" element={<S><Customers /></S>} />
            <Route path="analytics" element={<S><Analytics /></S>} />
            <Route path="settings" element={<S><SettingsPage /></S>} />
          </Route>
        </Routes>
        <Toaster />
      </BrowserRouter>
    </MotionConfig>
  );
}
