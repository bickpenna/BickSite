import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { createServer } from 'vite';
import astro from '@astrojs/vite-plugin-astro';
import { experimental_AstroContainer } from 'astro/container';
import { load } from 'cheerio';
import config from '../astro.config.mjs';
import { portfolioDemo } from '../src/content/fixtures/portfolio-demo.ts';
import { HOME_PROJECT_LIMIT, portfolioCopy } from '../src/config/portfolio.ts';
import { publication } from '../src/config/publication.ts';
import { siteSettings } from './site-settings-fixture.mjs';

const base = config.base.replace(/\/$/, '');

let server;
let container;
let Page;
let ProjectsPage;
let ProjectPage;
let getStaticPaths;
let ResumePage;
let portfolioState;
let PrivacyPage;
let LicensesPage;
let NotFoundPage;
let sitemap;
let robots;
let mitLicense;
let InlineLinks;

before(async () => {
  server = await createServer({
    configFile: false,
    base: `${base}/`,
    logLevel: 'error',
    plugins: [
      {
        name: 'controlled-portfolio-repository',
        enforce: 'pre',
        load(id) {
          if (id.endsWith('/src/content/portfolio-repository.ts'))
            return `
        import { InMemoryAdapter } from '/src/adapters/in-memory/InMemoryAdapter.ts';
        export const state = { data: {}, error: null };
        export const isPortfolioDemo = false;
        export const isPortfolioDraftPreview = false;
        export async function getPortfolioRepository() {
          if (state.error) throw state.error;
          return new InMemoryAdapter(state.data, {linkHosts: ['example.test', 'github.com'], imageHosts: ['cdn.sanity.io']});
        }`;
        },
      },
      astro({ site: config.site, trailingSlash: config.trailingSlash }),
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ default: Page } = await server.ssrLoadModule('/src/pages/index.astro'));
  ({ default: ProjectsPage } = await server.ssrLoadModule('/src/pages/progetti/index.astro'));
  ({ default: ProjectPage, getStaticPaths } = await server.ssrLoadModule(
    '/src/pages/progetti/[slug].astro',
  ));
  ({ default: ResumePage } = await server.ssrLoadModule('/src/pages/cv.astro'));
  ({ default: InlineLinks } = await server.ssrLoadModule('/src/components/InlineLinks.astro'));
  ({ default: PrivacyPage } = await server.ssrLoadModule('/src/pages/privacy.astro'));
  ({ default: LicensesPage } = await server.ssrLoadModule('/src/pages/licenze.astro'));
  ({ default: NotFoundPage } = await server.ssrLoadModule('/src/pages/404.astro'));
  ({ GET: sitemap } = await server.ssrLoadModule('/src/pages/sitemap.xml.ts'));
  ({ GET: robots } = await server.ssrLoadModule('/src/pages/robots.txt.ts'));
  ({ GET: mitLicense } = await server.ssrLoadModule('/src/pages/licenses/bicksite-MIT.txt.ts'));
  ({ state: portfolioState } = await server.ssrLoadModule('/src/content/portfolio-repository.ts'));
  container = await experimental_AstroContainer.create({ astroConfig: config });
});

after(async () => {
  await server?.close();
});

async function render(overrides = {}, { page = Page, path = '/', props = {} } = {}) {
  portfolioState.data = overrides.portfolio ?? {};
  portfolioState.error = overrides.portfolioError ?? null;
  return load(
    await container.renderToString(page, {
      request: new Request(`${config.site}${base}${path}`),
      props,
      params: { slug: path.split('/')[2] },
      partial: false,
    }),
  );
}

test('la home mostra una breve presentazione, link al CV e solo i progetti in evidenza nell’ordine editoriale', async () => {
  const projects = [
    portfolioDemo.projects[1],
    portfolioDemo.projects[2],
    portfolioDemo.projects[0],
  ];
  const profile = {
    ...portfolioDemo.profile,
    firstName: 'Nome <script>',
    shortBio: 'Bio <b>letterale</b>',
  };
  const html = await render({ portfolio: { profile, projects } });
  assert.equal(html('h1').length, 1);
  assert.equal(
    html('title').text(),
    `${profile.firstName} ${profile.lastName} | ${portfolioCopy.brand}`,
  );
  assert.equal(html('meta[name=description]').attr('content'), profile.shortBio);
  assert.equal(html('[data-home-description]').text(), profile.shortBio);
  assert.equal(html('nav [aria-current=page]').attr('href'), `${base}/`);
  assert.equal(html('.home-actions .button').attr('href'), `${base}/cv/`);
  assert.equal(html('.home-actions .button').attr('data-link-kind'), 'page');
  assert.equal(html('.home-actions .text-link').attr('href'), `${base}/progetti/`);
  assert.deepEqual(
    html('.project-card h3')
      .toArray()
      .map((element) => html(element).text()),
    [projects[0].title, projects[2].title],
  );
  assert.equal(
    html('.home-portrait, main script, main b, a[href^="mailto:"], a[href^="tel:"]').length,
    0,
  );
  assert.equal(html('.home-featured-heading > a').attr('href'), `${base}/progetti/`);
  assert.equal(html('.home-summary').text().includes(profile.fullBio[0]), false);
  const listing = await render(
    { portfolio: { projects } },
    { page: ProjectsPage, path: '/progetti/' },
  );
  assert.equal(listing('.project-card h2').first().text(), html('.project-card h3').first().text());
  assert.equal(
    listing('.project-link').first().attr('href'),
    html('.project-link').first().attr('href'),
  );
  for (const link of html('a[href^="#"]').toArray())
    assert.equal(html(html(link).attr('href')).length, 1);
});

test('la home mostra al massimo tre selezioni in ordine editoriale e l’archivio conserva tutti i progetti', async () => {
  for (const featuredCount of [0, 1, HOME_PROJECT_LIMIT, HOME_PROJECT_LIMIT + 2]) {
    const featured = Array.from({ length: featuredCount }, (_, index) => ({
      ...portfolioDemo.projects[0],
      id: `selection-${index}`,
      slug: `selection-${index}`,
      title: `Selezione ${index}`,
      featured: true,
    }));
    const excluded = { ...portfolioDemo.projects[1], featured: false };
    const projects = [excluded, ...featured];
    const home = await render({ portfolio: { projects } });
    assert.deepEqual(
      home('.project-card h3')
        .toArray()
        .map((element) => home(element).text()),
      featured.slice(0, HOME_PROJECT_LIMIT).map((project) => project.title),
    );
    const archive = await render(
      { portfolio: { projects } },
      { page: ProjectsPage, path: '/progetti/' },
    );
    assert.deepEqual(
      archive('.project-card h2')
        .toArray()
        .map((element) => archive(element).text()),
      projects.map((project) => project.title),
    );
  }
});

test('la home rende l’immagine scelta con alt e didascalia, caricamento prioritario e testo letterale', async () => {
  const image = {
    url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png',
    alt: 'Una foto <script>',
    caption: 'Didascalia <b>letterale</b>',
  };
  const html = await render({ portfolio: { profile: { ...portfolioDemo.profile, image } } });
  assert.equal(html('.home-portrait img').length, 1);
  assert.equal(
    html('.home-portrait a, .home-portrait [data-image-zoom], .home-portrait .image-open-label')
      .length,
    0,
  );
  assert.equal(html('img').attr('src'), image.url);
  assert.equal(html('img').attr('alt'), image.alt);
  assert.equal(html('img').attr('loading'), 'eager');
  assert.equal(html('img').attr('fetchpriority'), 'high');
  assert.equal(html('img').attr('sizes'), '(max-width: 48rem) 90vw, 40vw');
  assert.equal(html('figcaption').text(), image.caption);
  assert.equal(html('main b, main script').length, 0);
  const noCaption = await render({
    portfolio: { profile: { ...portfolioDemo.profile, image: { url: image.url, alt: image.alt } } },
  });
  assert.equal(noCaption('figcaption').length, 0);
});

test('la home senza profilo o senza selezioni resta navigabile e non mostra altri progetti come ripiego', async () => {
  for (const portfolio of [
    {},
    {
      profile: portfolioDemo.profile,
      projects: portfolioDemo.projects.map((project) => ({ ...project, featured: false })),
    },
  ]) {
    const html = await render({ portfolio });
    assert.equal(html('.project-card, .home-portrait').length, 0);
    assert.equal(html('.empty-projects h3').text(), portfolioCopy.home.emptyTitle);
    assert.equal(html('.home-actions .button').attr('href'), `${base}/cv/`);
  }
  const empty = await render();
  assert.equal(empty('h1').text(), portfolioCopy.home.title);
  assert.equal(empty('meta[name=description]').attr('content'), portfolioCopy.home.introduction);
});

test('l’archivio segue il nuovo repository e genera dettagli senza filtri né ricerca', async () => {
  const projects = portfolioDemo.projects;
  const listing = await render(
    { portfolio: { projects } },
    { page: ProjectsPage, path: '/progetti/' },
  );
  assert.equal(listing('h1').text(), 'Tutti i progetti.');
  assert.equal(listing('title').text(), `${portfolioCopy.projects.title} | ${portfolioCopy.brand}`);
  assert.equal(
    listing('meta[name=description]').attr('content'),
    portfolioCopy.projects.introduction,
  );
  assert.equal(listing('link[rel=canonical]').attr('href'), `${config.site}${base}/progetti/`);
  assert.deepEqual(
    listing('.project-card h2')
      .toArray()
      .map((element) => listing(element).text()),
    projects.map((project) => project.title),
  );
  assert.equal(listing('form, input, select').length, 0);
  assert.equal(listing('nav [aria-current=page]').attr('href'), `${base}/progetti/`);
  assert.equal(listing(`nav a[href="${base}/cv/"]`).length, 1);
  assert.equal(listing('.project-visual .project-drawing').length, projects.length);
  const routes = await getStaticPaths();
  assert.deepEqual(
    listing('.project-link')
      .toArray()
      .map((element) => listing(element).attr('href')),
    routes.map(({ params }) => `${base}/progetti/${params.slug}/`),
  );
  assert(routes.every((route) => Object.keys(route.props).join() === 'project'));
});

test('il dettaglio espone racconto, link reali, immagini e confronto, con escaping e senza altri progetti', async () => {
  const image = {
    url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png',
    alt: 'Schermata <script>',
    caption: 'Una didascalia',
  };
  const project = {
    ...portfolioDemo.projects[0],
    title: 'Prova <script>alert(1)</script>',
    summary: 'Test "descrizione" <b>letterale</b>',
    description: ['Contesto <script>alert(1)</script>', 'Scelte e risultato'],
    links: {
      liveUrl: 'https://example.test/',
      repoUrl: 'https://github.com/example/project',
      demoUrl: 'https://example.test/demo',
    },
    gallery: [image, { ...image, caption: 'Dettaglio' }],
    redesignComparison: { beforeImage: image, afterImage: { url: image.url, alt: image.alt } },
  };
  const html = await render(
    { portfolio: { projects: [project, portfolioDemo.projects[1]] } },
    {
      page: ProjectPage,
      path: `/progetti/${project.slug}/`,
      props: { project: portfolioDemo.projects[1] },
    },
  );
  assert.equal(html('h1').length, 1);
  assert.equal(html('h1').text(), project.title);
  assert.equal(html('title').text(), `${project.title} | ${portfolioCopy.brand}`);
  assert.equal(html('meta[name=description]').attr('content'), project.summary);
  assert.equal(
    html('link[rel=canonical]').attr('href'),
    `${config.site}${base}/progetti/${project.slug}/`,
  );
  assert.equal(
    html('.project-story section').first().find('p').last().text(),
    'Scelte e risultato',
  );
  assert.equal(html('main script, main b, iframe').length, 0);
  assert.equal(html('.project-destinations a').length, 3);
  assert.equal(html('img').length, 4);
  assert.equal(html('img').first().attr('alt'), image.alt);
  assert.equal(html('img').first().attr('loading'), 'eager');
  assert.equal(html('img').first().attr('fetchpriority'), 'high');
  assert.equal(html('.project-comparison figure').length, 2);
  assert.equal(html('.project-gallery figure').length, 1);
  assert.deepEqual(
    html('.project-tools .tags li')
      .toArray()
      .map((element) => html(element).text()),
    project.stack,
  );
  assert.equal(html('.project-tools[open], .project-story-details[open]').length, 0);
  assert.equal(html('.project-longform p').length, project.description.length);
  assert.equal(html('[data-image-viewer]').length, 1);
  assert.equal(html('[data-image-viewer-close]').text().includes(portfolioCopy.images.close), true);
  assert.equal(html('.project-facts dt').first().text(), portfolioCopy.projects.role);
  assert.equal(html('.project-cover .project-drawing').length, 0);
  assert.equal(html('main [data-image-zoom][aria-haspopup="dialog"]').length, 4);
  assert.equal(html('.portfolio-image-link').first().attr('href'), image.url);
  assert.equal(
    html('.portfolio-image-link').first().attr('aria-label'),
    `${portfolioCopy.images.open}: ${image.alt}`,
  );
  assert.equal(html('.project-gallery img').first().attr('loading'), 'lazy');
  for (const anchor of html('.project-index a').toArray())
    assert.equal(html(html(anchor).attr('href')).length, 1);
  const projectLinks = html('a[href]')
    .toArray()
    .map((element) => html(element).attr('href'))
    .filter((href) => href.startsWith(`${base}/progetti/`));
  assert(projectLinks.every((href) => href === `${base}/progetti/`));
});

test('l’archivio vuoto non genera percorsi e il dettaglio essenziale omette i campi assenti', async () => {
  const listing = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(listing('.project-card').length, 0);
  assert.equal(listing('.empty-projects h2').text(), portfolioCopy.projects.emptyTitle);
  assert.deepEqual(await getStaticPaths(), []);
  const project = {
    id: 'essential',
    title: 'Solo i dati necessari',
    slug: 'essenziale',
    summary: 'Un riepilogo',
    featured: false,
    stack: [],
    tags: [],
    links: {},
    gallery: [],
  };
  const detail = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: '/progetti/essenziale/' },
  );
  assert.equal(detail('h1').text(), project.title);
  assert.equal(
    detail('.project-facts, .project-gallery, .project-comparison, .project-destinations, img')
      .length,
    0,
  );
  assert.equal(detail('.project-drawing').length, 1);
  assert.equal(detail('.project-tools, .project-index').length, 0);
});

test('il dettaglio con una sola immagine o un confronto parziale non duplica la copertina', async () => {
  const image = {
    url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png',
    alt: 'Una schermata',
  };
  const project = {
    ...portfolioDemo.projects[0],
    description: [],
    gallery: [image],
    redesignComparison: { beforeImage: image },
    stack: [],
    role: undefined,
    year: undefined,
  };
  const detail = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(detail('.project-cover img').length, 1);
  assert.equal(detail('.project-comparison img').length, 1);
  assert.equal(detail('.project-comparison figcaption').text(), portfolioCopy.projects.before);
  assert.equal(
    detail('.project-gallery, .project-overview, .project-tools, .project-facts, .project-index')
      .length,
    0,
  );
  assert.equal(detail('.portfolio-image-link').length, 2);
});

test('il racconto illustrato inserisce le immagini nel testo conservando ordine e contenuti', async () => {
  const image = {
    url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png',
    alt: 'Il modulo',
    caption: 'La richiesta si adatta al percorso',
  };
  const project = {
    ...portfolioDemo.projects[0],
    description: ['Testo alternativo'],
    gallery: [image, image],
    story: [
      {
        title: 'Contesto <script>',
        paragraphs: ['Obiettivo <b>letterale</b>', 'Una scelta motivata'],
        images: [],
      },
      {
        title: 'Il modulo',
        paragraphs: [
          'Campi diversi per ogni richiesta',
          'La schermata illustra la scelta',
          'Il racconto prosegue dopo la foto',
        ],
        images: [image],
      },
    ],
    redesignComparison: { beforeImage: image, afterImage: image },
  };
  const html = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(html('.case-chapter').length, 2);
  assert.equal(html('.case-chapter').first().find('h2').text(), 'Contesto <script>');
  assert.equal(html('.case-chapter').first().find('img').length, 0);
  assert.equal(html('.case-chapter').last().find('img').attr('alt'), image.alt);
  assert.equal(html('.case-chapter').last().find('figcaption').text(), image.caption);
  assert.deepEqual(
    html('.case-chapter-text p')
      .map((_, p) => html(p).text())
      .get(),
    [
      'Obiettivo <b>letterale</b>',
      'Una scelta motivata',
      'Campi diversi per ogni richiesta',
      'La schermata illustra la scelta',
      'Il racconto prosegue dopo la foto',
    ],
  );
  const flow = html('.case-chapter').last().find('.case-chapter-text').children();
  assert.equal(flow.eq(0).text(), 'Campi diversi per ogni richiesta');
  assert.equal(flow.eq(1).find('img').attr('alt'), image.alt);
  assert.equal(flow.eq(2).text(), 'La schermata illustra la scelta');
  assert.equal(flow.eq(3).text(), 'Il racconto prosegue dopo la foto');
  assert.equal(html('.project-gallery, .project-story-details, main script, main b').length, 0);
  assert.equal(html('.project-comparison figure').length, 2);
  assert.equal(html('.project-index a[href="#project-story"]').length, 0);
  assert.equal(html('.project-chapters[open]').length, 0);
  assert.equal(html('.project-chapters-label').text(), portfolioCopy.projects.pageIndex);
  assert.equal(html('.project-index > a').length, 0);
  assert.equal(html('.project-chapters > ul').length, 1);
  assert.equal(html('.project-chapters a').length, html('.project-index a').length);
  assert.deepEqual(
    html('.project-index-links a .link-label')
      .map((_, a) => html(a).text())
      .get(),
    [project.story[0].title, portfolioCopy.projects.comparison, project.story[1].title],
  );
  assert.deepEqual(
    html('.project-index-links a')
      .map((_, a) => html(a).attr('href'))
      .get(),
    ['#case-chapter-0', '#project-comparison', '#case-chapter-1'],
  );
  for (const anchor of html('.project-index-links a').toArray()) {
    assert.equal(html(anchor).attr('data-link-kind'), 'section');
    assert.equal(html(html(anchor).attr('href')).length, 1);
  }
});

test('un progetto mancante o uno slug non valido restituisce 404 e il dettaglio rilegge le modifiche', async () => {
  portfolioState.data = {};
  portfolioState.error = null;
  const missing = await container.renderToResponse(ProjectPage, { params: { slug: 'assente' } });
  assert.equal(missing.status, 404);
  const invalid = await container.renderToResponse(ProjectPage, { params: { slug: '../invalid' } });
  assert.equal(invalid.status, 404);
  const project = portfolioDemo.projects[0];
  const first = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  const changed = await render(
    { portfolio: { projects: [{ ...project, title: 'Titolo aggiornato' }] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(first('h1').text(), project.title);
  assert.equal(changed('h1').text(), 'Titolo aggiornato');
});

test('gli errori del repository interrompono pagine e percorsi e la richiesta successiva può recuperare', async () => {
  const error = new Error('CMS non disponibile');
  await assert.rejects(render({ portfolioError: error }), /CMS non disponibile/);
  await assert.rejects(
    render({ portfolioError: error }, { page: ProjectsPage, path: '/progetti/' }),
    /CMS non disponibile/,
  );
  await assert.rejects(getStaticPaths(), /CMS non disponibile/);
  await assert.rejects(
    render({ portfolioError: error }, { page: ResumePage, path: '/cv/' }),
    /CMS non disponibile/,
  );
  await assert.rejects(
    render({ portfolioError: error }, { page: ProjectPage, path: '/progetti/esempio/' }),
    /CMS non disponibile/,
  );
  const html = await render({}, { page: ProjectsPage, path: '/progetti/' });
  assert.equal(html('.empty-projects').length, 1);
});

test('il CV rende le sezioni nell’ordine editoriale, date parziali, competenze e stampa progressiva', async () => {
  const html = await render({ portfolio: portfolioDemo }, { page: ResumePage, path: '/cv/' });
  assert.equal(html('h1').text(), 'Il mio percorso.');
  assert.equal(html('.resume-empty').length, 0);
  assert.equal(html('#esperienze .timeline-entry').length, 2);
  assert.equal(
    html('#esperienze .timeline-entry').first().find('h3').text(),
    portfolioDemo.resume.work[0].role,
  );
  assert.equal(html('#esperienze .period-label').first().text(), 'mar 2024 — Oggi');
  assert.equal(html('#volontariato .period-label').text(), 'Dal 2021 · attività periodica');
  assert.equal(html('#formazione .timeline-entry').length, 1);
  assert.equal(html('#certificazioni .license-list li').length, 2);
  assert.equal(html('.resume-screen .skill-group').length, 4);
  assert.equal(html('.resume-screen .languages-sheet dd').length, 2);
  assert.equal(html('[data-print-resume][hidden]').length, 1);
  assert.equal(html('a[href^="mailto:"]').attr('href'), 'mailto:demo%40example.com');
  assert.equal(html('a[href^="tel:"]').length, 0);
  assert.equal(html('script').text().includes('+39 000'), false);
  for (const link of html('.resume-index a').toArray()) {
    assert.equal(html(html(link).attr('href')).length, 1);
  }
});

test('il CV omette recapiti privati, sezioni vuote e valori mancanti senza inventare contenuti', async () => {
  const empty = await render({}, { page: ResumePage, path: '/cv/' });
  assert.equal(empty('.resume-empty').length, 1);
  assert.equal(empty('.resume-grid, [data-print-resume], .resume-document').length, 0);
  const profile = { ...portfolioDemo.profile, contacts: {}, socials: [] };
  const onlyProfile = await render({ portfolio: { profile } }, { page: ResumePage, path: '/cv/' });
  assert.equal(onlyProfile('.profile-name').length, 1);
  assert.equal(onlyProfile('.profile-contacts, .resume-index, .resume-section').length, 0);
  const privateProfile = {
    ...profile,
    contacts: {
      email: { value: 'private@example.test', isPublic: false },
      phone: { value: '+00 9876', isPublic: false },
    },
  };
  const hidden = await render(
    { portfolio: { profile: privateProfile, resume: {} } },
    { page: ResumePage, path: '/cv/' },
  );
  assert.equal(hidden('a[href^="mailto:"], a[href^="tel:"]').length, 0);
  assert.equal(hidden.html().includes('private@example.test'), false);
  assert.equal(hidden.html().includes('+00 9876'), false);
  const visible = await render(
    {
      portfolio: {
        profile: {
          ...privateProfile,
          contacts: { phone: { value: '+00 (123) 456', isPublic: true } },
          socials: [{ platform: 'GitHub', url: 'https://github.com/example' }],
        },
      },
    },
    { page: ResumePage, path: '/cv/' },
  );
  assert.equal(visible('a[href^="tel:"]').attr('href'), 'tel:+00123456');
  assert.equal(visible('.profile-contacts a').length, 2);
  const onlyResume = await render(
    {
      portfolio: {
        resume: {
          work: [{ role: 'Ruolo', organization: 'Ente', isCurrent: false, highlights: [] }],
        },
      },
    },
    { page: ResumePage, path: '/cv/' },
  );
  assert.equal(
    onlyResume('.profile-note, .resume-about, #formazione, #volontariato, #certificazioni').length,
    0,
  );
  assert.equal(onlyResume('.resume-screen .period-label').text(), 'Periodo non indicato');
  assert.equal(onlyResume('.resume-document .period-label').text(), 'Periodo non indicato');
});

test('il documento CV presenta identità, profilo breve e sezioni complete senza duplicare la pagina del sito', async () => {
  const html = await render({ portfolio: portfolioDemo }, { page: ResumePage, path: '/cv/' });
  const document = html('.resume-document');
  assert.equal(document.length, 1);
  assert.equal(document.find('.resume-document-name').text(), 'Andrea Esempio');
  assert.equal(document.attr('data-document-title'), 'Andrea Esempio - Curriculum vitae');
  assert.equal(document.find('.resume-document-profile p').text(), portfolioDemo.profile.shortBio);
  for (const paragraph of portfolioDemo.profile.fullBio)
    assert.equal(document.text().includes(paragraph), false);
  assert.equal(
    document.find('.resume-intro, .resume-index, .profile-note, .brand-asterisk, button, script')
      .length,
    0,
  );
  assert.deepEqual(
    document
      .find('.resume-section')
      .map((_, section) => html(section).attr('id'))
      .get(),
    [
      'document-esperienze',
      'document-volontariato',
      'document-formazione',
      'document-certificazioni',
    ],
  );
  assert.deepEqual(
    document
      .find('#document-esperienze h3')
      .map((_, item) => html(item).text())
      .get(),
    portfolioDemo.resume.work.map((item) => item.role),
  );
  assert.deepEqual(
    document
      .find('.resume-highlights li')
      .map((_, item) => html(item).text())
      .get(),
    [...portfolioDemo.resume.work, ...portfolioDemo.resume.volunteer].flatMap(
      (item) => item.highlights,
    ),
  );
  assert.equal(
    document.find('#document-formazione .timeline-entry').length,
    portfolioDemo.resume.education.length,
  );
  assert.equal(
    document.find('#document-certificazioni li').length,
    portfolioDemo.resume.licenses.length,
  );
  assert.equal(document.find('.skill-group').length, portfolioDemo.resume.skillGroups.length);
  assert.equal(document.find('.languages-sheet dd').length, portfolioDemo.resume.languages.length);
  assert.equal(document.find('a[href="https://bickpenna.com/"]').text(), 'bickpenna.com');
  assert.equal(document.find('a[href^="mailto:"]').text(), 'demo@example.com');
  const ids = html('[id]')
    .map((_, element) => html(element).attr('id'))
    .get();
  assert.equal(ids.length, new Set(ids).size);
  for (const section of document.find('[aria-labelledby]').toArray()) {
    assert.equal(document.find(`[id="${html(section).attr('aria-labelledby')}"]`).length, 1);
  }
});

test('il documento CV mantiene escaping, recapiti pubblici e contenuti anche lunghi senza inventare sezioni', async () => {
  const profile = {
    ...portfolioDemo.profile,
    firstName: 'Nome <script>',
    shortBio: 'Profilo <b>letterale</b>',
    contacts: {
      email: { value: 'private@example.test', isPublic: false },
      phone: { value: '+00 (123) 456', isPublic: true },
    },
    socials: [{ platform: 'GitHub', url: 'https://github.com/example' }],
  };
  const html = await render({ portfolio: { profile } }, { page: ResumePage, path: '/cv/' });
  const document = html('.resume-document');
  assert.equal(document.find('.resume-document-name').text(), 'Nome <script> Esempio');
  assert.equal(
    document.find('script, b, .resume-section, .skills-sheet, .languages-sheet').length,
    0,
  );
  assert.equal(document.text().includes('private@example.test'), false);
  assert.equal(document.find('a[href^="tel:"]').attr('href'), 'tel:+00123456');
  assert.equal(
    document.find('a[href="https://github.com/example"]').text(),
    'GitHub: github.com/example',
  );
  const longText = 'Descrizione dettagliata di una esperienza. '.repeat(200);
  const resume = {
    work: [
      {
        role: 'Ruolo',
        organization: 'Ente',
        isCurrent: false,
        summary: longText,
        highlights: ['Attività descritta.'],
      },
    ],
  };
  const long = await render({ portfolio: { resume } }, { page: ResumePage, path: '/cv/' });
  assert.equal(long('.resume-document .experience-summary').text(), longText.trim());
  assert.equal(long('.resume-document .resume-document-name').text(), 'Curriculum vitae');
  assert.equal(
    long('.resume-document .resume-document-profile, .resume-document #document-formazione').length,
    0,
  );
});

test('privacy e crediti leggono email, data e testi dal CMS senza social nel footer', async () => {
  const licenses = await render(
    { portfolio: { siteSettings } },
    { page: LicensesPage, path: '/licenze/' },
  );
  assert.equal(licenses('main h1').text(), siteSettings.licenses.title);
  assert.equal(licenses('main a[href^="/fonts/"][href$="LICENSE.txt"]').length, 3);
  assert.equal(licenses('main a[href="/licenses/bicksite-MIT.txt"]').length, 1);
  const license = mitLicense();
  assert.match(license.headers.get('Content-Type'), /text\/plain/);
  assert.equal(
    await license.text(),
    await (
      await import('node:fs/promises')
    ).readFile(new URL('../LICENSE', import.meta.url), 'utf8'),
  );
  assert.equal(licenses('footer a[href="/privacy/"]').text(), 'Privacy e cookie');
  assert.equal(licenses('footer a[href="/licenze/"]').text(), 'Licenze e crediti');
  const privacy = await render(
    { portfolio: { siteSettings } },
    { page: PrivacyPage, path: '/privacy/' },
  );
  assert.equal(privacy('main h1').text(), siteSettings.privacy.title);
  assert.equal(privacy('.information-draft, meta[name=robots]').length, 0);
  assert.equal(privacy('.privacy-contact a').text(), siteSettings.privacyEmail);
  assert.equal(
    privacy('.privacy-contact a').attr('href'),
    `mailto:${encodeURIComponent(siteSettings.privacyEmail)}`,
  );
  assert.equal(
    privacy('.information-updated').text(),
    `Ultimo aggiornamento: ${siteSettings.legalUpdated}`,
  );
  assert.equal(privacy('footer a[rel=me]').length, 0);
  const modified = await render(
    {
      portfolio: {
        siteSettings: {
          ...siteSettings,
          privacyEmail: 'changed@example.test',
          privacy: { ...siteSettings.privacy, title: 'Titolo aggiornato' },
        },
      },
    },
    { page: PrivacyPage, path: '/privacy/' },
  );
  assert.equal(modified('main h1').text(), 'Titolo aggiornato');
  assert.equal(modified('.privacy-contact a').text(), 'changed@example.test');
});

test('la pagina 404 usa link assoluti dalla radice anche per un percorso annidato sconosciuto', async () => {
  const page = await render({}, { page: NotFoundPage, path: '/progetti/assente/' });
  assert.equal(page('main h1').text(), publication.notFound.title);
  assert.equal(page('meta[name=robots]').attr('content'), 'noindex, nofollow');
  assert.equal(page('link[rel=canonical], meta[property="og:url"]').length, 0);
  assert.equal(page('main .button').attr('href'), '/');
  assert.equal(page('main .text-link').attr('href'), '/progetti/');
  assert.equal(page('link[rel=icon]').attr('href'), '/favicon.svg');
});

test('informative assenti o incomplete restano in bozza ed escluse dalla sitemap', async () => {
  for (const settings of [
    null,
    { ...siteSettings, privacyEmail: '' },
    { ...siteSettings, privacy: undefined },
    { ...siteSettings, privacy: { ...siteSettings.privacy, sections: [] } },
  ]) {
    const page = await render(
      { portfolio: { siteSettings: settings } },
      { page: PrivacyPage, path: '/privacy/' },
    );
    assert.equal(page('.information-draft').length, 1);
    assert.equal(page('meta[name=robots]').attr('content'), 'noindex, nofollow');
    const response = await sitemap({ site: new URL(config.site) });
    assert(!(await response.text()).includes('<loc>https://bickpenna.com/privacy/</loc>'));
  }
  const licenses = await render({}, { page: LicensesPage, path: '/licenze/' });
  assert.equal(licenses('.information-draft').length, 1);
  assert.equal(licenses('meta[name=robots]').attr('content'), 'noindex, nofollow');
});

test('i metadati social condividono titolo, descrizione e URL canonico senza parametri di tracciamento', async () => {
  const page = await render({}, { path: '/?utm_source=example' });
  assert.equal(page('link[rel=canonical]').attr('href'), 'https://bickpenna.com/');
  assert.equal(page('meta[property="og:url"]').attr('content'), 'https://bickpenna.com/');
  assert.equal(page('meta[property="og:title"]').attr('content'), page('title').text());
  assert.equal(
    page('meta[name="twitter:description"]').attr('content'),
    page('meta[name=description]').attr('content'),
  );
  assert.equal(
    page('meta[property="og:image"]').attr('content'),
    'https://bickpenna.com/social-preview.png',
  );
  assert.equal(page('meta[name="twitter:card"]').attr('content'), 'summary_large_image');
});

test('robots dichiara la sitemap e la sitemap include solo le route indicizzabili e i progetti correnti', async () => {
  const site = new URL(config.site);
  const response = robots({ site });
  assert.match(response.headers.get('Content-Type'), /text\/plain/);
  assert.equal(
    await response.text(),
    'User-agent: *\nAllow: /\n\nSitemap: https://bickpenna.com/sitemap.xml\n',
  );
  for (const projects of [[], portfolioDemo.projects]) {
    portfolioState.data = { projects, siteSettings };
    const response = await sitemap({ site });
    assert.match(response.headers.get('Content-Type'), /application\/xml/);
    const xml = load(await response.text(), { xml: true });
    const paths = publication.staticPaths.filter(
      (path) => path !== 'privacy/' || siteSettings.privacyEmail,
    );
    assert.deepEqual(
      xml('loc')
        .toArray()
        .map((element) => xml(element).text()),
      [...paths, ...projects.map((project) => `progetti/${project.slug}/`)].map(
        (path) => new URL(path, site).href,
      ),
    );
    assert.equal(xml('lastmod').length, 0);
  }
  portfolioState.data = { projects: [{ ...portfolioDemo.projects[0], slug: '../invalid' }] };
  await assert.rejects(() => sitemap({ site }), /slug/);
  portfolioState.error = new Error('CMS non disponibile');
  await assert.rejects(() => sitemap({ site }), /CMS non disponibile/);
  portfolioState.error = null;
});

test('social CMS in homepage e CV, titolo contatti modificabile e nessun social nel footer', async () => {
  const socials = [
    { platform: 'GitHub', handle: 'profilo', url: 'https://github.com/profilo', featured: true },
    { platform: 'Altro', url: 'https://example.test/', featured: false },
  ];
  const profile = { ...portfolioDemo.profile, socials, contactsTitle: 'Restiamo in contatto' };
  const home = await render({ portfolio: { profile } });
  assert.equal(home('.home-contacts h2').text(), 'Restiamo in contatto');
  assert.equal(home('.home-contacts a').length, 1);
  assert.equal(home('.home-contacts a').attr('href'), socials[0].url);
  assert.equal(home('.home-contacts a').text(), 'GitHub');
  assert.equal(home('.home-contacts a').hasClass('button'), true);
  assert.equal(home('footer a[rel=me]').length, 0);
  const cv = await render({ portfolio: { profile } }, { page: ResumePage, path: '/cv/' });
  assert.equal(cv('.profile-contacts h2').text(), 'Restiamo in contatto');
  assert.equal(cv('.social-links a[rel=me]').length, 2);
  assert.deepEqual(
    cv('.social-links a')
      .toArray()
      .map((element) => cv(element).text()),
    ['GitHub', 'Altro'],
  );
  for (const page of [home, cv]) {
    assert.equal(page('.social-handle').length, 0);
    assert.equal(page('.social-links').text().includes('↗'), false);
    assert.equal(page('.social-links').text().includes(socials[0].handle), false);
  }
});

test('le schede mantengono ordine manuale, categoria e colore CMS e un solo link senza zoom annidato', async () => {
  const image = {
    url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png',
    alt: 'Copertina',
  };
  const projects = [
    {
      ...portfolioDemo.projects[2],
      category: { id: 'universita', title: 'Università', color: '#dc2626' },
      gallery: [image],
    },
    {
      ...portfolioDemo.projects[0],
      category: { id: 'pro-bono', title: 'Pro bono', color: '#15803d' },
    },
  ];
  const page = await render(
    { portfolio: { projects } },
    { page: ProjectsPage, path: '/progetti/' },
  );
  assert.deepEqual(
    page('.project-card h2')
      .toArray()
      .map((el) => page(el).text()),
    projects.map((p) => p.title),
  );
  assert.deepEqual(
    page('.category-tag')
      .toArray()
      .map((el) => {
        const label = page(el).clone();
        label.find('[aria-hidden=true]').remove();
        return label.text().trim();
      }),
    ['Università', 'Pro bono'],
  );
  assert.equal(page('.category-tag .brand-asterisk[aria-hidden=true]').length, projects.length);
  assert.match(page('.project-card').first().attr('style'), /--project-color: #dc2626/);
  for (const card of page('.project-card').toArray()) {
    assert.equal(page(card).find('a').length, 1);
    assert.equal(page(card).find('[data-image-zoom]').length, 0);
    assert.equal(page(card).find('.project-link').length, 1);
  }
});

test('i titoli CV sono editoriali e le voci rispettano gli array CMS', async () => {
  const work = [
    { role: 'Servizio Civile', organization: 'Ente', isCurrent: false, highlights: [] },
  ];
  const volunteer = [
    { role: 'Scrutatore', organization: 'Comune', isCurrent: false, highlights: [] },
  ];
  const page = await render(
    {
      portfolio: {
        resume: { work, volunteer, workTitle: 'Lavoro', volunteerTitle: 'Impegno civico' },
      },
    },
    { page: ResumePage, path: '/cv/' },
  );
  assert.equal(page('#esperienze > h2').text(), 'Lavoro');
  assert.equal(page('#esperienze h3').text(), 'Servizio Civile');
  assert.equal(page('#volontariato > h2').text(), 'Impegno civico');
  assert.equal(page('#volontariato h3').text(), 'Scrutatore');
  const empty = await render(
    { portfolio: { resume: { workTitle: 'Lavoro' } } },
    { page: ResumePage, path: '/cv/' },
  );
  assert.equal(empty('.empty-projects').length, 1);
});

test('le competenze mantengono i nomi senza righe aggiuntive per i livelli', async () => {
  const skills = [
    { name: 'Haskell', level: 'Elementi di base' },
    { name: 'OCaml', level: 'Elementi di base' },
    { name: 'PostgreSQL', level: 'Query avanzate e stored procedures' },
  ];
  const page = await render(
    { portfolio: { resume: { skillGroups: [{ category: 'Linguaggi', items: skills }] } } },
    { page: ResumePage, path: '/cv/' },
  );
  for (const surface of ['.resume-screen', '.resume-document']) {
    assert.deepEqual(
      page(`${surface} .skill-group li`)
        .toArray()
        .map((element) => page(element).text()),
      skills.map((skill) => skill.name),
    );
  }
  assert.equal(page('.skill-group small').length, 0);
});

test('il favicon scelto nel CMS è condiviso da pagine e 404, con formato PNG o SVG', async () => {
  const routes = [
    [Page, '/'],
    [ResumePage, '/cv/'],
    [ProjectsPage, '/progetti/'],
    [PrivacyPage, '/privacy/'],
    [LicensesPage, '/licenze/'],
    [NotFoundPage, '/missing/'],
  ];
  for (const mimeType of ['image/png', 'image/svg+xml']) {
    const favicon = {
      url: `https://cdn.sanity.io/images/bicktest/production/favicon-64x64.${mimeType === 'image/png' ? 'png' : 'svg'}`,
      mimeType,
    };
    for (const [page, path] of routes) {
      const result = await render(
        { portfolio: { siteSettings: { ...siteSettings, favicon } } },
        { page, path },
      );
      assert.equal(result('link[rel=icon]').length, 1);
      assert.equal(result('link[rel=icon]').attr('href'), favicon.url);
      assert.equal(result('link[rel=icon]').attr('type'), mimeType);
      assert.equal(
        result('link[rel=icon]').attr('sizes'),
        mimeType === 'image/svg+xml' ? 'any' : undefined,
      );
    }
  }
  const fallback = await render({ portfolio: { siteSettings: {} } });
  assert.equal(fallback('link[rel=icon]').attr('href'), '/favicon.svg');
});

test('i link inline condividono la destinazione visiva e lasciano HTML e URL pericolosi come testo', async () => {
  const text =
    '[CV](/cv/) · [Qui](#formazione) · [Esterno](https://example.test/) · [No](javascript:alert) <script>alert(1)</script>';
  const html = await render(
    {},
    { page: InlineLinks, path: '/cv/', props: { text, linkHosts: ['example.test'] } },
  );
  assert.deepEqual(
    html('a')
      .toArray()
      .map((a) => [html(a).attr('href'), html(a).attr('data-link-kind')]),
    [
      ['/cv/', 'page'],
      ['#formazione', 'section'],
      ['https://example.test/', 'external'],
    ],
  );
  assert.deepEqual(
    html('.link-label')
      .map((_, span) => html(span).text())
      .get(),
    ['CV', 'Qui', 'Esterno'],
  );
  assert.equal(html('script, img, iframe, a[href^="javascript:"]').length, 0);
  assert(html.root().text().includes('[No](javascript:alert) <script>alert(1)</script>'));
});

test('descrizione semplice e racconto illustrato rendono i link senza creare collegamenti nelle schede', async () => {
  const paragraph = 'Leggi [il CV](/cv/) oppure torna [al titolo](#project-title).';
  const project = {
    ...portfolioDemo.projects[0],
    description: [paragraph],
    summary: 'Riepilogo senza link',
  };
  const description = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(description('.project-longform a[data-link-kind="page"]').text(), 'il CV');
  assert.equal(description('.project-longform a[data-link-kind="section"]').text(), 'al titolo');
  const story = {
    ...project,
    story: [{ title: 'Il percorso', paragraphs: [paragraph, paragraph], images: [] }],
  };
  const detail = await render(
    { portfolio: { projects: [story] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(detail('.case-chapter-text a').length, 4);
  const listing = await render(
    { portfolio: { projects: [story] } },
    { page: ProjectsPage, path: '/progetti/' },
  );
  assert.equal(listing('.project-card a').length, 1);
  assert.equal(listing('.project-card a').attr('data-link-kind'), 'page');
  const resume = await render({ portfolio: portfolioDemo }, { page: ResumePage, path: '/cv/' });
  assert(resume('.resume-index a').length > 0);
  assert.equal(resume('.resume-index a:not([data-link-kind="section"])').length, 0);
  assert.equal(
    resume('.resume-index a .brand-asterisk[aria-hidden="true"]').length,
    resume('.resume-index a').length,
  );
});

test('l’indice dei capitoli appare anche senza confronto e omette elenchi vuoti o ridondanti', async () => {
  const chapter = { title: 'Un capitolo', paragraphs: ['Un paragrafo'], images: [] };
  const project = {
    ...portfolioDemo.projects[0],
    description: [],
    gallery: [],
    story: [chapter, { ...chapter, title: 'Il risultato' }],
  };
  const detail = await render(
    { portfolio: { projects: [project] } },
    { page: ProjectPage, path: `/progetti/${project.slug}/` },
  );
  assert.equal(detail('.project-index > a').length, 0);
  assert.equal(detail('.project-index-links a').length, 2);
  assert.deepEqual(
    detail('.project-index-links a')
      .map((_, a) => detail(a).attr('href'))
      .get(),
    ['#case-chapter-0', '#case-chapter-1'],
  );
  const single = { ...project, story: [chapter] };
  const singlePage = await render(
    { portfolio: { projects: [single] } },
    { page: ProjectPage, path: `/progetti/${single.slug}/` },
  );
  assert.equal(singlePage('.project-index, .project-chapters').length, 0);
  const empty = { ...project, story: [] };
  const emptyPage = await render(
    { portfolio: { projects: [empty] } },
    { page: ProjectPage, path: `/progetti/${empty.slug}/` },
  );
  assert.equal(emptyPage('.project-index, .project-chapters').length, 0);
});
