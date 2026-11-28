import { useEffect, useRef } from 'react';
import type { Stage } from '../data/projects';
import { gsap, prefersReducedMotion } from '../lib/motion';

const toneClass: Record<NonNullable<Stage['tone']> | 'none', string> = {
  data: 'border-current',
  model: 'border-current bg-current/[0.06]',
  guard: 'border-red text-red bg-red/[0.06]',
  none: 'border-current',
};

/**
 * A system diagram drawn from data: stages flow top-to-bottom, parallel nodes sit
 * side by side. Red marks deterministic guards — the parts that are not a model.
 */
export function Diagram({ title, stages, compact = false }: { title: string; stages: Stage[][]; compact?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none none' } });
      el.querySelectorAll('[data-stage]').forEach((stage, i) => {
        tl.from(stage.querySelectorAll('[data-node]'), { opacity: 0, y: 14, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, i * 0.14);
        const link = stage.querySelector('[data-link]');
        if (link) tl.from(link, { scaleY: 0, transformOrigin: 'top', duration: 0.4, ease: 'power2.out' }, i * 0.14 + 0.2);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <figure ref={ref} className="w-full">
      <figcaption className="label mb-4 flex items-center gap-3 opacity-70">
        <span aria-hidden="true" className="inline-block h-px w-6 bg-current" />
        {title}
      </figcaption>
      <ol className="flex flex-col items-stretch" aria-label={`${title} — diagram`}>
        {stages.map((row, i) => (
          <li key={i} data-stage className="flex flex-col items-center">
            <div className={`flex w-full flex-wrap justify-center ${compact ? 'gap-1.5' : 'gap-2'}`}>
              {row.map((n) => (
                <div
                  key={n.label}
                  data-node
                  className={`rounded-full border px-3.5 py-1.5 text-center ${toneClass[n.tone ?? 'none']} ${compact ? 'text-[0.78rem]' : 'text-sm'}`}
                >
                  <span className="font-medium">{n.label}</span>
                  {n.note && !compact && <span className="ml-2 font-mono text-[0.68rem] uppercase tracking-wide opacity-65">{n.note}</span>}
                </div>
              ))}
            </div>
            {i < stages.length - 1 && (
              <span data-link aria-hidden="true" className={`relative block w-px bg-current opacity-50 ${compact ? 'h-3.5' : 'h-6'}`}>
                <span className="absolute -bottom-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 border-b border-r border-current" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}
