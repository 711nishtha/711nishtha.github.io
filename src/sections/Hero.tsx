import { useEffect, useRef } from 'react';
import { JellySticker } from '../components/JellySticker';
import { profile } from '../data/profile';
import { gsap, isCoarsePointer, prefersReducedMotion } from '../lib/motion';

const ECHOES = 6;
const REST_GAP = 0.07; // em between echoes once the intro has played
const SCROLL_GAP = 0.1; // extra em the echoes fan out by as the hero scrolls away

/** Print crop marks — four hairline corners that frame the page like a proof sheet. */
function CropMarks() {
  const corner = 'pointer-events-none absolute h-3 w-3 border-ink/25';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-[clamp(0.5rem,1.6vw,1.25rem)] bottom-6 top-[4.6rem] hidden md:block">
      <span className={`${corner} left-0 top-0 border-l border-t`} />
      <span className={`${corner} right-0 top-0 border-r border-t`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} bottom-0 right-0 border-b border-r`} />
    </div>
  );
}

/**
 * The name, set huge, with a stack of fading echoes rising from it — a printed
 * after-image. On load the echoes unfold upward; on scroll they spread apart;
 * on pointer move each echo trails a little further behind the cursor.
 *
 * Echo offsets are written straight to each layer's transform (no CSS variables),
 * so scrolling and pointer moves only touch the compositor.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduced = prefersReducedMotion();
    const echoes = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-echo]'));
    const chars = el.querySelectorAll('[data-char]');

    const ctx = gsap.context(() => {
      const state = { intro: reduced ? 1 : 0, scroll: 0 };
      const setY = echoes.map((e) => gsap.quickSetter(e, 'y', 'px'));
      let fontPx = parseFloat(getComputedStyle(echoes[0]).fontSize);
      const render = () => {
        const gap = (REST_GAP * state.intro + SCROLL_GAP * state.scroll) * fontPx;
        setY.forEach((set, i) => set(-(i + 1) * gap));
      };
      const onResize = () => {
        fontPx = parseFloat(getComputedStyle(echoes[0]).fontSize);
        render();
      };
      window.addEventListener('resize', onResize);
      render();
      if (reduced) return () => window.removeEventListener('resize', onResize);

      gsap
        .timeline({ delay: 0.15 })
        .from(chars, { yPercent: 105, duration: 1.4, ease: 'expo.out', stagger: 0.05 })
        .to(state, { intro: 1, duration: 1.6, ease: 'expo.out', onUpdate: render }, 0.55)
        .from(echoes, { opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power2.out' }, 0.55)
        .from('[data-sharma]', { opacity: 0, x: -30, duration: 1.2, ease: 'expo.out' }, 0.9)
        .from('[data-intro]', { opacity: 0, y: 18, duration: 1, ease: 'expo.out', stagger: 0.07 }, 0.4)
        .from('[data-sticker]', { scale: 0.7, rotate: -18, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.6)' }, 0.8)
        .from('[data-tape]', { scaleX: 0, opacity: 0, duration: 0.6, ease: 'power3.out' }, 1.5);

      // scroll: echoes fan out as the hero leaves, the name sinks a little
      gsap.to(state, {
        scroll: 1,
        ease: 'none',
        onUpdate: render,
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
        let pending = false, lastX = 0;
        const onMove = (e: PointerEvent) => {
          lastX = e.clientX;
          if (pending) return;
          pending = true;
          requestAnimationFrame(() => {
            pending = false;
            const dx = (lastX / window.innerWidth - 0.5) * 2;
            movers.forEach((m, i) => m(dx * (i + 1) * 7));
          });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('resize', onResize);
        };
      }
      return () => window.removeEventListener('resize', onResize);
    }, el);
    return () => ctx.revert();
  }, []);

  const name = profile.first.split('');


  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-name"
      className="hero-field relative isolate flex min-h-[100svh] flex-col justify-between overflow-x-clip px-[clamp(1rem,3vw,2.5rem)] pt-24"
    >
      <CropMarks />

      {/* Running head — editorial metadata, like the top of a printed page */}
      <div className="relative grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/70 pt-3 md:grid-cols-4">
        <span aria-hidden="true" className="absolute inset-x-0 top-[3px] border-t rule" />
        <p data-intro className="label pt-1.5">
          <span className="text-red">N° 01</span> — Portfolio 2026
        </p>
        <p data-intro className="label pt-1.5">
          B.Tech CSE
          <br />
          <span className="text-muted">Big Data &amp; Analytics</span>
        </p>
        <p data-intro className="label pt-1.5">
          {profile.education.school.split(',')[1]?.trim()}
          <br />
          <span className="text-muted">{profile.location}</span>
        </p>
        <p data-intro className="label flex items-start gap-2 pt-1.5">
          <span className="mt-[0.3em] inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-red motion-reduce:animate-none" aria-hidden="true" />
          <span>
            Open to internships
            <br />
            <span className="text-muted">SWE · ML · Applied AI</span>
          </span>
        </p>
      </div>

      <div className="relative mt-10 flex-1 pb-[12vw] md:mt-[5vh] md:grid md:grid-cols-12 md:gap-x-6 md:pb-0">
        {/* Statement with a run-in label set into its first-line indent */}
        <div className="relative md:col-span-7 lg:col-span-6">
          <p data-intro className="label absolute left-0 top-[0.95em] text-muted md:top-[1.15em]">
            <span className="text-red">✦</span>&nbsp; Hello — I’m Nishtha
          </p>
          <p
            data-intro
            className="serif-text pt-8 text-[clamp(1.7rem,3.3vw,3.1rem)] leading-[1.06] tracking-[-0.018em] md:pt-0 md:indent-[12.5rem]"
          >
            Exploring <em className="display-italic text-red">data</em>, <em className="display-italic text-red">patterns</em>, and the{' '}
            <em className="display-italic">unexpected</em> along the way.
          </p>

          {/* Deck: an abstract, offset under the statement like a paper's summary */}
          <div data-intro className="mt-7 grid grid-cols-[auto_1fr] gap-x-4 md:ml-[33%] md:mt-9">
            <p className="label pt-1 text-red">Abstract</p>
            <p className="max-w-[36ch] border-l rule pl-4 text-[0.98rem] leading-relaxed text-muted">
              {profile.headline}. Building agents, retrieval pipelines, auth infrastructure and deployed models — with an eye
              for the interface.
            </p>
          </div>
        </div>

        {/* The sticker sits on the type, like one pressed onto a printed poster */}
        <figure
          data-sticker
          className="absolute -bottom-[6vw] right-[4vw] z-20 w-[36vw] md:bottom-auto md:right-[7vw] md:top-[1vh] md:w-[min(23vw,21rem)]"
        >
          <div aria-hidden="true" className="halftone absolute -inset-[16%] -z-10 rounded-full opacity-90 [mask-image:radial-gradient(circle,#000_40%,transparent_68%)]" />
          <span
            data-tape
            aria-hidden="true"
            className="tape absolute -top-[5%] left-1/2 z-10 h-[11%] w-[34%] -translate-x-1/2 rotate-[-4deg]"
          />
          <JellySticker src="/img/avatar-720.webp" alt="Illustrated avatar of Nishtha: long dark hair, headphones, eyes closed in a smile" />
          <figcaption className="label absolute -right-7 top-[8%] hidden origin-top-left translate-x-full rotate-90 whitespace-nowrap text-muted md:block">
            fig. 01 — the author, illustrated
          </figcaption>
        </figure>
      </div>

      {/* The name */}
      <div className="relative -mx-[clamp(1rem,3vw,2.5rem)] mt-[calc(6*0.07*23vw+1.5rem)] select-none">
        <div aria-hidden="true" className="halftone-band pointer-events-none absolute inset-x-0 bottom-0 h-[62%]" />
        <h1 id="hero-name" data-name className="relative leading-none">
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden="true" className="relative block">
            {Array.from({ length: ECHOES }).map((_, i) => (
              <span
                key={i}
                data-echo
                className="display pointer-events-none absolute inset-x-0 bottom-0 block whitespace-nowrap text-center text-[29vw] will-change-transform md:text-[23vw]"
                style={{
                  transform: `translateY(-${(i + 1) * REST_GAP}em)`,
                  color: `color-mix(in srgb, var(--color-red) ${82 - i * 13}%, var(--color-paper))`,
                  zIndex: -i - 1,
                }}
              >
                {profile.first}
              </span>
            ))}
            <span className="display relative block whitespace-nowrap text-center text-[29vw] text-red md:text-[23vw]">
              {name.map((c, i) => (
                <span key={i} className="inline-block overflow-clip align-bottom [overflow-clip-margin:0.1em]">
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
            className="display-italic absolute bottom-[3%] right-[6%] text-[clamp(2.4rem,8.5vw,9rem)] text-ink md:bottom-[38%]"
          >
            Sharma
          </span>
        </h1>
      </div>
    </section>
  );
}
