import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, Star } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { EASE, SplitWords } from '../../components/common/Motion';

function Steam({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${35 + i * 25} 130 C ${20 + i * 25} 100, ${55 + i * 25} 85, ${38 + i * 25} 55 S ${50 + i * 25} 15, ${40 + i * 25} 5`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="animate-steam"
          style={{ animationDelay: `${i * 1.1}s`, transformBox: 'fill-box', transformOrigin: 'bottom' }}
        />
      ))}
    </svg>
  );
}

function RotatingBadge() {
  const text = 'SMALL-BATCH · HAND-BLENDED · AUTHENTIC INDIAN CHAI · ';
  return (
    <div className="relative h-32 w-32 sm:h-44 sm:w-44">
      <svg viewBox="0 0 200 200" className="absolute inset-0 animate-spin-slow text-ivory" aria-hidden>
        <defs>
          <path id="badge-circle" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <text className="fill-current text-[13.5px] font-semibold tracking-[0.32em]" style={{ fontFamily: 'var(--font-sans)' }}>
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22%] overflow-hidden rounded-full ring-1 ring-gold/60">
        <img src="/images/hero-leaf.jpg" alt="Hand-blended loose leaf tea with spices" className="h-full w-full scale-125 object-cover" />
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="grain relative isolate overflow-hidden bg-forest-deep text-ivory">
      {/* Atmosphere: soft gold glow and fine arch line-work */}
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-[720px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(201,154,67,0.20),transparent_65%)]" aria-hidden />
      <div className="pointer-events-none absolute bottom-[-30%] left-[-15%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(36,91,67,0.55),transparent_70%)]" aria-hidden />

      <div className="shell relative z-10 grid min-h-[100svh] items-center gap-12 pt-32 pb-20 lg:grid-cols-12 lg:gap-8 lg:pt-28 lg:pb-16">
        <motion.div className="lg:col-span-7" style={reduce ? undefined : { y: textY, opacity: fade }}>
          <motion.p className="eyebrow text-gold" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}>
            Authentic Indian Chai · Est. with love
          </motion.p>

          <SplitWords as="h1" immediate text={'Where Every Sip\nFeels Like _Home._'} className="display-xl mt-7 text-ivory" delay={0.35} stagger={0.08} />

          <motion.p className="mt-8 max-w-[520px] text-[17px] leading-relaxed text-ivory/75" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 1 }}>
            Discover the richness of authentic Indian chai, crafted to bring warmth, comfort and unforgettable flavour to every moment.
          </motion.p>

          <motion.div className="mt-10 flex flex-wrap gap-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 1.15 }}>
            <Link to="/teas" className="btn btn-gold">
              Discover Our Teas <ArrowRight size={16} className="btn-arrow" />
            </Link>
            <a href="#collection" className="btn btn-ghost text-ivory">
              Explore Collection
            </a>
          </motion.div>

          <motion.dl className="mt-14 grid max-w-[520px] grid-cols-3 gap-6 border-t border-ivory/15 pt-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1.35 }}>
            {[
              ['08', 'Signature blends'],
              ['4.8', 'Average rating'],
              ['₹599+', 'Free delivery'],
            ].map(([n, l], i) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="flex items-center gap-1.5 font-display text-4xl text-gold-soft">
                  {n}
                  {i === 1 && <Star size={16} className="text-gold" fill="currentColor" strokeWidth={0} />}
                </dd>
                <p className="mt-1 text-[11px] tracking-[0.16em] text-ivory/55 uppercase">{l}</p>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Arched hero photograph */}
        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
          <motion.div
            className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[6px] shadow-[0_60px_120px_-40px_rgba(0,0,0,0.6)]"
            initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 6px 6px)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 6px 6px)' }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.25 }}
          >
            <motion.img
              src="/images/hero.jpg"
              alt="A hand holding a steaming cup of chai in warm morning light"
              fetchPriority="high"
              className="h-[118%] w-full object-cover"
              style={reduce ? undefined : { y: imgY }}
              initial={reduce ? false : { scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.2, ease: EASE, delay: 0.25 }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/40 to-transparent" />
          </motion.div>

          <div className="absolute inset-3 -z-10 rounded-t-[999px] rounded-b-[6px] border border-gold/30 lg:-inset-5" aria-hidden />

          <Steam className="absolute top-[18%] left-[42%] h-24 w-20 text-ivory/50" />

          <motion.div className="absolute -bottom-10 -left-3 sm:-left-16" initial={{ opacity: 0, scale: 0.6, rotate: -40 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.4, ease: EASE, delay: 1.1 }}>
            <RotatingBadge />
          </motion.div>

          <motion.div
            className="absolute top-[14%] -right-2 rounded-2xl border border-ivory/15 bg-forest-deep/60 px-4 py-3 backdrop-blur-md sm:-right-8"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1.5 }}
          >
            <p className="text-[10px] tracking-[0.2em] text-gold uppercase">Today’s brew</p>
            <p className="font-display text-xl">Masala Chai</p>
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#intro"
        aria-label="Scroll to next section"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-ivory/50 uppercase lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        Scroll
        <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
          <ArrowDown size={14} />
        </motion.span>
      </motion.a>
    </section>
  );
}

export function TeaMarquee() {
  const items = ['Premium Assam', 'Masala Chai', 'Elaichi', 'Ginger', 'Darjeeling', 'Green Tea', 'Lemon Tea', 'Kadak Chai'];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-gold/20 bg-forest py-5 text-ivory" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-10 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-3xl whitespace-nowrap italic">
            {t}
            <svg width="16" height="16" viewBox="0 0 16 16" className="text-gold">
              <path d="M8 0c1 4 4 7 8 8-4 1-7 4-8 8-1-4-4-7-8-8 4-1 7-4 8-8Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
