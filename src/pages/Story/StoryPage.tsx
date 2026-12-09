import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { EASE, Reveal, RevealImage, SplitWords } from '../../components/common/Motion';
import { ScrollLitText } from '../Home/Story';

const chapters = [
  {
    n: 'I',
    title: 'The kettle at dawn',
    copy: 'Every Indian home has a sound that means morning — the hiss of milk rising, the clatter of a steel saucepan, the crush of cardamom under a rolling pin. Chai Amrutulyam began with that sound, and with the wish to bottle the comfort it brings.',
    image: '/images/kadak-2.jpg',
    alt: 'A cup of chai in warm morning light',
  },
  {
    n: 'II',
    title: 'Leaves worth the journey',
    copy: 'We work with teas from Assam, Darjeeling, the Dooars and the Nilgiris, choosing each one for how it behaves in the cup — its colour, body and the way it carries milk and spice. Nothing is blended until it has been tasted, again and again.',
    image: '/images/assam-2.jpg',
    alt: 'Loose tea leaves on silver spoons',
  },
  {
    n: 'III',
    title: 'Spice, the honest way',
    copy: 'Real cardamom pods. Sun-dried ginger. Whole cinnamon and clove. Our spices are crushed in small batches and never replaced by flavourings, so the aroma you smell is the aroma you taste.',
    image: '/images/masala-2.jpg',
    alt: 'Bowls of whole Indian spices',
  },
];

export default function StoryPage() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);

  return (
    <>
      <section ref={ref} className="grain relative isolate flex min-h-[92svh] items-end overflow-hidden bg-forest-deep text-ivory">
        <motion.img src="/images/story.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 h-[120%] w-full object-cover opacity-60" style={reduce ? undefined : { y }} initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: EASE }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/50 to-forest-deep/30" />
        <div className="shell relative z-10 pt-40 pb-20">
          <motion.p className="eyebrow text-gold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            Our story
          </motion.p>
          <SplitWords as="h1" immediate text={'Like nectar,\npoured with _love._'} className="display-xl mt-6" delay={0.35} />
          <motion.p className="mt-8 max-w-xl text-lg text-ivory/75" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.9 }}>
            “Amrutulyam” means <em>like amrit</em> — like nectar. It is a big promise for a cup of tea, and one we take seriously.
          </motion.p>
        </div>
      </section>

      <section className="py-24 lg:py-36">
        <div className="shell max-w-5xl">
          <ScrollLitText
            className="font-display text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.15] text-forest"
            text="We believe chai is India’s most generous ritual. It is offered before a question is asked, shared between strangers on a train, and poured for every guest who walks through the door. Our blends exist to keep that generosity alive."
          />
        </div>
      </section>

      <section className="pb-24 lg:pb-36">
        <div className="shell space-y-28 lg:space-y-40">
          {chapters.map((c, i) => (
            <div key={c.n} className="grid items-center gap-12 lg:grid-cols-12">
              <div className={i % 2 ? 'lg:order-2 lg:col-span-6 lg:col-start-7' : 'lg:col-span-6'}>
                <RevealImage src={c.image} alt={c.alt} className={`aspect-[4/5] ${i % 2 ? 'rounded-t-[999px] rounded-b-[6px]' : 'rounded-[6px]'}`} parallax={6} direction={i % 2 ? 'right' : 'left'} />
              </div>
              <div className={i % 2 ? 'lg:order-1 lg:col-span-5' : 'lg:col-span-5 lg:col-start-8'}>
                <Reveal>
                  <span className="font-display text-7xl text-gold italic">{c.n}</span>
                </Reveal>
                <SplitWords text={c.title} className="display-md mt-4 text-forest" />
                <Reveal delay={0.1}>
                  <p className="mt-6 text-[17px] leading-relaxed text-muted">{c.copy}</p>
                </Reveal>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-forest py-24 text-center text-ivory lg:py-32">
        <div className="shell">
          <SplitWords text={'Now, let us pour you a _cup._'} className="display-lg" />
          <Reveal delay={0.2}>
            <Link to="/teas" className="btn btn-gold mt-10">
              Discover our teas <ArrowRight size={16} className="btn-arrow" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
