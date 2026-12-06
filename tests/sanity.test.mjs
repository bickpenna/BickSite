import assert from 'node:assert/strict';
import test from 'node:test';
import { createSanityProvider, homeQuery, readSanityConfig } from '../src/content/sanity.mjs';
import { selectContentProvider } from '../src/content/select.mjs';
import { localProvider } from '../src/content/local.mjs';

const environment = { CONTENT_SOURCE: 'sanity', SANITY_PROJECT_ID: 'bicktest', SANITY_DATASET: 'production' };

test('il client legge soltanto contenuti pubblicati senza CDN e usa una versione API fissa', () => {
  assert.deepEqual(readSanityConfig(environment), {
    projectId: 'bicktest', dataset: 'production', apiVersion: '2026-03-01',
    perspective: 'published', useCdn: false, token: undefined,
  });
  assert.equal(readSanityConfig({ ...environment, SANITY_API_READ_TOKEN: 'test-only' }).token, 'test-only');
  assert.equal(readSanityConfig({ ...environment, SANITY_API_READ_TOKEN: '' }).token, undefined);
});

test('la configurazione incompleta o non valida fallisce prima di interrogare Sanity', () => {
  for (const projectId of [undefined, '', 'bad/id', 'UPPER', ' bad ']) {
    assert.throws(() => readSanityConfig({ ...environment, SANITY_PROJECT_ID: projectId }), /SANITY_PROJECT_ID/);
  }
  for (const dataset of [undefined, '', 'bad/id', '../private', ' bad ', '_invalid']) {
    assert.throws(() => readSanityConfig({ ...environment, SANITY_DATASET: dataset }), /SANITY_DATASET/);
  }
  assert.equal(readSanityConfig({ ...environment, SANITY_DATASET: 'test_2-draft' }).dataset, 'test_2-draft');
});

test('il provider converte una homepage Sanity nello stesso contratto del contenuto locale', async () => {
  const provider = createSanityProvider(environment, (config) => {
    assert.equal(config.perspective, 'published');
    return { async fetch(query) {
      assert.equal(query, homeQuery);
      return { title: ' Titolo CMS ', description: ' Descrizione CMS ', ignored: 'unused' };
    } };
  });
  assert.deepEqual(await provider.getHome(), { displayName: 'Titolo CMS', title: 'Titolo CMS', description: 'Descrizione CMS', heroImage: null, presentation: undefined, featuredProjectSlugs: [] });
});

test('documenti assenti o invalidi bloccano la build senza ripiegare sui contenuti locali', async () => {
  for (const result of [null, {}, { title: 'A', description: '' }, { title: 12, description: 'B' }]) {
    const provider = createSanityProvider(environment, () => ({ fetch: async () => result }));
    await assert.rejects(() => provider.getHome(), TypeError);
  }
});

test('gli errori del servizio vengono propagati e un tentativo successivo può recuperare', async () => {
  let attempts = 0;
  const provider = createSanityProvider(environment, () => ({ async fetch() {
    attempts += 1;
    if (attempts === 1) throw new Error('Servizio non disponibile');
    return { title: 'A', description: 'B' };
  } }));
  await assert.rejects(() => provider.getHome(), /Servizio non disponibile/);
  assert.deepEqual(await provider.getHome(), { displayName: 'A', title: 'A', description: 'B', heroImage: null, presentation: undefined, featuredProjectSlugs: [] });
});

test('la sorgente è esplicita: locale per sviluppo controllato, Sanity quando configurato', () => {
  assert.equal(selectContentProvider({}), localProvider);
  assert.equal(selectContentProvider({ CONTENT_SOURCE: 'local' }), localProvider);
  assert.equal(typeof selectContentProvider(environment).getHome, 'function');
  assert.throws(() => selectContentProvider({ CONTENT_SOURCE: 'other' }), /CONTENT_SOURCE/);
  assert.throws(() => selectContentProvider({ CONTENT_SOURCE: '' }), /CONTENT_SOURCE/);
  assert.throws(() => selectContentProvider({ CONTENT_SOURCE: 'sanity' }), /SANITY_PROJECT_ID/);
});
