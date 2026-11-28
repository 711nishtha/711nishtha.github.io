import type { MouseEvent, PointerEvent } from 'react';
import { Rise } from '../components/Reveal';
import { archive } from '../data/projects';
import { navigate } from '../lib/router';

/** Hover-ink: the row floods with ink from the exact point the pointer entered. */
const setOrigin = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
};

export function Archive() {
  return (
    <section aria-labelledby="archive-title" className="px-[clamp(1rem,3vw,2.5rem)] pb-[clamp(5rem,10vw,9rem)] pt-[clamp(5rem,10vw,9rem)]">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 id="archive-title" className="display text-[clamp(2.6rem,6.5vw,6.5rem)]">
          Also in the <em className="display-italic text-red">drawer</em>
        </h2>
        <p className="label max-w-[34ch] text-muted">Hackathon entries, research code and small tools — each with a short write-up.</p>
      </div>

      <Rise as="ul" selector="li" stagger={0.05} className="border-t rule">
        {archive.map((p) => (
          <li key={p.slug} className="border-b rule">
            <a
              href={`/work/${p.slug}`}
              onPointerEnter={setOrigin}
              onPointerLeave={setOrigin}
              onClick={(e: MouseEvent) => {
                e.preventDefault();
                navigate(`/work/${p.slug}`, p.title);
              }}
              className="ink-row group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 px-2 py-5 md:grid-cols-[3.5rem_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_2rem] md:px-4"
            >
              <span className="ink-muted font-mono text-xs text-muted">{p.no}</span>
              <span className="serif-text text-[clamp(1.35rem,2.4vw,2.1rem)] leading-tight transition-transform duration-500 group-hover:translate-x-2">
                {p.title}
              </span>
              <span className="ink-muted col-start-2 text-[0.95rem] leading-snug text-muted md:col-start-auto">{p.oneLiner}</span>
              <span className="ink-muted label col-start-2 text-muted md:col-start-auto">{p.kicker}</span>
              <span
                aria-hidden="true"
                className="col-start-3 row-start-1 text-xl transition-transform duration-500 group-hover:-rotate-45 md:col-start-auto md:row-start-auto"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </Rise>
    </section>
  );
}
