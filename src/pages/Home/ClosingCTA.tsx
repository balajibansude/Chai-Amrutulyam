import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal, RevealImage, SplitWords } from '../../components/common/Motion';
import { NewsletterForm } from '../../components/layout/Footer';

export function ClosingCTA() {
  return (
    <section className="py-24 lg:py-36">
      <div className="shell">
        <div className="relative grid overflow-hidden rounded-[6px] bg-gold/90 lg:grid-cols-2">
          <div className="relative z-10 order-2 p-8 sm:p-12 lg:order-1 lg:p-20">
            <Reveal>
              <p className="eyebrow text-forest">Join the chai circle</p>
            </Reveal>
            <SplitWords text={'Make Every Moment a Chai _Moment._'} className="display-md mt-6 text-forest-deep [&_.text-gold]:text-ivory" />
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-[16px] leading-relaxed text-forest-deep/75">
                Be the first to taste new blends, seasonal spice editions and brewing rituals from across India — delivered gently to your inbox.
              </p>
              <div className="mt-10 max-w-md">
                <NewsletterForm tone="light" />
              </div>
              <Link to="/teas" className="mt-8 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.18em] text-forest-deep uppercase">
                <span className="link-line">Or start shopping now</span> <ArrowRight size={14} />
              </Link>
            </Reveal>
          </div>
          <RevealImage src="/images/share.jpg" alt="Cups of chai shared around a wooden table" className="order-1 min-h-[320px] lg:order-2 lg:min-h-full" direction="right" parallax={4} />
        </div>
      </div>
    </section>
  );
}
