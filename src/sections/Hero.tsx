import { useEffect, useRef } from 'react';
import { JellySticker } from '../components/JellySticker';
import { profile } from '../data/profile';
import { gsap, isCoarsePointer, prefersReducedMotion } from '../lib/motion';

const ECHOES = 6;

/**
 * The name, set huge, with a stack of fading echoes rising from it — a printed
 * after-image. On load the echoes unfold upward; on scroll they spread apart;
 * on pointer move each echo trails a little further behind the cursor.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduced = prefersReducedMotion();
    const echoes = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-echo]'));
    const chars = el.querySelectorAll('[data-char]');

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(el, { '--gap': '0.07em' });
        return;
      }
      const intro = gsap.timeline({ delay: 0.15 });
      intro
        .from(chars, { yPercent: 105, duration: 1.4, ease: 'expo.out', stagger: 0.05 })
        .fromTo(el, { '--gap': '0em' }, { '--gap': '0.07em', duration: 1.6, ease: 'expo.out' }, 0.55)
        .from(echoes, { opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power2.out' }, 0.55)
        .from('[data-sharma]', { opacity: 0, x: -30, duration: 1.2, ease: 'expo.out' }, 0.9)
        .from('[data-intro]', { opacity: 0, y: 18, duration: 1, ease: 'expo.out', stagger: 0.07 }, 0.4)
        .from('[data-sticker]', { scale: 0.7, rotate: -18, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.6)' }, 0.8);

      // scroll: echoes fan out as the hero leaves, the name sinks a little
      gsap.to(el, {
        '--gap': '0.17em',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('[data-name]', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });

      // pointer: echoes trail behind the cursor, each a beat later than the last
      if (!isCoarsePointer()) {
        const movers = echoes.map((e, i) => gsap.quickTo(e, 'x', { duration: 0.5 + i * 0.22, ease: 'power3.out' }));
        const onMove = (e: PointerEvent) => {
          const dx = (e.clientX / window.innerWidth - 0.5) * 2;
          movers.forEach((m, i) => m(dx * (i + 1) * 7));
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
      }
    }, el);
    return () => ctx.revert();
  }, []);

  const name = profile.first.split('');

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-name"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip px-[clamp(1rem,3vw,2.5rem)] pt-24 [--gap:0.07em]"
    >
      {/* Running head — editorial metadata, like the top of a printed page */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t rule pt-3 md:grid-cols-4">
        <p data-intro className="label">Portfolio — 2026</p>
        <p data-intro className="label">
          B.Tech CSE
          <br />
          <span className="text-muted">Big Data &amp; Analytics</span>
        </p>
        <p data-intro className="label">
          {profile.education.school.split(',')[1]?.trim()}
          <br />
          <span className="text-muted">{profile.location}</span>
        </p>
        <p data-intro className="label flex items-start gap-2">
          <span className="mt-[0.3em] inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-red motion-reduce:animate-none" aria-hidden="true" />
          <span>
            Open to internships
            <br />
            <span className="text-muted">SWE · ML · Applied AI</span>
          </span>
        </p>
      </div>

      <div className="relative mt-10 flex-1 pb-[12vw] md:mt-[4vh] md:pb-0">
        <div className="max-w-[36rem] md:w-[46%]">
          <p data-intro className="label mb-5 text-muted">
            <span className="text-red">✦</span> &nbsp;Hello — I’m Nishtha
          </p>
          <p data-intro className="serif-text text-[clamp(1.6rem,3.1vw,2.9rem)] leading-[1.08] tracking-[-0.015em]">
            Exploring <em className="display-italic text-red">data</em>, <em className="display-italic text-red">patterns</em>, and the{' '}
            <em className="display-italic">unexpected</em> along the way.
          </p>
          <p data-intro className="mt-6 max-w-[34ch] text-[0.98rem] leading-relaxed text-muted">
            {profile.headline}. Building agents, retrieval pipelines, auth infrastructure and deployed models — with an eye for
            the interface.
          </p>
        </div>

        {/* The sticker sits on the type, like one pressed onto a printed poster */}
        <figure
          data-sticker
          className="absolute -bottom-[6vw] right-[4vw] z-20 w-[36vw] md:bottom-auto md:right-[7vw] md:top-[2vh] md:w-[min(23vw,21rem)]"
        >
          <div aria-hidden="true" className="halftone absolute -inset-[16%] -z-10 rounded-full opacity-90 [mask-image:radial-gradient(circle,#000_40%,transparent_68%)]" />
          <JellySticker src="/img/avatar-720.webp" alt="Illustrated avatar of Nishtha: long dark hair, headphones, eyes closed in a smile" />
          <figcaption className="label absolute -top-8 left-0 hidden whitespace-nowrap text-muted md:block">fig. 01 — the author, illustrated</figcaption>
        </figure>
      </div>

      {/* The name */}
      <div className="relative -mx-[clamp(1rem,3vw,2.5rem)] mt-[calc(6*0.07*23vw+1.5rem)] select-none">
        <h1 id="hero-name" data-name className="relative leading-none">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden="true" className="relative block">
            {Array.from({ length: ECHOES }).map((_, i) => (
              <span
                key={i}
                data-echo
                className="display pointer-events-none absolute inset-x-0 bottom-0 block whitespace-nowrap text-center text-[29vw] md:text-[23vw]"
                style={{
                  transform: `translateY(calc(var(--gap) * -${i + 1}))`,
                  color: `color-mix(in srgb, var(--color-red) ${82 - i * 13}%, var(--color-paper))`,
                  zIndex: -i - 1,
                }}
              >
                {profile.first}
              </span>
            ))}
            <span className="display relative block whitespace-nowrap text-center text-[29vw] md:text-[23vw] text-red">
              {name.map((c, i) => (
                <span key={i} className="inline-block overflow-clip [overflow-clip-margin:0.1em] align-bottom">
                  <span data-char className="inline-block">
                    {c}
                  </span>
                </span>
              ))}
            </span>
          </span>
          <span
            data-sharma
            aria-hidden="true"
            className="display-italic absolute bottom-[3%] right-[6%] md:bottom-[38%] text-[clamp(2.4rem,8.5vw,9rem)] text-ink"
          >
            Sharma
          </span>
        </h1>
      </div>
    </section>
  );
}
