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
import { portfolioDemo } from '../src/content/fixtures/portfolio-demo.ts';
import { portfolioCopy } from '../src/config/portfolio.ts';

let server;
let container;
let Page;
let ProjectsPage;
let ProjectPage;
let getStaticPaths;
let Image;
let provider;
let fixture;
let ResumePage;
let portfolioState;

before(async () => {
  server = await createServer({
    configFile: false, base: `${config.base}/`, logLevel: 'error',
    plugins: [{ name: 'controlled-portfolio-repository', enforce: 'pre', load(id) {
      if (id.endsWith('/src/content/portfolio-repository.ts')) return `
        import { InMemoryAdapter } from '/src/adapters/in-memory/InMemoryAdapter.ts';
        export const state = { data: {}, error: null };
        export const isPortfolioDemo = false;
        export const isPortfolioDraftPreview = false;
        export async function getPortfolioRepository() {
          if (state.error) throw state.error;
          return new InMemoryAdapter(state.data, {linkHosts: ['example.test', 'github.com'], imageHosts: ['cdn.sanity.io']});
        }`;
    } }, astro({ site: config.site, trailingSlash: config.trailingSlash })],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ default: Page } = await server.ssrLoadModule('/src/pages/index.astro'));
  ({ default: ProjectsPage } = await server.ssrLoadModule('/src/pages/progetti/index.astro'));
  ({ default: ProjectPage, getStaticPaths } = await server.ssrLoadModule('/src/pages/progetti/[slug].astro'));
  ({ default: ResumePage } = await server.ssrLoadModule('/src/pages/cv.astro'));
  ({ state: portfolioState } = await server.ssrLoadModule('/src/content/portfolio-repository.ts'));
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
  portfolioState.data = overrides.portfolio ?? {};
  portfolioState.error = overrides.portfolioError ?? null;
  return load(await container.renderToString(page, {
    request: new Request(`${config.site}${config.base}${path}`), props, params: { slug: path.split('/')[2] }, partial: false,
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

test('l’archivio segue il nuovo repository e genera dettagli senza filtri né ricerca', async () => {
  const projects = portfolioDemo.projects;
  const listing = await render({ portfolio: { projects } }, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(listing('h1').text(), 'Tutti i progetti.');
  assert.equal(listing('title').text(), `${portfolioCopy.projects.title} | ${portfolioCopy.brand}`);
  assert.equal(listing('meta[name=description]').attr('content'), portfolioCopy.projects.introduction);
  assert.equal(listing('link[rel=canonical]').attr('href'), `${config.site}${config.base}/progetti/`);
  assert.deepEqual(listing('.project-card h2').toArray().map(element => listing(element).text()), projects.map(project => project.title));
  assert.equal(listing('form, input, select').length, 0);
  assert.equal(listing('nav [aria-current=page]').attr('href'), `${config.base}/progetti/`);
  assert.equal(listing(`nav a[href="${config.base}/cv/"]`).length, 1);
  assert.equal(listing('.project-visual .project-drawing').length, projects.length);
  const routes = await getStaticPaths();
  assert.deepEqual(listing('.project-link').toArray().map(element => listing(element).attr('href')), routes.map(({params}) => `${config.base}/progetti/${params.slug}/`));
  assert(routes.every(route => Object.keys(route.props).join() === 'project'));
});

test('il dettaglio espone racconto, link reali, immagini e confronto, con escaping e senza altri progetti', async () => {
  const image = { url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png', alt: 'Schermata <script>', caption: 'Una didascalia' };
  const project = { ...portfolioDemo.projects[0], title: 'Prova <script>alert(1)</script>', summary: 'Test "descrizione" <b>letterale</b>', description: ['Contesto <script>alert(1)</script>', 'Scelte e risultato'], links: { liveUrl: 'https://example.test/', repoUrl: 'https://github.com/example/project', demoUrl: 'https://example.test/demo' }, gallery: [image, {...image, caption: 'Dettaglio'}], redesignComparison: {beforeImage: image, afterImage: {url: image.url, alt: image.alt}} };
  const html = await render({ portfolio: { projects: [project, portfolioDemo.projects[1]] } }, { page: ProjectPage, path: `/progetti/${project.slug}/`, props: { project: portfolioDemo.projects[1] } });
  assert.equal(html('h1').length, 1);
  assert.equal(html('h1').text(), project.title);
  assert.equal(html('title').text(), `${project.title} | ${portfolioCopy.brand}`);
  assert.equal(html('meta[name=description]').attr('content'), project.summary);
  assert.equal(html('link[rel=canonical]').attr('href'), `${config.site}${config.base}/progetti/${project.slug}/`);
  assert.equal(html('.project-story section').first().find('p').last().text(), 'Scelte e risultato');
  assert.equal(html('main script, main b, iframe').length, 0);
  assert.equal(html('.project-destinations a').length, 3);
  assert.equal(html('img').length, 4);
  assert.equal(html('img').first().attr('alt'), image.alt);
  assert.equal(html('img').first().attr('loading'), 'lazy');
  assert.equal(html('.project-comparison figure').length, 2);
  assert.equal(html('.project-gallery figure').length, 1);
  assert.deepEqual(html('.project-facts .tags li').toArray().map(element => html(element).text()), project.stack);
  const projectLinks = html('a[href]').toArray().map(element => html(element).attr('href')).filter(href => href.startsWith(`${config.base}/progetti/`));
  assert(projectLinks.every(href => href === `${config.base}/progetti/`));
});

test('l’archivio vuoto non genera percorsi e il dettaglio essenziale omette i campi assenti', async () => {
  const listing = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(listing('.project-card').length, 0);
  assert.equal(listing('.empty-projects h2').text(), portfolioCopy.projects.emptyTitle);
  assert.deepEqual(await getStaticPaths(), []);
  const project = {id: 'essential', title: 'Solo i dati necessari', slug: 'essenziale', summary: 'Un riepilogo', featured: false, stack: [], tags: [], links: {}, gallery: []};
  const detail = await render({portfolio: {projects: [project]}}, { page: ProjectPage, path: '/progetti/essenziale/' });
  assert.equal(detail('h1').text(), project.title);
  assert.equal(detail('.project-facts, .project-gallery, .project-comparison, .project-destinations, img').length, 0);
  assert.equal(detail('.project-drawing').length, 1);
});

test('un progetto mancante o uno slug non valido restituisce 404 e il dettaglio rilegge le modifiche', async () => {
  portfolioState.data = {};
  portfolioState.error = null;
  const missing = await container.renderToResponse(ProjectPage, {params: {slug: 'assente'}});
  assert.equal(missing.status, 404);
  const invalid = await container.renderToResponse(ProjectPage, {params: {slug: '../invalid'}});
  assert.equal(invalid.status, 404);
  const project = portfolioDemo.projects[0];
  const first = await render({portfolio: {projects: [project]}}, {page: ProjectPage, path: `/progetti/${project.slug}/`});
  const changed = await render({portfolio: {projects: [{...project, title: 'Titolo aggiornato'}]}}, {page: ProjectPage, path: `/progetti/${project.slug}/`});
  assert.equal(first('h1').text(), project.title);
  assert.equal(changed('h1').text(), 'Titolo aggiornato');
});

test('gli errori del repository interrompono pagine e percorsi e la richiesta successiva può recuperare', async () => {
  const error = new Error('CMS non disponibile');
  await assert.rejects(render({ portfolioError: error }, { page: ProjectsPage, path: '/progetti/' }), /CMS non disponibile/);
  await assert.rejects(getStaticPaths(), /CMS non disponibile/);
  await assert.rejects(render({ portfolioError: error }, { page: ResumePage, path: '/cv/' }), /CMS non disponibile/);
  await assert.rejects(render({ portfolioError: error }, { page: ProjectPage, path: '/progetti/esempio/' }), /CMS non disponibile/);
  const html = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(html('.empty-projects').length, 1);
});

test('il CV rende le sezioni nell’ordine editoriale, date parziali, competenze e stampa progressiva', async () => {
  const html = await render({portfolio: portfolioDemo}, {page: ResumePage, path: '/cv/'});
  assert.equal(html('h1').text(), 'Il mio percorso.');
  assert.equal(html('.resume-empty').length, 0);
  assert.equal(html('#esperienze .timeline-entry').length, 2);
  assert.equal(html('#esperienze .timeline-entry').first().find('h3').text(), portfolioDemo.resume.work[0].role);
  assert.equal(html('#esperienze .period-label').first().text(), 'mar 2024 — Oggi');
  assert.equal(html('#volontariato .period-label').text(), 'Dal 2021 · attività periodica');
  assert.equal(html('#formazione .timeline-entry').length, 1);
  assert.equal(html('#certificazioni .license-list li').length, 2);
  assert.equal(html('.skill-group').length, 4);
  assert.equal(html('.languages-sheet dd').length, 2);
  assert.equal(html('[data-print-resume][hidden]').length, 1);
  assert.equal(html('a[href^="mailto:"]').attr('href'), 'mailto:demo%40example.com');
  assert.equal(html('a[href^="tel:"]').length, 0);
  assert.equal(html('script').text().includes('+39 000'), false);
  for (const link of html('.resume-index a').toArray()) {
    assert.equal(html(html(link).attr('href')).length, 1);
  }
});

test('il CV omette recapiti privati, sezioni vuote e valori mancanti senza inventare contenuti', async () => {
  const empty = await render({}, {page: ResumePage, path: '/cv/'});
  assert.equal(empty('.resume-empty').length, 1);
  assert.equal(empty('.resume-grid, [data-print-resume]').length, 0);
  const profile = {...portfolioDemo.profile, contacts: {}, socials: []};
  const onlyProfile = await render({portfolio: {profile}}, {page: ResumePage, path: '/cv/'});
  assert.equal(onlyProfile('.profile-name').length, 1);
  assert.equal(onlyProfile('.profile-contacts, .resume-index, .resume-section').length, 0);
  const privateProfile = {...profile, contacts: {email: {value:'private@example.test', isPublic:false}, phone: {value:'+00 9876',isPublic:false}}};
  const hidden = await render({portfolio: {profile: privateProfile, resume:{}}}, {page: ResumePage, path: '/cv/'});
  assert.equal(hidden('a[href^="mailto:"], a[href^="tel:"]').length, 0);
  assert.equal(hidden.html().includes('private@example.test'), false);
  assert.equal(hidden.html().includes('+00 9876'), false);
  const visible = await render({portfolio: {profile: {...privateProfile, contacts: {phone:{value:'+00 (123) 456',isPublic:true}}, socials:[{platform:'GitHub',url:'https://github.com/example'}]}}}, {page: ResumePage, path: '/cv/'});
  assert.equal(visible('a[href^="tel:"]').attr('href'), 'tel:+00123456');
  assert.equal(visible('.profile-contacts a').length, 2);
  const onlyResume = await render({portfolio: {resume: {work:[{role:'Ruolo',organization:'Ente',isCurrent:false,highlights:[]}]}}}, {page: ResumePage, path:'/cv/'});
  assert.equal(onlyResume('.profile-note, .resume-about, #formazione, #volontariato, #certificazioni').length, 0);
  assert.equal(onlyResume('.period-label').text(), 'Periodo non indicato');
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
