import assert from 'node:assert/strict';
import test from 'node:test';
import {
  categoryColor,
  informationLink,
  normalizeInformationPage,
  normalizeProjectCategory,
  normalizeSiteSettings,
} from '../src/domain/site-settings.ts';
import { normalizeProfile, normalizeProject, normalizeResume } from '../src/domain/normalize.ts';
import { InMemoryAdapter } from '../src/adapters/in-memory/InMemoryAdapter.ts';
import { SanityAdapter } from '../src/adapters/sanity/SanityAdapter.ts';
import { siteSettingsQuery } from '../src/adapters/sanity/queries.ts';
import { portfolioDemo } from '../src/content/fixtures/portfolio-demo.ts';
import { siteSettings } from './site-settings-fixture.mjs';

test('la categoria usa nome e colore CMS e rifiuta valori CSS arbitrari', () => {
  assert.deepEqual(
    normalizeProjectCategory({
      id: 'pro-bono',
      title: ' Pro bono ',
      color: '#ABCDEF',
      _id: 'internal',
    }),
    { id: 'pro-bono', title: 'Pro bono', color: '#abcdef' },
  );
  for (const color of [
    'red',
    '#fff',
    '#12345678',
    '#gggggg',
    ';background:url(https://evil.test)',
    null,
  ])
    assert.throws(() => categoryColor(color), TypeError);
  for (const value of [
    null,
    [],
    { id: '../x', title: 'Test', color: '#111827' },
    { id: 'valid', title: '', color: '#111827' },
  ])
    assert.throws(() => normalizeProjectCategory(value), TypeError);
  const project = {
    ...portfolioDemo.projects[0],
    category: { id: 'pro-bono', title: 'Pro bono', color: '#15803d' },
  };
  assert.deepEqual(normalizeProject(project).category, project.category);
  assert.throws(
    () => normalizeProject({ ...project, category: { ...project.category, color: 'var(--bad)' } }),
    TypeError,
  );
});

test('i collegamenti informativi ammettono licenze locali e fornitori HTTPS espliciti', () => {
  assert.equal(informationLink('/licenses/bicksite-MIT.txt'), '/licenses/bicksite-MIT.txt');
  assert.equal(
    informationLink('https://www.sanity.io/legal/privacy'),
    'https://www.sanity.io/legal/privacy',
  );
  for (const value of [
    'javascript:alert(1)',
    'http://www.sanity.io/legal/privacy',
    'https://user@github.com',
    'https://github.com.evil.test/',
    'https://github.com:444/',
    '//github.com/',
    '/../.env',
    '/fonts/missing.txt',
  ])
    assert.throws(() => informationLink(value), TypeError);
});

test('le informative sono testo letterale e identificatori univoci, senza metadati CMS', () => {
  const page = normalizeInformationPage({
    ...siteSettings.privacy,
    _rev: 'internal',
    sections: [
      {
        ...siteSettings.privacy.sections[0],
        title: '<script>letterale</script>',
        _key: 'internal',
      },
    ],
  });
  assert.equal(page.sections[0].title, '<script>letterale</script>');
  assert(!('_rev' in page));
  assert(!('_key' in page.sections[0]));
  assert.throws(
    () =>
      normalizeInformationPage({
        ...siteSettings.privacy,
        sections: [...siteSettings.privacy.sections, ...siteSettings.privacy.sections],
      }),
    /duplicate/,
  );
  assert.throws(
    () =>
      normalizeInformationPage({
        ...siteSettings.privacy,
        sections: [{ ...siteSettings.privacy.sections[0], id: 'contenuto' }],
      }),
    /duplicate/,
  );
  assert.throws(
    () =>
      normalizeInformationPage({
        ...siteSettings.privacy,
        sections: [
          {
            ...siteSettings.privacy.sections[0],
            links: [{ label: '', href: 'https://github.com/' }],
          },
        ],
      }),
    TypeError,
  );
  assert.deepEqual(normalizeSiteSettings({}), {});
  assert.deepEqual(normalizeSiteSettings({ ...siteSettings, _type: 'internal' }), siteSettings);
  for (const value of [
    null,
    [],
    { privacyEmail: 'bad' },
    { legalUpdated: 42 },
    { privacy: {} },
    { licenses: {} },
  ])
    assert.throws(() => normalizeSiteSettings(value), TypeError);
});

test('titoli contatti e sezioni CV restano editoriali e facoltativi', () => {
  assert.equal(
    normalizeProfile({ ...portfolioDemo.profile, contactsTitle: ' Restiamo in contatto ' })
      .contactsTitle,
    'Restiamo in contatto',
  );
  assert.equal(
    normalizeResume({ workTitle: ' Lavoro ', volunteerTitle: ' Impegno civico ' }).volunteerTitle,
    'Impegno civico',
  );
  assert.equal(normalizeResume({ workTitle: 'Lavoro' }).workTitle, 'Lavoro');
  assert(!('contactsTitle' in normalizeProfile({ ...portfolioDemo.profile, contactsTitle: '' })));
});

test('entrambi gli adapter espongono impostazioni isolate, assenti e invalide senza ripieghi', async () => {
  const memory = new InMemoryAdapter({ siteSettings });
  assert.deepEqual(await memory.getSiteSettings(), siteSettings);
  const copy = await memory.getSiteSettings();
  copy.privacy.sections[0].paragraphs.push('Modificato');
  assert.deepEqual(await memory.getSiteSettings(), siteSettings);
  assert.equal(await new InMemoryAdapter().getSiteSettings(), null);
  let data = siteSettings;
  const online = new SanityAdapter({
    async fetch(query) {
      assert.equal(query, siteSettingsQuery);
      return data;
    },
  });
  assert.deepEqual(await online.getSiteSettings(), siteSettings);
  data = null;
  assert.equal(await online.getSiteSettings(), null);
  data = { privacyEmail: 'bad' };
  await assert.rejects(() => online.getSiteSettings(), /email/);
  await assert.rejects(
    () =>
      new SanityAdapter({
        async fetch() {
          throw new Error('Offline');
        },
      }).getSiteSettings(),
    /Offline/,
  );
});

test('favicon CMS: formati immagine ammessi, URL sicuri e metadati rimossi', async () => {
  const { mapSiteSettings } = await import('../src/adapters/sanity/mapping.ts');
  const policy = { linkHosts: [], imageHosts: ['cdn.sanity.io'] };
  const url = 'https://cdn.sanity.io/images/bicktest/production/icon-64x64.svg';
  const favicon = { url, mimeType: 'image/svg+xml' };
  assert.deepEqual(normalizeSiteSettings({ favicon }, policy).favicon, favicon);
  const raw = {
    favicon: { _type: 'image', asset: { url, mimeType: 'image/svg+xml', _id: 'internal' } },
  };
  assert.deepEqual(mapSiteSettings(raw, policy), { favicon });
  for (const image of [null, {}, { asset: null }, { asset: { _ref: 'missing' } }])
    assert.deepEqual(mapSiteSettings({ favicon: image }, policy), {});
  assert.equal(mapSiteSettings(null, policy), null);
  for (const bad of [
    { url, mimeType: 'text/html' },
    { url: 'http://cdn.sanity.io/icon.svg', mimeType: 'image/svg+xml' },
    { url: 'https://user@cdn.sanity.io/icon.svg', mimeType: 'image/svg+xml' },
    { url: 'https://cdn.sanity.io.evil.test/icon.svg', mimeType: 'image/svg+xml' },
  ])
    assert.throws(() => normalizeSiteSettings({ favicon: bad }, policy), TypeError);
  assert.throws(() => mapSiteSettings({ favicon: 'invalid' }, policy), TypeError);
  assert.throws(
    () => mapSiteSettings({ favicon: { asset: { url, mimeType: 'image/jpeg' } } }, policy),
    TypeError,
  );
  const memory = new InMemoryAdapter({ siteSettings: { favicon } }, policy);
  const copy = await memory.getSiteSettings();
  copy.favicon.url = 'https://example.test/';
  assert.equal((await memory.getSiteSettings()).favicon.url, url);
  const online = new SanityAdapter(
    {
      async fetch() {
        return raw;
      },
    },
    policy,
  );
  assert.deepEqual((await online.getSiteSettings()).favicon, favicon);
});
