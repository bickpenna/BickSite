import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createPortfolioRepository,
  getPortfolioRepository,
  portfolioPreview,
} from '../src/content/portfolio-repository.ts';

async function withRepository(environment, run) {
  const options = [];
  const response = { data: null, error: null };
  const clientFactory = (config) => {
    options.push(config);
    return {
      async fetch() {
        if (response.error) throw response.error;
        return response.data;
      },
    };
  };
  const { demo: isPortfolioDemo, draftPreview: isPortfolioDraftPreview } =
    portfolioPreview(environment);
  await run(
    {
      getPortfolioRepository: () => createPortfolioRepository(environment, clientFactory),
      isPortfolioDemo,
      isPortfolioDraftPreview,
    },
    { options, response },
  );
}

test('il punto di composizione funziona anche senza ambiente Astro', async () => {
  assert.deepEqual(await (await getPortfolioRepository()).getProjects(), []);
  const onlineRepository = await createPortfolioRepository({
    PORTFOLIO_SOURCE: 'sanity',
    SANITY_PROJECT_ID: 'bicktest',
    SANITY_DATASET: 'production',
  });
  assert.equal(typeof onlineRepository.getProject, 'function');
});

const online = {
  PORTFOLIO_SOURCE: 'sanity',
  SANITY_PROJECT_ID: 'bicktest',
  SANITY_DATASET: 'production',
};

test('la sorgente predefinita e quella locale restituiscono dati vuoti senza client Sanity', async () => {
  for (const environment of [{}, { DEV: true, PORTFOLIO_SOURCE: 'local' }]) {
    await withRepository(
      environment,
      async ({ getPortfolioRepository, isPortfolioDemo, isPortfolioDraftPreview }, { options }) => {
        const repository = await getPortfolioRepository();
        assert.deepEqual(await repository.getProjects(), []);
        assert.equal(await repository.getProfile(), null);
        assert.equal(await repository.getResume(), null);
        assert(!isPortfolioDemo);
        assert(!isPortfolioDraftPreview);
        assert.deepEqual(options, []);
      },
    );
  }
});

test('la demo esplicita funziona soltanto in sviluppo e usa copie delle fixture', async () => {
  await withRepository(
    {
      DEV: true,
      PORTFOLIO_DEMO: 'true',
      PORTFOLIO_SOURCE: 'sanity',
      PORTFOLIO_PREVIEW_DRAFTS: 'true',
    },
    async ({ getPortfolioRepository, isPortfolioDemo, isPortfolioDraftPreview }, { options }) => {
      assert.equal(isPortfolioDemo, true);
      assert.equal(isPortfolioDraftPreview, false);
      const repository = await getPortfolioRepository();
      const projects = await repository.getProjects();
      assert.equal(projects.length, 4);
      assert.equal((await repository.getProfile()).nickname, 'profilo-demo');
      projects[0].title = 'Mutazione della copia';
      assert.notEqual((await repository.getProjects())[0].title, projects[0].title);
      assert.deepEqual(options, []);
    },
  );
  await withRepository(
    { DEV: false, PORTFOLIO_DEMO: 'true', PORTFOLIO_PREVIEW_DRAFTS: 'true' },
    async ({ getPortfolioRepository, isPortfolioDemo, isPortfolioDraftPreview }) => {
      assert.equal(isPortfolioDemo, false);
      assert.equal(isPortfolioDraftPreview, false);
      assert.deepEqual(await (await getPortfolioRepository()).getProjects(), []);
    },
  );
});

test('Sanity published resta il valore predefinito e ignora la richiesta di bozze in build', async () => {
  for (const environment of [
    { ...online },
    { ...online, DEV: false, PORTFOLIO_DEMO: 'true', PORTFOLIO_PREVIEW_DRAFTS: 'true' },
  ]) {
    await withRepository(
      environment,
      async ({ getPortfolioRepository, isPortfolioDraftPreview }, { options, response }) => {
        response.data = [];
        const repository = await getPortfolioRepository();
        assert.deepEqual(await repository.getProjects(), []);
        assert.equal(options[0].perspective, 'published');
        assert.equal(options[0].useCdn, false);
        assert.equal(options[0].apiVersion, '2026-03-01');
        assert.equal(options[0].token, undefined);
        assert(!isPortfolioDraftPreview);
      },
    );
  }
});

test('le bozze richiedono dev e token server; la allowlist viene applicata ai dati del CMS', async () => {
  await withRepository(
    {
      ...online,
      DEV: true,
      PORTFOLIO_PREVIEW_DRAFTS: 'true',
      SANITY_API_READ_TOKEN: 'synthetic-viewer-token',
      PORTFOLIO_LINK_HOSTS: ' github.com, ,example.test ',
    },
    async ({ getPortfolioRepository, isPortfolioDraftPreview }, { options, response }) => {
      assert.equal(isPortfolioDraftPreview, true);
      const repository = await getPortfolioRepository();
      assert.equal(options[0].perspective, 'drafts');
      assert.equal(options[0].token, 'synthetic-viewer-token');
      response.data = [
        {
          id: 'one',
          title: 'Progetto',
          slug: 'progetto',
          summary: 'Sintesi',
          links: { repoUrl: 'https://github.com/example/project' },
        },
      ];
      assert.equal(
        (await repository.getProjects())[0].links.repoUrl,
        'https://github.com/example/project',
      );
      response.data[0].links.repoUrl = 'https://unlisted.test/';
      await assert.rejects(repository.getProjects(), /host/);
      response.error = new Error('CMS non disponibile');
      await assert.rejects(repository.getProfile(), /CMS non disponibile/);
      response.error = null;
      response.data = null;
      assert.equal(await repository.getProfile(), null);
    },
  );
});

test('sorgente, destinazione e token mancanti falliscono senza fallback o chiamate di rete', async () => {
  for (const [environment, message] of [
    [{ PORTFOLIO_SOURCE: 'invalid' }, /local oppure sanity/],
    [{ PORTFOLIO_SOURCE: 'sanity' }, /SANITY_PROJECT_ID/],
    [{ PORTFOLIO_SOURCE: 'sanity', SANITY_PROJECT_ID: 'bicktest' }, /SANITY_DATASET/],
    [{ ...online, DEV: true, PORTFOLIO_PREVIEW_DRAFTS: 'true' }, /SANITY_API_READ_TOKEN/],
  ]) {
    await withRepository(environment, async ({ getPortfolioRepository }, { options }) => {
      await assert.rejects(getPortfolioRepository(), message);
      assert.deepEqual(options, []);
    });
  }
});
