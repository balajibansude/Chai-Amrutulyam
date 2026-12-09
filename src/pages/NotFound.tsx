import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SplitWords } from '../components/common/Motion';

export default function NotFound() {
  return (
    <section className="shell flex min-h-[80vh] flex-col items-center justify-center pt-32 pb-24 text-center">
      <p className="font-display text-[9rem] leading-none text-gold/70 italic">404</p>
      <SplitWords as="h1" immediate text={'This cup seems _empty._'} className="display-md mt-2 text-forest" />
      <p className="mt-4 max-w-md text-muted">The page you were looking for has wandered off. Let’s get you back to something warm.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">
          Back home
        </Link>
        <Link to="/teas" className="btn btn-ghost text-forest">
          Browse teas <ArrowRight size={16} className="btn-arrow" />
        </Link>
      </div>
    </section>
  );
}
