import { useEffect, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';

/**
 * Masked line reveal. Pass `lines` and each one rises out of its own clip mask
 * when the block scrolls into view. Text stays in the DOM as real text, so it is
 * selectable and read normally by assistive tech.
 */
export function RevealLines({
  lines,
  as: Tag = 'span',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.08,
  start = 'top 85%',
  immediate = false,
}: {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  start?: string;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const inner = el.querySelectorAll<HTMLElement>('[data-line]');
    const ctx = gsap.context(() => {
      gsap.fromTo(inner, { yPercent: 112, rotate: 2.5 }, {
        yPercent: 0,
        rotate: 0,
        duration: 1.25,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start, toggleActions: 'play none none none' },
      });
    }, el);
    return () => ctx.revert();
  }, [delay, stagger, start, immediate]);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="mask">
          <span data-line className={`origin-bottom-left ${lineClassName}`}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Fade-and-rise for any block. */
export function Rise({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  y = 28,
  stagger = 0,
  selector,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
  selector?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = selector ? el.querySelectorAll(selector) : el;
    const ctx = gsap.context(() => {
      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        delay,
        stagger,
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
      });
    }, el);
    return () => ctx.revert();
  }, [delay, y, stagger, selector]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/**
 * Words brighten one by one as the paragraph passes through the viewport,
 * like a reader's eye moving across a page.
 */
export function ScrubWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll('[data-w]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [text]);
  return (
    <p ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span data-w>{w}</span>{' '}
        </span>
      ))}
    </p>
  );
}
