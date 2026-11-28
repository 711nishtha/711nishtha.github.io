import { useEffect, useRef, type MouseEvent } from 'react';
import { Diagram } from '../components/Diagram';
import { Magnetic } from '../components/Magnetic';
import { RevealLines } from '../components/Reveal';
import { featured, type Project } from '../data/projects';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { navigate } from '../lib/router';

function Card({ p, i, total }: { p: Project; i: number; total: number }) {
  const open = (e: MouseEvent) => {
    e.preventDefault();
    navigate(`/work/${p.slug}`, p.title);
  };
  const shot = p.shots?.[0];

  return (
    <article
      data-card
      aria-labelledby={`card-${p.slug}`}
      className="relative mb-6 md:sticky md:mb-[12vh]"
      style={{ top: `calc(5.5rem + ${i * 1.1}rem)`, zIndex: i + 1 }}
    >
      <div
        data-card-inner
        className="relative origin-top overflow-hidden rounded-[clamp(1.25rem,2.4vw,2.25rem)] bg-paper text-ink shadow-[0_-24px_60px_-30px_rgba(0,0,0,.6)] will-change-transform"
      >
        {/* Shade that deepens as later cards stack on top — opacity only, so it stays on the compositor */}
        <div data-card-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-ink opacity-0" />
        <div className="grid grid-cols-1 gap-8 p-[clamp(1.25rem,3vw,2.75rem)] md:min-h-[min(78svh,720px)] md:grid-cols-12">
          <div className="flex flex-col md:col-span-6">
            <div className="flex items-start justify-between gap-4">
              <span className="display text-[clamp(4rem,9vw,8.5rem)] leading-[0.75] text-red">{p.no}</span>
              <p className="label max-w-[30ch] text-right text-muted">
                {p.kicker.split(' · ').map((k) => (
                  <span key={k} className="block">
                    {k.replace(/ \/ /g, '\u00a0/\u00a0')}
                  </span>
                ))}
                <span className="text-ink">
                  {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </p>
            </div>

            <h3 id={`card-${p.slug}`} className="display mt-8 text-[clamp(2.2rem,4.6vw,4.6rem)] leading-[0.92]">
              <a href={`/work/${p.slug}`} onClick={open} className="transition-colors hover:text-red">
                {p.title}
              </a>
            </h3>
            <p className="serif-text mt-4 max-w-[40ch] text-[clamp(1.1rem,1.5vw,1.35rem)] leading-snug text-muted">{p.oneLiner}</p>

            <dl className="mt-auto grid grid-cols-1 gap-x-6 pt-8 sm:grid-cols-2">
              {p.facts.map((f) => (
                <div key={f.k} className="border-t rule py-2.5">
                  <dt className="label text-muted">{f.k}</dt>
                  <dd className="mt-0.5 text-[0.95rem] leading-snug">{f.v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Magnetic>
                <a
                  href={`/work/${p.slug}`}
                  onClick={open}
                  className="group inline-flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-paper transition-colors hover:bg-red"
                >
                  Read the case study
                  <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </Magnetic>
              <p className="font-mono text-[0.7rem] uppercase tracking-wide text-muted">{p.stack.slice(0, 5).join(' / ')}</p>
            </div>
          </div>

          <div className="relative min-h-[16rem] md:col-span-6">
            {shot ? (
              <figure className="relative h-full overflow-hidden rounded-[clamp(0.9rem,1.6vw,1.5rem)] bg-ink">
                <img
                  data-parallax
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.w}
                  height={shot.h}
                  loading="lazy"
                  decoding="async"
                  className="h-full min-h-[16rem] w-full scale-[1.12] object-cover"
                  style={{ objectPosition: shot.focus ?? '50% 50%' }}
                />
                <figcaption className="label absolute bottom-3 left-3 rounded-full bg-paper/95 px-3 py-1.5 text-ink">
                  fig. {p.no} — {shot.caption.split(' — ')[0].replace(/\.$/, '')}
                </figcaption>
              </figure>
            ) : p.pipeline ? (
              <div className="flex h-full items-center rounded-[clamp(0.9rem,1.6vw,1.5rem)] bg-paper-2 p-6 md:p-10">
                <Diagram title={p.pipeline.title} stages={p.pipeline.stages} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    if (prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-card]'));
      const stack = el.querySelector('[data-stack]')!;
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const inner = card.querySelector('[data-card-inner]');
        const shade = card.querySelector('[data-card-shade]');
        const st = { trigger: card, start: 'top 15%', endTrigger: stack, end: 'bottom bottom', scrub: true };
        // Each card recedes as the stack builds on top of it.
        gsap.fromTo(inner, { scale: 1 }, { scale: 1 - (cards.length - 1 - i) * 0.035, ease: 'none', scrollTrigger: st });
        gsap.fromTo(shade, { opacity: 0 }, { opacity: 0.22, ease: 'none', scrollTrigger: { ...st } });
      });
    });
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-parallax]').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    }, el);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="work"
      data-theme="ink"
      aria-labelledby="work-title"
      className="on-ink tex-ink relative z-10 rounded-t-[clamp(1.75rem,4vw,3.5rem)] bg-ink px-[clamp(0.75rem,2vw,1.75rem)] pb-[clamp(3rem,8vw,6rem)] pt-[clamp(5rem,10vw,9rem)] text-paper"
    >
      <div className="mb-[clamp(3rem,7vw,6rem)] grid grid-cols-1 items-end gap-8 px-[clamp(0.25rem,1vw,0.75rem)] md:grid-cols-12">
        <div className="md:col-span-8">
          <p className="label mb-6 flex items-center gap-3 text-muted-ink">
            <span className="text-red">01</span>
            <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
            Selected work
          </p>
          <h2 id="work-title" className="display text-[clamp(3.4rem,11vw,11rem)]">
            <RevealLines lines={['Case', <em key="s" className="display-italic text-red">studies</em>]} />
          </h2>
        </div>
        <p className="max-w-[44ch] text-muted-ink md:col-span-4">
          Six projects, read as engineering decisions rather than screenshots: what the problem was, how the system is shaped,
          what was measured — and what it still can’t do. Every figure comes from the project’s own repository.
        </p>
      </div>

      <div data-stack>
        {featured.map((p, i) => (
          <Card key={p.slug} p={p} i={i} total={featured.length} />
        ))}
      </div>
    </section>
  );
}
