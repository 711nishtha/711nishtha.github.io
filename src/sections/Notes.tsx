import { RevealLines, Rise } from '../components/Reveal';
import { certifications, experience, recognition } from '../data/profile';

export function Notes() {
  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="border-t rule bg-paper-2/60 px-[clamp(1rem,3vw,2.5rem)] py-[clamp(5rem,10vw,9rem)]"
    >
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="self-start md:sticky md:top-28 md:col-span-4">
          <p className="label mb-6 flex items-center gap-3">
            <span className="text-red">03</span>
            <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
            Notes
          </p>
          <h2 id="notes-title" className="display text-[clamp(3rem,8vw,7.5rem)]">
            <RevealLines lines={['Field', <em key="n" className="display-italic text-red">notes</em>]} />
          </h2>
          <p className="mt-6 max-w-[34ch] text-muted">Research, open source, and the rooms where the work was tested.</p>
        </div>

        <ol className="md:col-span-8">
          {experience.map((x) => (
            <Rise as="li" key={x.org} className="grid grid-cols-1 gap-4 border-t rule py-8 sm:grid-cols-[11rem_1fr]">
              <div>
                <p className="label">{x.dates}</p>
                <p className="label mt-1 text-muted">{x.kind}</p>
              </div>
              <div>
                <h3 className="serif-text text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight">{x.role}</h3>
                <p className="mt-1 text-red">{x.org}</p>
                <ul className="mt-5 space-y-3">
                  {x.points.map((pt) => (
                    <li key={pt} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed text-ink/80">
                      <span aria-hidden="true" className="text-muted">
                        —
                      </span>
                      {pt}
                    </li>
                  ))}
                </ul>
                {x.link && (
                  <a href={x.link.href} target="_blank" rel="noreferrer" className="label ulink mt-5 inline-block">
                    {x.link.label} ↗
                  </a>
                )}
              </div>
            </Rise>
          ))}
        </ol>
      </div>

      {/* Recognition ledger */}
      <div className="mt-[clamp(4rem,9vw,8rem)]">
        <h3 className="label mb-6 text-muted">Recognition</h3>
        <Rise selector="[data-rec]" stagger={0.08} className="grid grid-cols-1 border-t rule sm:grid-cols-2 lg:grid-cols-4">
          {recognition.map((r) => {
            const body = (
              <>
                <p className="display whitespace-nowrap text-[clamp(2.8rem,4.6vw,4.4rem)] leading-none text-red">{r.figure}</p>
                <p className="display-italic mt-1 text-[clamp(1.2rem,1.7vw,1.6rem)]">{r.unit}</p>
                <p className="mt-6 font-medium leading-snug">{r.title}</p>
                <p className="mt-1 text-sm text-muted">{r.detail}</p>
              </>
            );
            return (
              <div key={r.title} data-rec className="border-b rule py-6 pr-6 sm:[&:nth-child(odd)]:border-r lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0">
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noreferrer" className="group block" aria-label={`${r.title} — ${r.figure} ${r.unit}, view repository`}>
                    {body}
                    <span className="label mt-4 inline-block text-muted transition-colors group-hover:text-red">Repository ↗</span>
                  </a>
                ) : (
                  body
                )}
              </div>
            );
          })}
        </Rise>
      </div>

      {/* Certifications */}
      <div className="mt-[clamp(4rem,9vw,8rem)] grid grid-cols-1 gap-8 md:grid-cols-12">
        <h3 className="label text-muted md:col-span-4">Certifications</h3>
        <ul className="md:col-span-8">
          {certifications.map((c) => (
            <li key={c.title} className="border-t rule last:border-b">
              {c.href ? (
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-4 py-3.5 transition-colors hover:text-red"
                >
                  <span>
                    {c.title}
                    <span className="label ml-3 text-muted">{c.issuer}</span>
                  </span>
                  <span className="label text-muted transition-colors group-hover:text-red">
                    {c.date} <span aria-hidden="true">↗</span>
                    <span className="sr-only">(opens credential on Credly)</span>
                  </span>
                </a>
              ) : (
                <div className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-3.5">
                  <span>
                    {c.title}
                    <span className="label ml-3 text-muted">{c.issuer}</span>
                  </span>
                  <span className="label text-muted">{c.date}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
