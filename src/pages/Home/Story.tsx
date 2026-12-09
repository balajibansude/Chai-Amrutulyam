import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../../components/common/Motion';

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

/** A sentence whose words light up one by one as the reader scrolls through it. */
export function ScrollLitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = text.split(' ');
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden>
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </span>
    </p>
  );
}

export function StoryBand() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.2, 1.08, 1.2]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-forest-deep text-ivory">
      <motion.img
        src="/images/story.jpg"
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 -z-10 h-full w-full object-cover opacity-80"
        style={reduce ? undefined : { y, scale }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-deep via-forest-deep/75 to-forest-deep/10" />
      <div className="shell grid min-h-[90vh] items-center py-28 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <Reveal>
            <p className="eyebrow text-gold">Our story</p>
          </Reveal>
          <ScrollLitText
            className="mt-8 font-display text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.08]"
            text="In India, chai is never just a drink. It is how we say welcome, how we pause, how we begin again. Amrutulyam means 'like nectar' — and that is the cup we promise you, every single time."
          />
          <Reveal delay={0.1} className="mt-12 flex flex-wrap items-center gap-8">
            <Link to="/story" className="btn btn-light">
              Read the full story <ArrowRight size={16} className="btn-arrow" />
            </Link>
            <span className="text-sm text-ivory/60">Rooted in tradition · Made for today</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
