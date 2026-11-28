// Post-build: give every case study its own static index.html (correct title,
// description, canonical and Open Graph tags) so deep links return 200 on
// GitHub Pages and are indexable. Also writes 404.html, sitemap.xml, robots.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://711nishtha.github.io';
const dist = 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const src = readFileSync('src/data/projects.ts', 'utf8');

// Pull slug/title/oneLiner/kicker out of the data file without executing TS.
const projects = [...src.matchAll(/slug: '([^']+)',\s*no: '[^']+',\s*title: '([^']+)',\s*kicker: '([^']+)',[\s\S]*?oneLiner: '([^']+)'/g)].map(
  ([, slug, title, kicker, oneLiner]) => ({ slug, title, kicker, oneLiner }),
);
if (projects.length < 10) throw new Error(`expected projects, parsed ${projects.length}`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = ({ title, desc, url }) =>
  html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);

for (const p of projects) {
  const dir = join(dist, 'work', p.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page({ title: `${p.title} — Nishtha Sharma`, desc: `${p.oneLiner} ${p.kicker}.`, url: `${SITE}/work/${p.slug}/` }));
}
writeFileSync(join(dist, '404.html'), page({ title: 'Not found — Nishtha Sharma', desc: 'This page does not exist.', url: `${SITE}/` }));

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...projects.map((p) => `/work/${p.slug}/`)];
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(dist, '.nojekyll'), '');
console.log(`prerendered ${projects.length} case studies + 404, sitemap, robots`);
