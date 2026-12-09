import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../../hooks/useStore';
import type { Role } from '../../types';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Client-side route protection — DEMO ONLY.
 * Prevents accidental access in the UI; real protection must be enforced by a server.
 */
export function RequireRole({ role, children }: { role: Role | 'any'; children: ReactNode }) {
  const session = useSession();
  const location = useLocation();
  if (!session) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (role !== 'any' && session.role !== role)
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-6 text-center">
        <div className="max-w-md">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-terracotta/10 text-terracotta">
            <ShieldAlert size={32} strokeWidth={1.4} />
          </span>
          <h1 className="mt-6 text-5xl text-forest">Staff only</h1>
          <p className="mt-3 text-muted">
            You’re signed in as <b className="text-forest">{session.email}</b>, which doesn’t have access to the admin studio. Please sign in with an administrator account.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/" className="btn btn-primary">
              Back to store
            </Link>
            <Link to="/account" className="btn btn-ghost text-forest">
              My account
            </Link>
          </div>
        </div>
      </div>
    );
  return <>{children}</>;
}
