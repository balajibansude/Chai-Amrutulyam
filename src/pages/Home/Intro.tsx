import { motion } from 'motion/react';
import { ArrowRight, HandHeart, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Parallax, Reveal, RevealImage, SplitWords, fadeUp, stagger } from '../../components/common/Motion';

const values = [
  { icon: Sparkles, title: 'Authentic flavour', copy: 'Recipes rooted in Indian homes — the taste you remember, not an imitation of it.' },
  { icon: Leaf, title: 'Quality ingredients', copy: 'Whole leaves, real spices, nothing artificial. Tasted and approved batch by batch.' },
  { icon: HandHeart, title: 'Made to be shared', copy: 'Chai is an invitation. Every blend is made for conversation, company and care.' },
];

export function Intro() {
  return (
    <section id="intro" className="relative overflow-hidden py-24 lg:py-40">
      <div className="shell grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Image composition */}
        <div className="relative lg:col-span-6">
          <RevealImage src="/images/intro-a.jpg" alt="A cup of chai nestled among fresh green tea leaves" className="aspect-[4/5] w-[82%] rounded-[6px]" parallax={6} />
          <Parallax speed={60} className="absolute right-0 -bottom-14 w-[46%] sm:-bottom-20">
            <RevealImage src="/images/intro-b.jpg" alt="A glass of tea beside candles and an open book" className="aspect-[4/5] rounded-t-[999px] rounded-b-[6px] border-[10px] border-ivory shadow-xl" delay={0.25} />
          </Parallax>
        </div>

        {/* Copy */}
        <div className="pt-12 lg:col-span-5 lg:col-start-8 lg:pt-0">
          <Reveal>
            <p className="eyebrow text-terracotta">Our philosophy</p>
          </Reveal>
          <SplitWords text={"More Than Tea.\nIt's a _Feeling._"} className="display-lg mt-6 text-forest" />
          <Reveal delay={0.15}>
            <p className="mt-8 text-[17px] leading-relaxed text-muted">
              Chai Amrutulyam was born from a simple belief — that a cup of tea can hold an entire memory. The steam rising from a kettle at dawn. The clink of glasses
              at a roadside stall. The quiet comfort of a cup shared with someone you love.
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-muted">
              We bring those moments home with blends made from carefully chosen leaves and honest Indian spices — nothing more, nothing less.
            </p>
          </Reveal>

          <motion.ul className="mt-12 space-y-7" variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            {values.map(({ icon: Icon, title, copy }) => (
              <motion.li key={title} variants={fadeUp} className="group flex gap-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition duration-500 group-hover:bg-gold group-hover:text-forest-deep">
                  <Icon size={19} strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="text-2xl text-forest">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{copy}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>

          <Reveal delay={0.2}>
            <Link to="/story" className="mt-12 inline-flex items-center gap-3 text-[12px] font-semibold tracking-[0.18em] text-forest uppercase">
              <span className="link-line">Read our story</span> <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
