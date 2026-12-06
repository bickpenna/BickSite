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
import { projectsFixture } from './fixtures/projects.mjs';

let server;
let container;
let Page;
let ProjectsPage;
let ProjectPage;
let getStaticPaths;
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
  ({ default: ProjectsPage } = await server.ssrLoadModule('/src/pages/progetti/index.astro'));
  ({ default: ProjectPage, getStaticPaths } = await server.ssrLoadModule('/src/pages/progetti/[slug].astro'));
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

async function render(overrides = {}, { page = Page, path = '/', props = {} } = {}) {
  fixture = {
    home: readHome(home),
    profile: readProfile({ name: 'Nome di prova', headline: 'Profilo', contactEmail: 'contatto@example.com' }),
    projects: [],
    ...overrides,
  };
  return load(await container.renderToString(page, {
    request: new Request(`${config.site}${config.base}${path}`), props, partial: false,
  }));
}

test('il visitatore legge il nome scelto, metadati coerenti e naviga verso sezioni esistenti', async () => {
  const html = await render({ home: readHome({ ...home, displayName: 'Mario Penna', title: '{nome} | Portfolio' }) });
  assert.equal(html('title').text(), 'Mario Penna | Portfolio');
  assert.equal(html('header .brand').text(), 'Mario Penna*');
  assert.equal(html('footer .brand').text(), 'Mario Penna*');
  assert.equal(html('#about-title').text(), 'Piacere, Mario Penna.');
  assert.equal(html('h1').length, 1);
  assert.equal(html('main#contenuto').attr('tabindex'), '-1');
  assert.equal(html('[data-home-description]').text(), html('meta[name=description]').attr('content'));
  assert.equal(html('link[rel=canonical]').attr('href'), `${config.site}${config.base}/`);
  assert.equal(html('header .brand').attr('href'), `${config.base}/`);
  for (const link of html('a[href^="#"]').toArray()) {
    const id = html(link).attr('href').slice(1);
    assert.equal(html('[id]').toArray().filter((element) => html(element).attr('id') === id).length, 1);
  }
});

test('i progetti seguono la selezione editoriale, omettono i riferimenti mancanti e aprono il dettaglio', async () => {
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
  assert.deepEqual(html('.project-link').toArray().map((element) => html(element).attr('href')), [`${config.base}/progetti/secondo/`, `${config.base}/progetti/primo/`]);
  assert(html('.project-link').last().text().includes('Primo <script>alert(1)</script>'));
  assert.equal(html('.project-card .project-body').length, 0);
  assert.equal(html('.tags li').text(), 'Astro');
});

test('elenco e homepage riusano la scheda, con tutti i progetti nell’ordine editoriale e link generabili', async () => {
  const projects = readProjects(projectsFixture);
  const overrides = { projects, home: readHome({ ...home, featuredProjectSlugs: [projects[0].slug] }) };
  const homepage = await render(overrides);
  const listing = await render(overrides, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(homepage('.project-card').first().text(), listing('.project-card').first().text());
  assert.equal(homepage('.project-card h3').first().text(), listing('.project-card h2').first().text());
  assert.equal(listing('h1').text(), home.presentation.navigation.projects);
  assert.equal(listing('.project-card').length, projects.length);
  assert.deepEqual(listing('.project-card h2').toArray().map((element) => listing(element).text()), projects.map((project) => project.title));
  assert.equal(listing('title').text(), `${home.presentation.navigation.projects} | ${home.displayName}`);
  assert.equal(listing('meta[name=description]').attr('content'), home.presentation.projects.introduction);
  assert.equal(listing('link[rel=canonical]').attr('href'), `${config.site}${config.base}/progetti/`);
  assert.equal(listing('nav [aria-current=page]').attr('href'), `${config.base}/progetti/`);
  assert.equal(listing('nav a').eq(1).attr('href'), `${config.base}/#chi-sono`);
  assert.equal(listing('nav a').eq(2).attr('href'), `${config.base}/#contatti`);
  const routes = await getStaticPaths();
  const destinations = routes.map(({ params }) => `${config.base}/progetti/${params.slug}/`);
  assert.deepEqual(listing('.project-link').toArray().map((element) => listing(element).attr('href')), destinations);
  assert.equal(routes.some(({ params }) => params.slug === 'non-pubblicato'), false);
});

test('il dettaglio espone racconto, ruolo e tecnologie, metadati propri e ritorno all’elenco senza interpretare HTML', async () => {
  const project = readProjects([{ ...projectsFixture[0], title: 'Prova <script>alert(1)</script>', summary: 'Test "descrizione" <b>letterale</b>', body: 'Contesto <script>alert(1)</script>\n\nScelte e risultato' }])[0];
  const html = await render({}, { page: ProjectPage, path: `/progetti/${project.slug}/`, props: { project } });
  assert.equal(html('h1').length, 1);
  assert.equal(html('h1').text(), project.title);
  assert.equal(html('title').text(), `${project.title} | ${home.displayName}`);
  assert.equal(html('meta[name=description]').attr('content'), project.summary);
  assert.equal(html('link[rel=canonical]').attr('href'), `${config.site}${config.base}/progetti/${project.slug}/`);
  assert.equal(html('.project-summary').text(), project.summary);
  assert.equal(html('.project-body').text(), project.body);
  assert.equal(html('.case-study-heading .eyebrow').text(), project.role);
  assert.deepEqual(html('.tags li').toArray().map((element) => html(element).text()), project.technologies);
  assert.equal(html('.case-study > a').attr('href'), `${config.base}/progetti/`);
  assert.equal(html('main script, main b, img, iframe, nav [aria-current]').length, 0);
  for (const link of html('a[href^="#"]').toArray()) {
    const target = html(link).attr('href').slice(1);
    assert.equal(html('[id]').toArray().filter((element) => html(element).attr('id') === target).length, 1);
  }
});

test('l’elenco vuoto non genera dettagli; il progetto essenziale omette i campi assenti e le home precedenti restano utilizzabili', async () => {
  const listing = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(listing('.project-card').length, 0);
  assert.equal(listing('.empty-projects h2').text(), home.presentation.projects.emptyTitle);
  assert.deepEqual(await getStaticPaths(), []);
  const project = readProjects([{ title: 'Solo i dati necessari', slug: 'essenziale', summary: 'Un riepilogo' }])[0];
  const previous = readHome({ title: 'Nome precedente', description: 'Descrizione precedente' });
  const detail = await render({ home: previous }, { page: ProjectPage, path: '/progetti/essenziale/', props: { project } });
  assert.equal(detail('h1').text(), project.title);
  assert.equal(detail('.case-study-body, .tags, .eyebrow, nav').length, 0);
  const legacyListing = await render({ home: previous, projects: [project] }, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(legacyListing('h1').text(), previous.title);
  assert.equal(legacyListing('.project-card').length, 1);
});

test('gli errori del provider interrompono l’elenco e la generazione dei percorsi, senza mostrare dati di ripiego', async () => {
  const error = new Error('CMS non disponibile');
  await assert.rejects(render({ error }, { page: ProjectsPage, path: '/progetti/' }), /CMS non disponibile/);
  const readProjects = provider.getProjects;
  provider.getProjects = async () => { throw error; };
  try { await assert.rejects(getStaticPaths(), /CMS non disponibile/); }
  finally { provider.getProjects = readProjects; }
  const html = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(html('.empty-projects').length, 1);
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
