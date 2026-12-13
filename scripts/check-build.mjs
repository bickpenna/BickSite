import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { load } from 'cheerio';
import config from '../astro.config.mjs';
import { HOME_PROJECT_LIMIT, portfolioCopy } from '../src/config/portfolio.ts';
import { publication } from '../src/config/publication.ts';

const base = config.base.replace(/\/$/, '');

// Inspect the actual output, including CMS-generated detail routes.
async function readOutput(directory = '') {
  const entries = await readdir(`dist/${directory}`, { withFileTypes: true });
  const pages = [];
  for (const entry of entries) {
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory()) pages.push(...(await readOutput(`${path}/`)));
    else pages.push(path);
  }
  return pages;
}

const pages = new Map();
const faviconVariants = new Set();
const outputFiles = new Set(await readOutput());
for (const path of [...outputFiles].filter((path) => path.endsWith('.html'))) {
  const url = new URL(`${base}/${path.replace(/index\.html$/, '')}`, config.site);
  pages.set(url.pathname, load(await readFile(`dist/${path}`, 'utf8')));
}
for (const path of publication.staticPaths)
  assert(pages.has(`${base}/${path}`), `Pagina mancante: ${path}`);
assert(pages.has(`${base}/404.html`), 'Pagina 404 mancante');
for (const [pathname, page] of pages) {
  const canonical = new URL(pathname, config.site);
  assert.equal(page('html').attr('lang'), 'it', pathname);
  assert.equal(page('main h1').length, 1, pathname);
  assert(page('main h1').text().trim().length > 0, pathname);
  assert(page('title').text().trim().length > 0, pathname);
  assert(page('meta[name=description]').attr('content')?.trim().length > 0, pathname);
  assert.equal(page('link[rel=icon]').length, 1, pathname);
  const icon = page('link[rel=icon]');
  const iconUrl = new URL(icon.attr('href'), canonical);
  assert(
    ['image/png', 'image/svg+xml'].includes(icon.attr('type')),
    `Formato favicon non valido: ${pathname}`,
  );
  assert(
    iconUrl.protocol === 'https:' && !iconUrl.username && !iconUrl.password && !iconUrl.port,
    `URL favicon non valido: ${pathname}`,
  );
  const localIcon =
    iconUrl.origin === canonical.origin && iconUrl.pathname === `${base}/favicon.svg`;
  assert(
    localIcon || iconUrl.hostname === 'cdn.sanity.io',
    `Origine favicon non ammessa: ${pathname}`,
  );
  faviconVariants.add(`${icon.attr('type')}:${iconUrl.href}`);
  const errorPage = pathname === `${base}/404.html`;
  assert.equal(
    page('link[rel=canonical]').attr('href'),
    errorPage ? undefined : canonical.href,
    pathname,
  );
  assert.equal(page('meta[property="og:title"]').attr('content'), page('title').text(), pathname);
  assert.equal(
    page('meta[property="og:description"]').attr('content'),
    page('meta[name=description]').attr('content'),
    pathname,
  );
  assert.equal(
    page('meta[property="og:url"]').attr('content'),
    errorPage ? undefined : canonical.href,
    pathname,
  );
  assert.equal(page('meta[name="twitter:card"]').attr('content'), 'summary_large_image', pathname);
  assert.equal(
    page('meta[property="og:image"]').attr('content'),
    new URL(`${base}/${publication.socialImage}`, config.site).href,
    pathname,
  );
  assert.equal(page('footer a[href="/privacy/"]').length, 1, pathname);
  assert.equal(page('footer a[href="/licenze/"]').length, 1, pathname);
  assert.equal(page('footer a[rel=me]').length, 0, pathname);
  if (errorPage) assert.match(page('meta[name=robots]').attr('content'), /noindex/);
  assert.equal(page('script[src^="https://"], link[href^="https://fonts."]').length, 0, pathname);
  for (const link of page('a[href]').toArray()) {
    const destination = new URL(page(link).attr('href'), canonical);
    if (destination.origin !== canonical.origin) continue;
    const target = pages.get(destination.pathname);
    if (!target) {
      assert(
        outputFiles.has(decodeURIComponent(destination.pathname.slice(base.length + 1))),
        `Risorsa interna mancante: ${destination.pathname} da ${pathname}`,
      );
      continue;
    }
    if (destination.hash) {
      const id = decodeURIComponent(destination.hash.slice(1));
      assert.equal(
        target('[id]')
          .toArray()
          .filter((element) => target(element).attr('id') === id).length,
        1,
        `Ancora mancante o duplicata: ${destination.href}`,
      );
    }
  }
}
assert.equal(faviconVariants.size, 1, 'Il favicon deve essere condiviso da tutte le pagine');

for (const file of ['robots.txt', 'sitemap.xml', 'favicon.svg', publication.socialImage])
  assert(outputFiles.has(file), `File pubblico mancante: ${file}`);
const robots = await readFile('dist/robots.txt', 'utf8');
assert.match(robots, /User-agent: \*/);
assert(robots.includes(`Sitemap: ${new URL('sitemap.xml', config.site).href}`));
const sitemap = load(await readFile('dist/sitemap.xml', 'utf8'), { xml: true });
const locations = sitemap('loc')
  .toArray()
  .map((element) => sitemap(element).text());
const expectedLocations = [...pages]
  .filter(([, page]) => !page('meta[name=robots]').attr('content')?.includes('noindex'))
  .map(([path]) => new URL(path, config.site).href);
const alphabetically = (left, right) => left.localeCompare(right);
assert.deepEqual(
  [...locations].sort(alphabetically),
  expectedLocations.sort(alphabetically),
  'La sitemap deve coincidere con le pagine indicizzabili',
);
assert.equal(new Set(locations).size, locations.length, 'URL duplicati nella sitemap');

const html = pages.get(`${base}/`);
assert(html, 'Homepage mancante');
assert.equal(
  html('[data-home-description]').text(),
  html('meta[name=description]').attr('content'),
);
assert.equal(html('.home-actions .button').attr('href'), `${base}/cv/`);
assert.equal(html('.home-actions .text-link').attr('href'), `${base}/progetti/`);
assert(
  html('.home-featured .project-card').length <= HOME_PROJECT_LIMIT,
  'La homepage supera il limite di tre progetti',
);
assert.equal(html('a[href^="mailto:"], a[href^="tel:"]').length, 0);
if ((process.env.PORTFOLIO_SOURCE ?? 'local') === 'local') {
  assert.equal(html('h1').text(), portfolioCopy.home.title);
  assert.equal(html('.home-featured .project-card, .home-portrait').length, 0);
  assert.equal(html('.home-featured .empty-projects h3').text(), portfolioCopy.home.emptyTitle);
  const portfolio = pages.get(`${base}/progetti/`);
  assert.equal(portfolio('main h1').text(), 'Tutti i progetti.');
  assert.equal(portfolio('.empty-projects h2').text(), portfolioCopy.projects.emptyTitle);
  assert.equal(portfolio('.project-card').length, 0, 'La demo non deve entrare nella build');
  const resume = pages.get(`${base}/cv/`);
  assert.equal(resume('main h1').text(), 'Il mio percorso.');
  assert.equal(resume('.empty-projects h2').text(), portfolioCopy.resume.emptyTitle);
}
for (const [pathname, page] of pages)
  assert.equal(page('.demo-notice').length, 0, `Contenuto dimostrativo nella build: ${pathname}`);

// Non consentire un rilascio accidentale dell’informativa lasciata in bozza.
assert(
  pages.get(`${base}/privacy/`)('.privacy-contact a[href^="mailto:"]').length === 1,
  'Pubblicazione bloccata: completare il recapito privacy in Sanity',
);
assert.equal(
  pages.get(`${base}/privacy/`)('.information-draft').length,
  0,
  'Informativa privacy ancora in bozza',
);
assert(
  pages.get(`${base}/privacy/`)('main section').length > 0,
  'Informativa privacy senza sezioni CMS',
);

assert.equal(
  pages.get(`${base}/licenze/`)('.information-draft').length,
  0,
  'Crediti CMS ancora in bozza',
);
assert(pages.get(`${base}/licenze/`)('main section').length > 0, 'Crediti senza sezioni CMS');
