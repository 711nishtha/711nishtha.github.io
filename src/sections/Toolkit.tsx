import type { MouseEvent } from 'react';
import { Rise } from '../components/Reveal';
import { toolkit } from '../data/profile';
import { projects } from '../data/projects';
import { navigate } from '../lib/router';

// Each tool is cross-referenced to the case studies that actually use it,
// like an index at the back of a book — evidence instead of a proficiency bar.
const refsFor = (tool: string) => projects.filter((p) => p.stack.includes(tool));

export function Toolkit() {
  const open = (e: MouseEvent, slug: string, title: string) => {
    e.preventDefault();
    navigate(`/work/${slug}`, title);
  };

  return (
    <section aria-labelledby="toolkit-title" className="px-[clamp(1rem,3vw,2.5rem)] py-[clamp(5rem,10vw,9rem)]">
      <div className="mb-12 grid grid-cols-1 items-end gap-6 md:grid-cols-12">
        <h2 id="toolkit-title" className="display text-[clamp(2.6rem,6.5vw,6.5rem)] md:col-span-7">
          The <em className="display-italic text-red">index</em>
        </h2>
        <p className="max-w-[46ch] text-muted md:col-span-5">
          Tools, indexed against the work where they were used. Superscripts are case-study numbers — follow one to see the
          tool in context.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {toolkit.map((g, gi) => (
          <Rise key={g.group} delay={(gi % 3) * 0.06}>
            <h3 className="label border-b rule pb-3 text-muted">{g.group}</h3>
            <ul className="mt-4 space-y-1">
              {g.items.map((tool) => {
                const refs = refsFor(tool);
                return (
                  <li key={tool} className="serif-text text-[1.35rem] leading-snug">
                    {tool}
                    {refs.length > 0 && (
                      <sup className="ml-1 inline-flex gap-1 align-super font-mono text-[0.6rem] tracking-normal">
                        {refs.map((p) => (
                          <a
                            key={p.slug}
                            href={`/work/${p.slug}`}
                            onClick={(e) => open(e, p.slug, p.title)}
                            className="text-red hover:underline"
                            aria-label={`${tool} used in ${p.title}`}
                          >
                            {p.no}
                          </a>
                        ))}
                      </sup>
                    )}
                  </li>
                );
              })}
            </ul>
          </Rise>
        ))}
      </div>
    </section>
  );
}
