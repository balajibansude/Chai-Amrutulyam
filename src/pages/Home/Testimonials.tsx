import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { useState } from 'react';
import { EASE, Reveal } from '../../components/common/Motion';
import { Rating } from '../../components/common/Rating';
import { demoTestimonials } from '../../data/content';

export function Testimonials() {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const t = demoTestimonials[index];
  const go = (d: number) => setState(([i]) => [(i + d + demoTestimonials.length) % demoTestimonials.length, d]);

  return (
    <section className="relative overflow-hidden bg-cream py-24 lg:py-36" aria-roledescription="carousel" aria-label="Customer testimonials (demo)">
      <Quote className="pointer-events-none absolute top-[38%] left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 text-gold/[0.09]" strokeWidth={1} aria-hidden />
      <div className="shell relative">
        <Reveal className="flex flex-col items-center text-center">
          <p className="eyebrow text-terracotta">Kind words</p>
          <span className="mt-4 rounded-full border border-terracotta/30 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-terracotta uppercase">
            Demo testimonials · for presentation
          </span>
        </Reveal>

        <div className="relative mx-auto mt-12 min-h-[300px] max-w-4xl text-center sm:min-h-[260px]">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={index}
              custom={dir}
              initial={{ opacity: 0, x: dir * 60, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: dir * -60, filter: 'blur(6px)' }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <blockquote className="font-display text-[clamp(1.7rem,3.2vw,2.9rem)] leading-[1.2] text-forest">“{t.quote}”</blockquote>
              <figcaption className="mt-10 flex flex-col items-center gap-3">
                <Rating value={5} />
                <span className="text-sm font-semibold text-forest">
                  {t.name} <span className="font-normal text-muted">· {t.place}</span>
                </span>
                <span className="text-xs tracking-[0.16em] text-gold uppercase">On {t.product}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => go(-1)} aria-label="Previous testimonial" className="grid h-12 w-12 place-items-center rounded-full border border-forest/20 text-forest transition hover:border-forest hover:bg-forest hover:text-ivory">
            <ArrowLeft size={18} />
          </motion.button>
          <div className="flex items-center gap-2">
            {demoTestimonials.map((_, i) => (
              <button key={i} onClick={() => setState([i, i > index ? 1 : -1])} aria-label={`Show testimonial ${i + 1}`} aria-current={i === index} className="py-3">
                <span className={`block h-[2px] rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-forest' : 'w-4 bg-forest/25'}`} />
              </button>
            ))}
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => go(1)} aria-label="Next testimonial" className="grid h-12 w-12 place-items-center rounded-full border border-forest/20 text-forest transition hover:border-forest hover:bg-forest hover:text-ivory">
            <ArrowRight size={18} />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
