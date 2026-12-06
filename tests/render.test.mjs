import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { createServer } from 'vite';
import astro from '@astrojs/vite-plugin-astro';
import { experimental_AstroContainer } from 'astro/container';
import { load } from 'cheerio';
import config from '../astro.config.mjs';
import home from '../src/content/home.json' with { type: 'json' };
import { readHome } from '../src/content/home.mjs';
import { readProfile, readProjects } from '../src/content/portfolio.mjs';
import { readImage } from '../src/content/image.mjs';

let server;
let container;
let Page;
let Image;
let provider;
let fixture;

before(async () => {
  server = await createServer({
    configFile: false, base: `${config.base}/`, logLevel: 'error',
    plugins: [astro({ site: config.site, trailingSlash: config.trailingSlash })],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ default: Page } = await server.ssrLoadModule('/src/pages/index.astro'));
  ({ default: Image } = await server.ssrLoadModule('/src/components/ContentImage.astro'));
  ({ contentProvider: provider } = await server.ssrLoadModule('/src/content/provider.ts'));
  provider.getHome = async () => {
    if (fixture.error) throw fixture.error;
    return fixture.home;
  };
  provider.getProfile = async () => {
    assert(fixture.profile, 'Il profilo non deve essere letto per la home essenziale');
    return fixture.profile;
  };
  provider.getProjects = async () => {
    assert(fixture.projects, 'I progetti non devono essere letti per la home essenziale');
    return fixture.projects;
  };
  container = await experimental_AstroContainer.create({ astroConfig: config });
});

after(async () => { await server?.close(); });

async function render(overrides = {}) {
  fixture = {
    home: readHome(home),
    profile: readProfile({ name: 'Nome di prova', headline: 'Profilo', contactEmail: 'contatto@example.com' }),
    projects: [],
    ...overrides,
  };
  return load(await container.renderToString(Page, {
    request: new Request(`${config.site}${config.base}/`), partial: false,
  }));
}

test('il visitatore legge il nome scelto, metadati coerenti e naviga verso sezioni esistenti', async () => {
  const html = await render({ home: readHome({ ...home, displayName: 'Mario Penna', title: '{nome} | Portfolio' }) });
  assert.equal(html('title').text(), 'Mario Penna | Portfolio');
  assert.equal(html('header .brand').text(), 'Mario Penna*');
  assert.equal(html('footer .brand').text(), 'Mario Penna*');
  assert.equal(html('#about-title').text(), 'Piacere, Mario Penna.');
  assert.equal(html('h1').length, 1);
  assert.equal(html('[data-home-description]').text(), html('meta[name=description]').attr('content'));
  assert.equal(html('link[rel=canonical]').attr('href'), `${config.site}${config.base}/`);
  assert.equal(html('header .brand').attr('href'), `${config.base}/`);
  for (const link of html('a[href^="#"]').toArray()) {
    const id = html(link).attr('href').slice(1);
    assert.equal(html('[id]').toArray().filter((element) => html(element).attr('id') === id).length, 1);
  }
});

test('i progetti seguono la selezione editoriale, omettono le bozze mancanti e mostrano il racconto accessibile', async () => {
  const projects = readProjects([
    { title: 'Primo <script>alert(1)</script>', slug: 'primo', summary: 'Una descrizione', body: 'Una scelta\nUn risultato', technologies: ['Astro'], role: 'Sviluppo' },
    { title: 'Secondo', slug: 'secondo', summary: 'Un’altra descrizione' },
    { title: 'Fuori dalla selezione', slug: 'altro', summary: 'Non in evidenza' },
  ]);
  const html = await render({ projects, home: readHome({ ...home, featuredProjectSlugs: ['secondo', 'non-pubblicato', 'primo'] }) });
  assert.deepEqual(html('.project-card h3').toArray().map((element) => html(element).text()), ['Secondo', 'Primo <script>alert(1)</script>']);
  assert.equal(html('.empty-projects').length, 0);
  assert.equal(html('.project-card script').length, 0);
  assert.equal(html('.project-card').first().find('details, .tags').length, 0);
  assert.equal(html('.project-card summary').text(), home.presentation.projects.detailLabel);
  assert.equal(html('.project-card details .project-body').text(), 'Una scelta\nUn risultato');
  assert.equal(html('.tags li').text(), 'Astro');
});

test('senza selezioni e senza email il visitatore vede lo stato vuoto senza immagini o contatti fittizi', async () => {
  const html = await render({ profile: readProfile({ name: 'Nome', headline: 'Profilo' }), home: readHome({ ...home, presentation: { ...home.presentation, visualNotes: [], approach: [] } }) });
  assert.equal(html('.empty-projects h3').text(), home.presentation.projects.emptyTitle);
  assert.equal(html('.project-card, .hero-image img, .pen-sketch, a[href^="mailto:"], .contact-email, .sketch-notes, .approach-notes').length, 0);
});

test('l’immagine scelta ha testo alternativo, dimensioni e sorgenti responsive senza diventare HTML editoriale', async () => {
  const raw = { ...home, displayName: 'Mario Penna', heroImage: {
    alt: 'Il ritratto di {nome} <script>',
    asset: { url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png', metadata: { dimensions: { width: 800, height: 600 } } },
  } };
  const html = await render({ home: readHome(raw) });
  const image = html('.hero-image img');
  assert.equal(image.length, 1);
  assert.equal(image.attr('alt'), 'Il ritratto di Mario Penna <script>');
  assert.equal(image.attr('width'), '800');
  assert.equal(image.attr('height'), '600');
  assert.equal(image.attr('loading'), 'eager');
  assert.equal(image.attr('fetchpriority'), 'high');
  assert.equal(image.attr('decoding'), 'async');
  assert(image.attr('srcset').includes('800w'));
  assert.equal(html('.hero-image script').length, 0);
  assert.equal(html('.hero-image').closest('[aria-hidden=true]').length, 0);
  const lazy = load(await container.renderToString(Image, { props: { image: readImage(raw.heroImage), sizes: '50vw' } }));
  assert.equal(lazy('img').attr('loading'), 'lazy');
  assert.equal(lazy('img').attr('sizes'), '50vw');
});

test('la home precedente resta leggibile e un errore CMS può recuperare alla richiesta successiva', async () => {
  const legacy = await render({ home: readHome({ title: 'Titolo precedente', description: 'Descrizione precedente' }), profile: null, projects: null });
  assert.equal(legacy('h1').text(), 'Titolo precedente');
  assert.equal(legacy('main p').text(), 'Descrizione precedente');
  assert.equal(legacy('nav, .project-card').length, 0);
  await assert.rejects(() => render({ error: new Error('CMS non disponibile') }), /CMS non disponibile/);
  const recovered = await render();
  assert.equal(recovered('h1').length, 1);
});
