import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { load } from 'cheerio';
import config from '../astro.config.mjs';
import { portfolioCopy } from '../src/config/portfolio.ts';

// Inspect the actual output, including CMS-generated detail routes.
async function readPages(directory = '') {
  const entries = await readdir(`dist/${directory}`, { withFileTypes: true });
  const pages = [];
  for (const entry of entries) {
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory()) pages.push(...await readPages(`${path}/`));
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
  return pages;
}

const pages = new Map();
for (const path of await readPages()) {
  const url = new URL(`${config.base}/${path.replace(/index\.html$/, '')}`, config.site);
  pages.set(url.pathname, load(await readFile(`dist/${path}`, 'utf8')));
}
assert(pages.has(`${config.base}/progetti/`), 'Elenco progetti mancante');
assert(pages.has(`${config.base}/cv/`), 'Curriculum mancante');
for (const [pathname, page] of pages) {
  const canonical = new URL(pathname, config.site);
  assert.equal(page('html').attr('lang'), 'it', pathname);
  assert.equal(page('main h1').length, 1, pathname);
  assert(page('main h1').text().trim().length > 0, pathname);
  assert(page('title').text().trim().length > 0, pathname);
  assert(page('meta[name=description]').attr('content')?.trim().length > 0, pathname);
  assert.equal(page('link[rel=canonical]').attr('href'), canonical.href, pathname);
  assert.equal(page('script[src^="https://"], link[href^="https://fonts."]').length, 0, pathname);
  for (const link of page('a[href]').toArray()) {
    const destination = new URL(page(link).attr('href'), canonical);
    if (destination.origin !== canonical.origin) continue;
    const target = pages.get(destination.pathname);
    assert(target, `Pagina interna mancante: ${destination.pathname} da ${pathname}`);
    if (destination.hash) {
      const id = decodeURIComponent(destination.hash.slice(1));
      assert.equal(target('[id]').toArray().filter((element) => target(element).attr('id') === id).length, 1, `Ancora mancante o duplicata: ${destination.href}`);
    }
  }
}

const html = pages.get(`${config.base}/`);
assert(html, 'Homepage mancante');
assert.equal(html('[data-home-description]').text(),html('meta[name=description]').attr('content'));
assert.equal(html('.home-actions .button').attr('href'),`${config.base}/cv/`);
assert.equal(html('a[href^="mailto:"], a[href^="tel:"]').length,0);
if ((process.env.PORTFOLIO_SOURCE ?? 'local') === 'local') {
  assert.equal(html('h1').text(),portfolioCopy.home.title);
  assert.equal(html('.home-featured .project-card, .home-portrait').length,0);
  assert.equal(html('.home-featured .empty-projects h3').text(),portfolioCopy.home.emptyTitle);
  const portfolio = pages.get(`${config.base}/progetti/`);
  assert.equal(portfolio('main h1').text(), 'Tutti i progetti.');
  assert.equal(portfolio('.empty-projects h2').text(), portfolioCopy.projects.emptyTitle);
  assert.equal(portfolio('.project-card').length, 0, 'La demo non deve entrare nella build');
  const resume = pages.get(`${config.base}/cv/`);
  assert.equal(resume('main h1').text(), 'Il mio percorso.');
  assert.equal(resume('.empty-projects h2').text(), portfolioCopy.resume.emptyTitle);
}
for (const [pathname, page] of pages) assert.equal(page('.demo-notice').length, 0, `Contenuto dimostrativo nella build: ${pathname}`);
