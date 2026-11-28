import { useState } from 'react';
import { Magnetic } from '../components/Magnetic';
import { RevealLines } from '../components/Reveal';
import { links, profile } from '../data/profile';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      id="contact"
      data-theme="ink"
      aria-labelledby="contact-title"
      className="on-ink tex-ink relative overflow-hidden rounded-t-[clamp(1.75rem,4vw,3.5rem)] bg-ink px-[clamp(1rem,3vw,2.5rem)] pb-10 pt-[clamp(5rem,12vw,10rem)] text-paper"
    >
      <p className="label mb-8 flex items-center gap-3 text-muted-ink">
        <span className="text-red">04</span>
        <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
        Contact
      </p>

      <h2 id="contact-title" className="display text-[clamp(3.2rem,12vw,13rem)]">
        <RevealLines lines={['Let’s build', <span key="2">something <em className="display-italic text-red">honest.</em></span>]} />
      </h2>

      <div className="mt-[clamp(3rem,7vw,6rem)] grid grid-cols-1 gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="max-w-[42ch] text-lg leading-relaxed text-muted-ink">{profile.seeking}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic strength={0.2}>
              <a
                href={`mailto:${profile.email}`}
                className="display-italic inline-block break-all text-[clamp(1.5rem,3.6vw,3.2rem)] leading-tight text-paper transition-colors hover:text-sun"
              >
                {profile.email}
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={copy}
              className="label rounded-full border border-line-ink px-4 py-2 transition-colors hover:border-sun hover:text-sun"
            >
              {copied ? 'Copied ✓' : 'Copy address'}
            </button>
            <span role="status" className="sr-only">
              {copied ? 'Email address copied to clipboard' : ''}
            </span>
          </div>
        </div>

        <ul className="md:col-span-4 md:col-start-9">
          {links.map((l) => (
            <li key={l.label} className="border-t rule last:border-b">
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer me"
                className="group flex items-baseline justify-between gap-4 py-4 transition-colors hover:text-sun"
              >
                <span className="serif-text text-2xl">{l.label}</span>
                <span className="label text-muted-ink transition-colors group-hover:text-sun">
                  {l.handle} <span aria-hidden="true">↗</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-[clamp(5rem,10vw,9rem)] grid grid-cols-1 gap-4 border-t rule pt-6 text-muted-ink sm:grid-cols-3">
        <p className="label">© {new Date().getFullYear()} {profile.name}</p>
        <p className="label sm:text-center">Set in Fraunces, Geist &amp; Geist Mono</p>
        <p className="label sm:text-right">Built with React, GSAP &amp; a little WebGL</p>
      </footer>
    </section>
  );
}
