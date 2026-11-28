import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { profile } from '../data/profile';
import { gsap, getLenis, prefersReducedMotion, scrollToTarget } from '../lib/motion';
import { navigate, useRoute } from '../lib/router';
import { Magnetic } from './Magnetic';

const items = [
  { id: 'work', label: 'Work', no: '01' },
  { id: 'about', label: 'About', no: '02' },
  { id: 'notes', label: 'Notes', no: '03' },
  { id: 'contact', label: 'Contact', no: '04' },
];

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: profile.timezone }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/** Jump to a home section — scrolling if we're home, transitioning if we're not. */
export function useSectionLink() {
  const route = useRoute();
  return (e: MouseEvent, id: string) => {
    e.preventDefault();
    if (route.name === 'home') {
      scrollToTarget(`#${id}`);
      history.replaceState({}, '', `/#${id}`);
    } else navigate(`/#${id}`, 'Index');
  };
}

export function Nav() {
  const time = useClock();
  const go = useSectionLink();
  const route = useRoute();
  const [dark, setDark] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const progressRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // The bar flips to light-on-ink whenever an ink section sits beneath it.
  useEffect(() => {
    let lastY = window.scrollY;
    let queued = false;
    const measure = () => {
      queued = false;
      // A rect test against the (few) ink sections is far cheaper than hit-testing.
      const dark = [...document.querySelectorAll<HTMLElement>('[data-theme="ink"]')].some((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= 28 && r.bottom >= 28;
      });
      setDark(dark);
      const y = window.scrollY;
      // Reading progress (a transform, so it never triggers layout) and current section.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      const mid = window.innerHeight * 0.4;
      const current = items.find((it) => {
        const r = document.getElementById(it.id)?.getBoundingClientRect();
        return r && r.top <= mid && r.bottom >= mid;
      });
      setActive(current?.id ?? '');
      setScrolled(y > 40);
      // Tuck away while reading downward; return the moment the reader scrolls up.
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
    };
    const check = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(measure);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [route.name]);

  // Full-screen menu (small screens)
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      if (!prefersReducedMotion())
        gsap.fromTo(el.querySelectorAll('[data-mi]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.15 });
      el.querySelector<HTMLElement>('a')?.focus();
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    lenis?.start();
    document.body.style.overflow = '';
  }, [open]);

  const home = (e: MouseEvent) => {
    e.preventDefault();
    if (route.name === 'home') scrollToTarget(0);
    else navigate('/', 'Index');
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[color,background-color,transform] duration-500 ease-[var(--ease-out-expo)] ${
          dark || open ? 'text-paper' : 'text-ink'
        } ${hidden && !open ? '-translate-y-full' : ''} ${
          scrolled && !open ? (dark ? 'bg-ink' : 'bg-paper') : ''
        }`}
        onFocus={() => setHidden(false)}
      >
        <nav aria-label="Primary" className="flex items-center justify-between gap-6 px-[clamp(1rem,3vw,2.5rem)] py-4">
          <a href="/" onClick={home} className="group flex items-baseline gap-2">
            <span className="display-italic text-[1.55rem] leading-none transition-colors group-hover:text-red">Nishtha</span>
            <span className="label hidden opacity-75 sm:inline">Sharma — Portfolio ’26</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {items.map((it) => (
              <li key={it.id}>
                <Magnetic strength={0.25}>
                  <a
                    href={`/#${it.id}`}
                    onClick={(e) => go(e, it.id)}
                    aria-current={active === it.id ? 'location' : undefined}
                    className="group flex items-baseline gap-1.5 rounded-full px-3 py-2 text-[0.95rem]"
                  >
                    <span className={`font-mono text-[0.62rem] transition-colors ${active === it.id ? 'text-red' : 'opacity-75'}`}>
                      {active === it.id ? '✦' : it.no}
                    </span>
                    <span className={`ulink ${active === it.id ? '!bg-[length:100%_1px]' : ''}`}>{it.label}</span>
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-4">
            <p className="label hidden opacity-70 lg:block" aria-label={`Local time in Gujarat: ${time}`}>
              Gujarat <span className="tabular-nums">{time}</span> IST
            </p>
            <button
              type="button"
              className="label rounded-full border border-current px-4 py-2 md:hidden"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </nav>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-px overflow-hidden">
          <span ref={progressRef} className="block h-full origin-left bg-red will-change-transform" style={{ transform: 'scaleX(0)' }} />
        </span>
      </header>

      <div
        id="menu"
        ref={menuRef}
        hidden={!open}
        className="on-ink fixed inset-0 z-40 flex flex-col justify-end bg-ink px-6 pb-10 pt-24 text-paper md:hidden"
      >
        <ul className="flex flex-col gap-1">
          {items.map((it) => (
            <li key={it.id} className="mask">
              <a
                data-mi
                href={`/#${it.id}`}
                onClick={(e) => {
                  setOpen(false);
                  go(e, it.id);
                }}
                className="flex items-baseline gap-4 py-1"
              >
                <span className="font-mono text-xs text-muted-ink">{it.no}</span>
                <span className="display text-[17vw]">{it.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="label mt-10 text-muted-ink">
          Gujarat · {time} IST — {profile.email}
        </p>
      </div>
    </>
  );
}
