import { useEffect, useRef, type MouseEvent } from 'react';
import { Diagram } from '../components/Diagram';
import { Magnetic } from '../components/Magnetic';
import { RevealLines, Rise } from '../components/Reveal';
import { projects, type Project, type Section } from '../data/projects';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { navigate } from '../lib/router';

function Block({ s }: { s: Section }) {
  return (
    <Rise as="section" className="grid grid-cols-1 gap-6 border-t rule py-12 md:grid-cols-12">
      <h2 className="display text-[clamp(1.9rem,3.4vw,3rem)] leading-[0.95] md:col-span-4">{s.heading}</h2>
      <div className="space-y-5 md:col-span-7 md:col-start-6">
        {s.table && (
          <figure>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  {s.table.head.map((h, i) => (
                    <th key={h} scope="col" className={`label border-b border-ink pb-2 font-normal ${i > 0 ? 'text-right' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.table.rows.map((r) => (
                  <tr key={r[0]} className="border-b rule last:font-medium">
                    {r.map((c, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className="py-3 pr-4 font-normal">
                          {c}
                        </th>
                      ) : (
                        <td key={i} className={`py-3 text-right font-mono tabular-nums ${i === r.length - 1 ? 'text-red' : 'text-muted'}`}>
                          {c}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {s.table.caption && <figcaption className="label mt-3 text-muted">{s.table.caption}</figcaption>}
          </figure>
        )}
        {s.body?.map((b) => (
          <p key={b} className="text-[1.08rem] leading-relaxed text-ink/85">
            {b}
          </p>
        ))}
        {s.bullets && (
          <ul className="space-y-3">
            {s.bullets.map((b) => (
              <li key={b} className="grid grid-cols-[1.25rem_1fr] gap-2 leading-relaxed text-ink/85">
                <span aria-hidden="true" className="text-red">
                  ✦
                </span>
                {b}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Rise>
  );
}

export function CaseStudy({ p }: { p: Project }) {
  const root = useRef<HTMLElement>(null);
  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length];

  useEffect(() => {
    document.title = `${p.title} — Nishtha Sharma`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${p.oneLiner} ${p.kicker}.`);
    const el = root.current!;
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-head]', { opacity: 0, y: 24, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: 0.2 });
      gsap.from('[data-no]', { yPercent: 100, duration: 1.4, ease: 'expo.out', delay: 0.1 });
      el.querySelectorAll<HTMLElement>('[data-shot] img').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.14 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, [p]);

  const go = (e: MouseEvent, to: string, label: string) => {
    e.preventDefault();
    navigate(to, label);
  };

  const [hero, ...rest] = p.shots ?? [];

  return (
    <article ref={root} aria-labelledby="cs-title" className="px-[clamp(1rem,3vw,2.5rem)] pt-28">
      <a href="/#work" onClick={(e) => go(e, '/#work', 'Index')} className="label ulink text-muted">
        ← Back to the index
      </a>

      <header className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="flex items-end gap-5">
            <span className="mask">
              <span data-no className="display block text-[clamp(5rem,14vw,13rem)] leading-[0.78] text-red">
                {p.no}
              </span>
            </span>
            <p data-head className="label mb-2 max-w-[28ch] text-muted">
              {p.kicker}
            </p>
          </div>
          <h1 id="cs-title" className="display mt-8 text-[clamp(3rem,8.5vw,8.5rem)]">
            <RevealLines immediate delay={0.15} lines={[p.title]} />
          </h1>
          <p data-head className="display-italic mt-6 max-w-[30ch] text-[clamp(1.4rem,2.6vw,2.3rem)] leading-[1.12]">
            {p.oneLiner}
          </p>
        </div>
        <aside data-head className="self-end md:col-span-4" aria-label="Project details">
          <dl className="text-sm">
            <div className="border-t rule py-3">
              <dt className="label text-muted">Year</dt>
              <dd className="mt-1">{p.year}</dd>
            </div>
            <div className="border-t rule py-3">
              <dt className="label text-muted">Built with</dt>
              <dd className="mt-1">{p.stack.join(', ')}</dd>
            </div>
            <div className="border-y rule py-3">
              <dt className="label text-muted">Links</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {p.links.map((l) => (
                  <Magnetic key={l.href} strength={0.2}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink px-3.5 py-1.5 transition-colors hover:bg-ink hover:text-paper"
                    >
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  </Magnetic>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
      </header>

      <Rise as="p" className="serif-text mt-[clamp(3rem,7vw,6rem)] max-w-[46ch] text-[clamp(1.35rem,2.3vw,2.05rem)] leading-[1.3] md:ml-[calc(100%/12*5)]">
        {p.summary}
      </Rise>

      <dl className="mt-[clamp(3rem,6vw,5rem)] grid grid-cols-1 border-t rule sm:grid-cols-2 lg:grid-cols-4">
        {p.facts.map((f) => (
          <div key={f.k} className="border-b rule py-5 pr-6 lg:border-b-0">
            <dt className="label text-muted">{f.k}</dt>
            <dd className="serif-text mt-2 text-[1.35rem] leading-snug">{f.v}</dd>
          </div>
        ))}
      </dl>

      {hero && (
        <figure data-shot className="mt-[clamp(3rem,6vw,5rem)]">
          <div className="overflow-hidden rounded-[clamp(1rem,2vw,1.75rem)] bg-ink">
            <img src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} decoding="async" className="w-full" />
          </div>
          <figcaption className="label mt-3 text-muted">
            fig. {p.no}.1 — {hero.caption}
          </figcaption>
        </figure>
      )}

      {p.pipeline && (
        <div className="mt-[clamp(3rem,6vw,5rem)] rounded-[clamp(1rem,2vw,1.75rem)] bg-paper-2 px-5 py-10 md:px-12 md:py-16">
          <Diagram title={p.pipeline.title} stages={p.pipeline.stages} />
          <p className="label mt-8 text-center text-muted">
            <span className="text-red">Red</span> marks deterministic code — the parts that are not a model.
          </p>
        </div>
      )}

      <div className="mt-[clamp(3rem,6vw,5rem)]">
        {p.sections.map((s) => (
          <Block key={s.heading} s={s} />
        ))}
      </div>

      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-6 py-8 md:grid-cols-2">
          {rest.map((s, i) => (
            <figure key={s.src} data-shot>
              <div className="overflow-hidden rounded-[clamp(1rem,2vw,1.5rem)] bg-ink">
                <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" className="w-full" />
              </div>
              <figcaption className="label mt-3 text-muted">
                fig. {p.no}.{i + 2} — {s.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {p.limits && (
        <Rise as="section" className="my-12 grid grid-cols-1 gap-6 rounded-[clamp(1rem,2vw,1.75rem)] border border-red/40 p-6 md:grid-cols-12 md:p-10">
          <h2 className="display text-[clamp(1.9rem,3.4vw,3rem)] leading-[0.95] text-red md:col-span-4">
            Known <em className="display-italic">limits</em>
          </h2>
          <ul className="space-y-3 md:col-span-7 md:col-start-6">
            {p.limits.map((l) => (
              <li key={l} className="grid grid-cols-[1.25rem_1fr] gap-2 leading-relaxed">
                <span aria-hidden="true" className="text-red">
                  !
                </span>
                {l}
              </li>
            ))}
          </ul>
        </Rise>
      )}

      <nav aria-label="More work" className="mt-[clamp(4rem,8vw,7rem)] border-t rule">
        <a
          href={`/work/${next.slug}`}
          onClick={(e) => go(e, `/work/${next.slug}`, next.title)}
          className="ink-row group -mx-[clamp(1rem,3vw,2.5rem)] block px-[clamp(1rem,3vw,2.5rem)] py-[clamp(3rem,7vw,6rem)]"
          onPointerEnter={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
          }}
        >
          <span className="label ink-muted text-muted">Next — {next.no}</span>
          <span className="display mt-4 flex items-end justify-between gap-6 text-[clamp(2.6rem,8vw,8rem)]">
            {next.title}
            <span aria-hidden="true" className="display-italic text-red transition-transform duration-700 group-hover:translate-x-3">
              →
            </span>
          </span>
        </a>
      </nav>
    </article>
  );
}
