import { useEffect, useRef } from 'react';
import { JellySticker } from '../components/JellySticker';
import { profile } from '../data/profile';
import { gsap, isCoarsePointer, prefersReducedMotion } from '../lib/motion';

const ECHOES = 6;
const REST_GAP = 0.07; // em between echoes once the intro has played
const SCROLL_GAP = 0.1; // extra em the echoes fan out by as the hero scrolls away

/**
 * The masthead: a catalogue card for the person — lettered field labels over values
 * set in the display serif, with availability stamped in ink as the one inverted cell.
 */
function Masthead() {
  const cells = [
    { k: 'Edition', v: <>Portfolio <em className="display-italic text-red">’26</em></>, sub: 'N° 01 — a working notebook' },
    { k: 'Discipline', v: 'B.Tech CSE', sub: 'Big Data & Analytics' },
    { k: 'Institution', v: profile.education.school.split(',')[1]?.trim(), sub: profile.location },
  ];
  return (
    <div className="relative">
      <span data-masthead-rule aria-hidden="true" className="block h-[2px] origin-left bg-ink" />
      <span aria-hidden="true" className="mt-[3px] block border-t rule" />
      <dl className="grid grid-cols-2 border-b rule md:grid-cols-[1fr_1fr_1fr_1.15fr]">
        {cells.map((c, i) => (
          <div
            key={c.k}
            data-cell
            className={`px-0 py-3 md:px-5 ${i > 0 ? 'md:border-l md:border-line' : 'md:pl-0'} ${i % 2 ? 'max-md:border-l max-md:border-line max-md:pl-4' : ''} ${i > 1 ? 'max-md:border-t max-md:border-line' : ''}`}
          >
            <dt className="label flex items-center gap-2 text-[0.62rem] text-muted">
              <span className="font-mono text-red">({String.fromCharCode(97 + i)})</span>
              {c.k}
            </dt>
            <dd className="serif-text mt-1.5 text-[clamp(1.05rem,1.5vw,1.4rem)] leading-tight">{c.v}</dd>
            <dd className="label mt-1 text-[0.62rem] text-muted">{c.sub}</dd>
          </div>
        ))}
        {/* The stamp: availability, inverted */}
        <div
          data-cell
          className="on-ink tex-ink relative bg-ink px-4 py-3 text-paper max-md:border-t max-md:border-line md:px-5"
        >
          <dt className="label flex items-center gap-2 text-[0.62rem] text-muted-ink">
            <span className="font-mono text-red">(d)</span>
            Status
            <span className="relative ml-auto flex h-2 w-2" aria-hidden="true">
              <span className="absolute inset-0 animate-ping rounded-full bg-red opacity-60 motion-reduce:animate-none" />
              <span className="relative h-2 w-2 rounded-full bg-red" />
            </span>
          </dt>
          <dd className="display-italic mt-1.5 text-[clamp(1.1rem,1.6vw,1.5rem)] leading-tight">Open to internships</dd>
          <dd className="label mt-1 text-[0.62rem] text-muted-ink">SWE · ML · Applied AI</dd>
        </div>
      </dl>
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
        .from('[data-cell]', { opacity: 0, y: 10, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.3)
        .from('[data-masthead-rule]', { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, 0.1);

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
      className="hero-field relative isolate flex min-h-[100svh] flex-col justify-between overflow-x-clip px-[clamp(1rem,3vw,2.5rem)] pt-[5.25rem]"
    >
      <Masthead />

      <div className="relative mt-10 flex-1 pb-[12vw] md:mt-[2.5vh] md:pb-0">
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
      <div className="relative -mx-[clamp(1rem,3vw,2.5rem)] mt-[calc(6*0.07*23vw+0.75rem)] select-none">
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
