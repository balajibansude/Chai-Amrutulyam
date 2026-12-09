import { motion } from 'motion/react';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isEmail } from '../../utils/validation';
import { Wordmark } from '../common/Brand';
import { SOCIALS, SocialIcon } from '../common/Social';

export function NewsletterForm({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle');
  const light = tone === 'light';
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setState(isEmail(email) ? 'done' : 'error');
      }}
      className="w-full"
    >
      <div className={`flex items-center gap-2 border-b pb-2 transition-colors ${light ? 'border-forest/30 focus-within:border-forest' : 'border-ivory/25 focus-within:border-gold'}`}>
        <label htmlFor={`nl-${tone}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-${tone}`}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setState('idle');
          }}
          disabled={state === 'done'}
          placeholder="Your email address"
          className={`min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none ${light ? 'text-forest placeholder:text-forest/45' : 'text-ivory placeholder:text-ivory/40'}`}
        />
        <motion.button
          whileTap={{ scale: 0.92 }}
          aria-label="Subscribe"
          disabled={state === 'done'}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${light ? 'bg-forest text-ivory hover:bg-tea' : 'bg-gold text-forest-deep hover:bg-gold-soft'}`}
        >
          {state === 'done' ? <Check size={18} /> : <ArrowRight size={18} />}
        </motion.button>
      </div>
      <p className={`mt-2 min-h-5 text-xs ${state === 'error' ? 'text-terracotta' : light ? 'text-forest/60' : 'text-ivory/50'}`} aria-live="polite">
        {state === 'done' ? 'Thank you — you’re on the list. (Demo: no email is sent.)' : state === 'error' ? 'Please enter a valid email address.' : 'Brewing notes, new blends & quiet offers. No spam.'}
      </p>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-forest-deep text-ivory">
      <div className="shell relative z-10 grid gap-14 pt-20 pb-12 lg:grid-cols-12 lg:pt-28">
        <div className="lg:col-span-4">
          <Wordmark tone="light" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ivory/65">
            Authentic Indian chai, blended in small batches and made to be shared — because the best conversations begin over a cup of tea.
          </p>
          <div className="mt-8 flex gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s}
                href="#"
                onClick={(e) => e.preventDefault()}
                aria-label={`${s} (link coming soon)`}
                title={`${s} — placeholder`}
                className="grid h-11 w-11 place-items-center rounded-full border border-ivory/15 text-ivory/70 transition duration-500 hover:-translate-y-1 hover:border-gold hover:text-gold"
              >
                <SocialIcon name={s} />
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-5">
          <FooterCol title="Explore">
            <FooterLink to="/teas">All teas</FooterLink>
            <FooterLink to="/teas?category=Masala+%26+Spiced">Masala & Spiced</FooterLink>
            <FooterLink to="/teas?category=Black+Tea">Black teas</FooterLink>
            <FooterLink to="/teas?category=Green+%26+Light">Green & Light</FooterLink>
          </FooterCol>
          <FooterCol title="Company">
            <FooterLink to="/story">Our story</FooterLink>
            <FooterLink to="/contact">Contact</FooterLink>
            <FooterLink to="/account">My orders</FooterLink>
            <FooterLink to="/login">Sign in</FooterLink>
          </FooterCol>
          <FooterCol title="Get in touch">
            <span className="flex items-start gap-2 text-ivory/65">
              <Mail size={14} className="mt-1 shrink-0 text-gold" /> Email to be added
            </span>
            <span className="flex items-start gap-2 text-ivory/65">
              <Phone size={14} className="mt-1 shrink-0 text-gold" /> +91 XXXXX XXXXX
            </span>
            <span className="flex items-start gap-2 text-ivory/65">
              <MapPin size={14} className="mt-1 shrink-0 text-gold" /> Store address to be added
            </span>
          </FooterCol>
        </div>

        <div className="lg:col-span-3">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-gold uppercase">The Chai Letter</p>
          <p className="mt-3 mb-5 font-display text-2xl leading-snug">A slower kind of inbox, steeped in good things.</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="relative z-10 overflow-hidden" aria-hidden>
        <p className="shell font-display text-[18vw] leading-[0.8] font-medium whitespace-nowrap text-ivory/[0.06] select-none lg:text-[15vw]">
          Amrutulyam
        </p>
      </div>

      <div className="relative z-10 border-t border-ivory/10">
        <div className="shell flex flex-col gap-3 py-6 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Chai Amrutulyam. All rights reserved.</span>
          <span>Demo storefront · Contact details shown are placeholders · Prices in INR</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-5 text-[11px] font-semibold tracking-[0.24em] text-gold uppercase">{title}</p>
      <div className="flex flex-col gap-3 text-sm">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="link-line w-fit text-ivory/75 transition-colors hover:text-ivory">
      {children}
    </Link>
  );
}
