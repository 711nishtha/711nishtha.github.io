import { useEffect, useLayoutEffect, useRef } from 'react';
import { Curtain } from './components/Curtain';
import { Marquee } from './components/Marquee';
import { Nav } from './components/Nav';
import { profile } from './data/profile';
import { bySlug } from './data/projects';
import { ScrollTrigger, scrollToTarget, startSmoothScroll } from './lib/motion';
import { useRoute } from './lib/router';
import { CaseStudy } from './pages/CaseStudy';
import { About } from './sections/About';
import { Archive } from './sections/Archive';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Notes } from './sections/Notes';
import { Toolkit } from './sections/Toolkit';
import { Work } from './sections/Work';

const HOME_TITLE = 'Nishtha Sharma — Data & ML systems · Portfolio';
const HOME_DESC =
  'Nishtha Sharma is a B.Tech Computer Science student specialising in Big Data & Analytics, building ML systems, agents and backend infrastructure. Case studies, research and open-source work.';

function Home() {
  useLayoutEffect(() => {
    document.title = HOME_TITLE;
    document.querySelector('meta[name="description"]')?.setAttribute('content', HOME_DESC);
  }, []);
  return (
    <>
      <Hero />
      <div className="border-y rule py-5 text-[clamp(2rem,5vw,4.5rem)] leading-none">
        <Marquee words={profile.interests} />
      </div>
      <About />
      <Work />
      <Archive />
      <Notes />
      <Toolkit />
      <Contact />
    </>
  );
}

export default function App() {
  const route = useRoute();
  const routeKey = route.name === 'work' ? `work:${route.slug}` : `home:${route.hash}`;
  const homeScroll = useRef(0);

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    startSmoothScroll();
    // Late layout shifts (webfonts, images) move every trigger; re-measure after them.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(refresh, 150); // one re-measure per burst of layout changes
    });
    ro.observe(document.body);
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', refresh);
      ro.disconnect();
    };
  }, []);

  // Scroll position follows the route: top of a case study, the requested section,
  // or wherever you were on the index when you left it.
  useEffect(() => {
    const remember = () => {
      if (window.location.pathname === '/') homeScroll.current = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  useLayoutEffect(() => {
    ScrollTrigger.refresh();
    if (route.name === 'work') scrollToTarget(0, true);
    else if (route.hash) scrollToTarget(`#${route.hash}`, true);
    else scrollToTarget(homeScroll.current, true);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  const project = route.name === 'work' ? bySlug(route.slug) : undefined;

  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        {project ? (
          <>
            <CaseStudy key={project.slug} p={project} />
            <Contact />
          </>
        ) : (
          <Home />
        )}
      </main>
      <Curtain />
    </>
  );
}
