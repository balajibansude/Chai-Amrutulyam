import { motion } from 'motion/react';
import { Reveal, RevealImage, SplitWords } from '../../components/common/Motion';
import { blendPillars } from '../../data/content';
import { cx } from '../../utils/format';

export function Blend() {
  return (
    <section className="grain relative overflow-hidden bg-forest text-ivory">
      <div className="shell relative z-10 grid gap-16 py-24 lg:grid-cols-12 lg:gap-10 lg:py-40">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-36">
            <Reveal>
              <p className="eyebrow text-gold">The craft</p>
            </Reveal>
            <SplitWords text={'The Perfect Cup Begins With the Perfect _Blend._'} className="display-md mt-6" />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-sm text-[16px] leading-relaxed text-ivory/70">
                Great chai is never an accident. It is the meeting of leaf, spice, patience and care — four things we refuse to compromise on.
              </p>
              <div className="mt-10 flex items-center gap-4">
                <span className="h-px flex-1 bg-gradient-to-r from-gold/70 to-transparent" />
                <span className="font-display text-lg text-gold-soft italic">Leaf · Spice · Aroma · Freshness</span>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {blendPillars.map((p, i) => (
            <motion.article key={p.title} className={cx('group', i % 2 === 1 && 'sm:mt-28')}>
              <div className="relative">
                <RevealImage src={p.image} alt={p.alt} className={cx('aspect-[4/5]', i % 2 === 0 ? 'rounded-t-[999px] rounded-b-[6px]' : 'rounded-[6px]')} delay={0.05 * i} parallax={5} />
                <span className="absolute -bottom-6 left-6 font-display text-7xl leading-none text-gold italic drop-shadow-[0_6px_20px_rgba(0,0,0,0.35)]">0{i + 1}</span>
              </div>
              <Reveal delay={0.1}>
                <h3 className="mt-10 text-3xl">{p.title}</h3>
                <div className="mt-3 h-px w-12 bg-gold transition-all duration-700 group-hover:w-24" />
                <p className="mt-4 text-[15px] leading-relaxed text-ivory/70">{p.copy}</p>
              </Reveal>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
