import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, scrollVelocity } from '../lib/motion';

/**
 * A ribbon of words that drifts on its own and is pushed along by scrolling —
 * scroll down and it surges forward, scroll up and it runs backward.
 */
export function Marquee({ words, className = '' }: { words: readonly string[]; className?: string }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    let x = 0, dir = 1, visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      const v = scrollVelocity();
      if (Math.abs(v) > 0.3) dir = Math.sign(v);
      x -= (0.035 * dir + v * 0.012) * dt;
      const half = el.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      gsap.set(el, { x });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  const run = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="display-italic whitespace-nowrap px-[0.35em]">{w}</span>
          <span className="text-[0.5em] text-red" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}
