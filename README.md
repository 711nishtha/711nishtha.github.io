# nishtha — portfolio

Source for [711nishtha.github.io](https://711nishtha.github.io/): the portfolio of Nishtha Sharma,
B.Tech CSE (Big Data & Analytics) at Ganpat University.

## Design notes

An editorial "lab notebook": warm paper for the narrative, ink for the case studies, one vermilion
accent. Fraunces (display, with its soft/wonky axes) is paired with Geist and Geist Mono for
specimen-style annotations.

- **Echo type** — the name is set huge with a stack of fading after-images that unfold on load,
  fan out on scroll and trail the cursor.
- **Soft sticker** — the avatar is printed on a WebGL membrane you can grab and stretch. Springs,
  neighbour coupling and a Gaussian grab, integrated at a fixed 1/240 s step; the loop sleeps at rest.
- **Case studies as decisions** — every project is written as problem → system shape → measurements →
  known limits, with pipeline diagrams drawn from data. Red marks deterministic code.
- **The index** — tools are cross-referenced to the case studies that use them.

Motion respects `prefers-reduced-motion` throughout (static sticker, no smooth scroll, no reveals).

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · GSAP + ScrollTrigger · Lenis

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check, build, pre-render case-study routes into dist/
npm run preview
```

`scripts/prerender.mjs` writes a static `index.html` per case study (`/work/<slug>/`) with its own
title, description and canonical URL, plus `404.html`, `sitemap.xml` and `robots.txt`, so deep links
work on GitHub Pages. Content lives in `src/data/` — every figure there is sourced from the linked
repository's own README.

Deployed by GitHub Actions on every push to `main`.
