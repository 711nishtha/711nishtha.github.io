import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { commitNavigation, setNavigateHook } from '../lib/router';

/**
 * Page transition: a vermilion sheet sweeps up carrying the destination's name,
 * the route changes underneath it, then the sheet lifts away.
 */
export function Curtain() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const el = ref.current!;
    const reduced = prefersReducedMotion();
    setNavigateHook(async (to, text) => {
      setLabel(text ?? '');
      if (reduced) {
        await gsap.fromTo(el, { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 0.15 });
        commitNavigation(to);
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        await gsap.to(el, { autoAlpha: 0, duration: 0.2 });
        return;
      }
      const word = el.querySelector('[data-word]');
      gsap.set(el, { autoAlpha: 1 });
      await gsap
        .timeline()
        .fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'expo.inOut' })
        .fromTo(word, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, 0.3);
      commitNavigation(to);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
      await gsap
        .timeline()
        .to(word, { yPercent: -110, duration: 0.5, ease: 'expo.in' })
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, 0.25)
        .set(el, { autoAlpha: 0 });
    });
    return () => setNavigateHook(null);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="invisible fixed inset-0 z-[70] flex items-end bg-red p-[4vw] text-paper"
      style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    >
      <span className="mask w-full">
        <span data-word className="display-italic block text-[clamp(3rem,11vw,11rem)] leading-[0.9]">
          {label}
        </span>
      </span>
    </div>
  );
}
