import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { load } from 'cheerio';
import config from '../astro.config.mjs';
import { portfolioCopy } from '../src/config/portfolio.ts';
import { publication } from '../src/config/publication.ts';

const base = config.base.replace(/\/$/, '');

// Inspect the actual output, including CMS-generated detail routes.
async function readOutput(directory = '') {
  const entries = await readdir(`dist/${directory}`, { withFileTypes: true });
  const pages = [];
  for (const entry of entries) {
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory()) pages.push(...await readOutput(`${path}/`));
    else pages.push(path);
  }
  return pages;
}

const pages = new Map();
const outputFiles = new Set(await readOutput());
for (const path of [...outputFiles].filter((path) => path.endsWith('.html'))) {
  const url = new URL(`${base}/${path.replace(/index\.html$/, '')}`, config.site);
  pages.set(url.pathname, load(await readFile(`dist/${path}`, 'utf8')));
}
for (const path of publication.staticPaths) assert(pages.has(`${base}/${path}`), `Pagina mancante: ${path}`);
assert(pages.has(`${base}/404.html`), 'Pagina 404 mancante');
for (const [pathname, page] of pages) {
  const canonical = new URL(pathname, config.site);
  assert.equal(page('html').attr('lang'), 'it', pathname);
  assert.equal(page('main h1').length, 1, pathname);
  assert(page('main h1').text().trim().length > 0, pathname);
  assert(page('title').text().trim().length > 0, pathname);
  assert(page('meta[name=description]').attr('content')?.trim().length > 0, pathname);
  const errorPage = pathname === `${base}/404.html`;
  assert.equal(page('link[rel=canonical]').attr('href'), errorPage ? undefined : canonical.href, pathname);
  assert.equal(page('meta[property="og:title"]').attr('content'), page('title').text(), pathname);
  assert.equal(page('meta[property="og:description"]').attr('content'), page('meta[name=description]').attr('content'), pathname);
  assert.equal(page('meta[property="og:url"]').attr('content'), errorPage ? undefined : canonical.href, pathname);
  assert.equal(page('meta[name="twitter:card"]').attr('content'), 'summary_large_image', pathname);
  assert.equal(page('meta[property="og:image"]').attr('content'), new URL(`${base}/${publication.socialImage}`, config.site).href, pathname);
  assert.equal(page('footer a[href="/privacy/"]').length, 1, pathname);
  assert.equal(page('footer a[href="/licenze/"]').length, 1, pathname);
  for (const social of publication.socials) assert.equal(page(`footer a[href="${social.href}"][rel=me]`).length, 1, pathname);
  if (errorPage) assert.match(page('meta[name=robots]').attr('content'), /noindex/);
  assert.equal(page('script[src^="https://"], link[href^="https://fonts."]').length, 0, pathname);
  for (const link of page('a[href]').toArray()) {
    const destination = new URL(page(link).attr('href'), canonical);
    if (destination.origin !== canonical.origin) continue;
    const target = pages.get(destination.pathname);
    if (!target) {
      assert(outputFiles.has(decodeURIComponent(destination.pathname.slice(base.length + 1))), `Risorsa interna mancante: ${destination.pathname} da ${pathname}`);
      continue;
    }
    if (destination.hash) {
      const id = decodeURIComponent(destination.hash.slice(1));
      assert.equal(target('[id]').toArray().filter((element) => target(element).attr('id') === id).length, 1, `Ancora mancante o duplicata: ${destination.href}`);
    }
  }
}

for (const file of ['robots.txt', 'sitemap.xml', 'favicon.svg', publication.socialImage]) assert(outputFiles.has(file), `File pubblico mancante: ${file}`);
const robots = await readFile('dist/robots.txt', 'utf8');
assert.match(robots, /User-agent: \*/);
assert(robots.includes(`Sitemap: ${new URL('sitemap.xml', config.site).href}`));
const sitemap = load(await readFile('dist/sitemap.xml', 'utf8'), {xml: true});
const locations = sitemap('loc').toArray().map((element) => sitemap(element).text());
const expectedLocations = [...pages].filter(([, page]) => !page('meta[name=robots]').attr('content')?.includes('noindex')).map(([path]) => new URL(path, config.site).href);
const alphabetically = (left, right) => left.localeCompare(right);
assert.deepEqual([...locations].sort(alphabetically), expectedLocations.sort(alphabetically), 'La sitemap deve coincidere con le pagine indicizzabili');
assert.equal(new Set(locations).size, locations.length, 'URL duplicati nella sitemap');

const html = pages.get(`${base}/`);
assert(html, 'Homepage mancante');
assert.equal(html('[data-home-description]').text(),html('meta[name=description]').attr('content'));
assert.equal(html('.home-actions .button').attr('href'),`${base}/cv/`);
assert.equal(html('a[href^="mailto:"], a[href^="tel:"]').length,0);
if ((process.env.PORTFOLIO_SOURCE ?? 'local') === 'local') {
  assert.equal(html('h1').text(),portfolioCopy.home.title);
  assert.equal(html('.home-featured .project-card, .home-portrait').length,0);
  assert.equal(html('.home-featured .empty-projects h3').text(),portfolioCopy.home.emptyTitle);
  const portfolio = pages.get(`${base}/progetti/`);
  assert.equal(portfolio('main h1').text(), 'Tutti i progetti.');
  assert.equal(portfolio('.empty-projects h2').text(), portfolioCopy.projects.emptyTitle);
  assert.equal(portfolio('.project-card').length, 0, 'La demo non deve entrare nella build');
  const resume = pages.get(`${base}/cv/`);
  assert.equal(resume('main h1').text(), 'Il mio percorso.');
  assert.equal(resume('.empty-projects h2').text(), portfolioCopy.resume.emptyTitle);
}
for (const [pathname, page] of pages) assert.equal(page('.demo-notice').length, 0, `Contenuto dimostrativo nella build: ${pathname}`);

// Non consentire un rilascio accidentale dell’informativa lasciata in bozza.
assert(publication.privacyEmail.trim(), 'Pubblicazione bloccata: definire con il titolare un recapito privacy pubblico in src/config/publication.ts');
assert.equal(pages.get(`${base}/privacy/`)('.information-draft').length, 0, 'Informativa privacy ancora in bozza');
