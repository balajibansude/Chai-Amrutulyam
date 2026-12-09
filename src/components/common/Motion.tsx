import { motion, useReducedMotion, useScroll, useTransform, type HTMLMotionProps } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/format';

export const EASE = [0.22, 1, 0.36, 1] as const;

type Tag = 'div' | 'section' | 'li' | 'p' | 'span' | 'article' | 'h2' | 'h3';

/** Fade + rise once the element scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = 'div',
  amount = 0.25,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: Tag;
  amount?: number;
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

/** Headline that reveals word by word through a mask. */
export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  immediate = false,
  as = 'h2',
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}) {
  const lines = text.split('\n');
  const M = motion[as] as typeof motion.h2;
  let index = 0;
  const animateProps = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.5 } };
  return (
    <M className={className} initial="hidden" {...animateProps} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(' ').map((word, wi) => {
            const i = index++;
            const italic = word.startsWith('_') && word.endsWith('_');
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className={cx('inline-block', italic && 'italic text-gold')}
                  variants={{
                    hidden: { y: '105%' },
                    show: { y: '0%', transition: { duration: 1, ease: EASE, delay: delay + i * stagger } },
                  }}
                >
                  {italic ? word.slice(1, -1) : word}
                  {wi < line.split(' ').length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </M>
  );
}

/**
 * Image that unveils with a clip-path wipe and settles from a slight zoom.
 * Shows a warm shimmer until the bitmap has loaded — never an empty box.
 */
export function RevealImage({
  src,
  alt,
  className,
  imgClassName,
  delay = 0,
  direction = 'up',
  eager = false,
  parallax = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
  eager?: boolean;
  parallax?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-parallax}%`, `${parallax}%`]);
  const clipFrom = direction === 'up' ? 'inset(100% 0% 0% 0%)' : direction === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)';

  return (
    <motion.div
      ref={ref}
      className={cx('relative overflow-hidden bg-cream', className)}
      initial={reduce ? false : { clipPath: clipFrom }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.25, delay, ease: EASE }}
    >
      {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-cream via-sand/60 to-cream" aria-hidden />}
      <motion.img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={parallax && !reduce ? { y, scale: 1 + parallax / 50 } : undefined}
        initial={reduce ? false : { scale: 1.18 }}
        whileInView={{ scale: parallax ? 1 + parallax / 50 : 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.6, delay, ease: EASE }}
        className={cx('h-full w-full object-cover transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
      />
    </motion.div>
  );
}

/** Vertical drift tied to scroll position. */
export function Parallax({ children, speed = 40, className }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={ref} style={reduce ? undefined : { y }} className={className}>
      {children}
    </motion.div>
  );
}

export const stagger = (gap = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

export function MotionButton(props: HTMLMotionProps<'button'>) {
  return <motion.button whileTap={{ scale: 0.96 }} {...props} />;
}
