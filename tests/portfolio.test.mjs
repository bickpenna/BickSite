import assert from 'node:assert/strict';
import test from 'node:test';
import { readProfile, readProject, readProjects, readProjectSlug } from '../src/content/portfolio.mjs';
import { createLocalProvider, localProvider } from '../src/content/local.mjs';
import { createSanityProvider, profileQuery, projectsQuery, projectQuery } from '../src/content/sanity.mjs';

const profile = { name: ' Nome ', headline: ' Presentazione ' };
const profileResult = {
  name: 'Nome', headline: 'Presentazione', biography: '', location: '', contactEmail: '', contactPhone: '',
  experiences: [], education: [], skills: [], languages: [], drivingLicenses: [], interests: [], declarations: '', projectSlugs: [],
};
const project = { title: ' Progetto ', slug: 'progetto-1', summary: ' Descrizione ' };
const projectResult = { title: 'Progetto', slug: 'progetto-1', summary: 'Descrizione', role: '', technologies: [], body: '', order: 0 };
const environment = { SANITY_PROJECT_ID: 'bicktest', SANITY_DATASET: 'production' };

test('il profilo minimo produce elenchi vuoti e normalizza i testi', () => {
  assert.deepEqual(readProfile(profile), profileResult);
  assert.deepEqual(readProfile({ ...profile, experiences: null, education: null, skills: null }), readProfile(profile));
});

test('esperienze, formazione e competenze mantengono l’ordine editoriale', () => {
  assert.deepEqual(readProfile({
    ...profile,
    biography: ' Biografia ',
    experiences: [
      { role: ' Seconda ', organization: ' Ente B ', startDate: '2024-02-29', description: ' Attività ' },
      { role: 'Prima', organization: 'Ente A', startDate: '2020-01-01', endDate: '2020-01-01' },
    ],
    education: [{ qualification: ' Titolo ', institution: ' Istituto ', endDate: '2023-12-31' }],
    skills: [' Astro ', 'TypeScript'],
  }), {
    ...profileResult, biography: 'Biografia',
    experiences: [
      { role: 'Seconda', organization: 'Ente B', category: 'work', startDate: '2024-02-29', endDate: '', periodLabel: '', description: 'Attività' },
      { role: 'Prima', organization: 'Ente A', category: 'work', startDate: '2020-01-01', endDate: '2020-01-01', periodLabel: '', description: '' },
    ],
    education: [{ qualification: 'Titolo', institution: 'Istituto', startDate: '', endDate: '2023-12-31', periodLabel: '', description: '' }],
    skills: ['Astro', 'TypeScript'],
  });
  assert.equal(readProfile({ ...profile, education: [{ qualification: 'A', institution: 'B' }] }).education[0].startDate, '');
});

test('contatti, lingue e informazioni aggiuntive sono validati e i progetti non disponibili vengono omessi', () => {
  const result = readProfile({ ...profile, location: ' Località ', contactEmail: ' user@example.test ', contactPhone: ' +39 0000000000 ', languages: [' Italiano '], drivingLicenses: [' B '], interests: [' Cinema '], declarations: ' Testo fornito ', projectSlugs: [null, 'progetto-1'] });
  assert.deepEqual(result, { ...profileResult, location: 'Località', contactEmail: 'user@example.test', contactPhone: '+39 0000000000', languages: ['Italiano'], drivingLicenses: ['B'], interests: ['Cinema'], declarations: 'Testo fornito', projectSlugs: ['progetto-1'] });
  for (const invalid of [{ contactEmail: 'invalid' }, { contactEmail: 'a@b\nc.test' }, { contactPhone: {} }, { languages: [1] }, { interests: 'Cinema' }, { drivingLicenses: [null] }, { projectSlugs: ['../invalid'] }]) {
    assert.throws(() => readProfile({ ...profile, ...invalid }), TypeError);
  }
  for (const contactEmail of ['@example.test', 'a@@example.test', 'a@example', 'a@.test', 'a@example.', 'a@b..test', 'a@' + 'x.'.repeat(5000) + 'invalid space']) {
    assert.throws(() => readProfile({ ...profile, contactEmail }), /contactEmail/);
  }
});

test('documenti, testi ed elenchi CV invalidi falliscono esplicitamente', () => {
  for (const value of [null, [], 1, 'profile', {}, { ...profile, name: '' }, { ...profile, headline: 1 },
    { ...profile, biography: {} }, { ...profile, skills: 'Astro' }, { ...profile, skills: [''] },
    { ...profile, experiences: [null] }, { ...profile, education: [{ qualification: 'A' }] }]) {
    assert.throws(() => readProfile(value), TypeError);
  }
});

test('le date CV accettano anni bisestili e rifiutano date impossibili o periodi invertiti', () => {
  const experience = { role: 'A', organization: 'B', startDate: '2024-02-29' };
  for (const startDate of [undefined, '', '2025-02-29', '2024-13-01', '2024-2-1', 42]) {
    assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, startDate }] }), TypeError);
  }
  assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, endDate: '2024-02-28' }] }), /endDate/);
  assert.equal(readProfile({ ...profile, experiences: [{ ...experience, endDate: '9999-12-31' }] }).experiences[0].endDate, '9999-12-31');
});

test('il CV conserva anni e mesi senza inventare giorni e confronta periodi a precisioni diverse', () => {
  const experience = { role: 'A', organization: 'B', startDate: '2024', endDate: '2026', category: 'technical' };
  const result = readProfile({ ...profile, experiences: [experience] }).experiences[0];
  assert.equal(result.startDate, '2024');
  assert.equal(result.endDate, '2026');
  assert.equal(result.category, 'technical');
  for (const [startDate, endDate] of [['2024-12', '2024'], ['2024-03-31', '2024-03'], ['2024', '2024-01'], ['2024-01', '2024-02']]) {
    assert.equal(readProfile({ ...profile, experiences: [{ ...experience, startDate, endDate }] }).experiences[0].startDate, startDate);
  }
  for (const [startDate, endDate] of [['2025', '2024'], ['2024-12', '2024-11'], ['2024-02', '2024-01-31']]) {
    assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, startDate, endDate }] }), /endDate/);
  }
  assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, startDate: '2024-13' }] }), /startDate/);
});

test('le attività periodiche possono avere una nota al posto delle date e una sezione esplicita', () => {
  const experience = { role: 'Volontario', organization: 'Ente', periodLabel: ' Attività periodica ', category: 'volunteering' };
  assert.deepEqual(readProfile({ ...profile, experiences: [experience] }).experiences[0], {
    role: 'Volontario', organization: 'Ente', category: 'volunteering', startDate: '', endDate: '', periodLabel: 'Attività periodica', description: '',
  });
  assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, category: 'unknown' }] }), /category/);
  assert.throws(() => readProfile({ ...profile, experiences: [{ ...experience, periodLabel: {} }] }), /periodLabel/);
  assert.equal(readProfile({ ...profile, experiences: [{ ...experience, category: 'institutional' }] }).experiences[0].category, 'institutional');
});

test('un progetto mancante restituisce null, un progetto valido normalizza i campi', () => {
  assert.equal(readProject(null), null);
  assert.deepEqual(readProject(project), projectResult);
  assert.deepEqual(readProject({ ...project, role: ' Sviluppo ', technologies: [' Astro '], body: ' Testo\nCaso studio ', order: 2 }), {
    ...projectResult, role: 'Sviluppo', technologies: ['Astro'], body: 'Testo\nCaso studio', order: 2,
  });
  assert.equal(readProject({ ...project, order: null }).order, 0);
});

test('percorsi e ordine invalidi non arrivano alle route del portfolio', () => {
  for (const slug of ['', '../secret', 'a/b', 'UPPER', '-start', 'end-', 'a--b', 'a?x=1', '$slug', null]) {
    assert.throws(() => readProjectSlug(slug), TypeError);
  }
  assert.equal(readProjectSlug(' a-1 '), 'a-1');
  for (const order of [-1, 0.1, '0', Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => readProject({ ...project, order }), /order/);
  }
  for (const value of [undefined, [], {}, { ...project, summary: '' }, { ...project, technologies: {} }]) {
    assert.throws(() => readProject(value), TypeError);
  }
});

test('l’elenco progetti gestisce vuoti, ordinamento e percorsi duplicati', () => {
  assert.deepEqual(readProjects([]), []);
  assert.deepEqual(readProjects([
    { ...project, slug: 'secondo', order: 2 },
    { ...project, slug: 'beta', title: 'Beta', order: 1 },
    { ...project, slug: 'alfa', title: 'Alfa', order: 1 },
  ]).map((entry) => entry.slug), ['alfa', 'beta', 'secondo']);
  for (const value of [null, {}, [null], [project, project]]) assert.throws(() => readProjects(value), TypeError);
});

test('il provider locale espone CV, progetti e dettaglio con lo stesso contratto del CMS', async () => {
  const provider = createLocalProvider({ home: { title: 'A', description: 'B' }, profile, projects: [project] });
  assert.deepEqual(await provider.getHome(), { displayName: 'A', title: 'A', description: 'B', heroImage: null, presentation: undefined, featuredProjectSlugs: [] });
  assert.deepEqual(await provider.getProfile(), readProfile(profile));
  assert.deepEqual(await provider.getProjects(), [projectResult]);
  assert.deepEqual(await provider.getProject('progetto-1'), projectResult);
  assert.equal(await provider.getProject('non-presente'), null);
  await assert.rejects(() => provider.getProject('../invalid'), /slug/);
  assert.equal((await localProvider.getProfile()).name, 'bickpenna');
  assert.deepEqual(await localProvider.getProjects(), []);
  assert.equal(await localProvider.getProject('non-presente'), null);
});

test('il provider Sanity usa query distinte e parametri per il dettaglio progetto', async () => {
  const requests = [];
  const provider = createSanityProvider(environment, () => ({ async fetch(query, params) {
    requests.push({ query, params });
    if (query === profileQuery) return profile;
    if (query === projectsQuery) return [project];
    assert.equal(query, projectQuery);
    return params.slug === project.slug ? project : null;
  } }));
  assert.deepEqual(await provider.getProfile(), readProfile(profile));
  assert.deepEqual(await provider.getProjects(), [projectResult]);
  assert.deepEqual(await provider.getProject('progetto-1'), projectResult);
  assert.equal(await provider.getProject('non-presente'), null);
  assert.deepEqual(requests[2], { query: projectQuery, params: { slug: 'progetto-1' } });
  await assert.rejects(() => provider.getProject('a" || true'), /slug/);
  assert.equal(requests.length, 4);
});

test('dati e disservizi del CMS non vengono sostituiti dai dati locali', async () => {
  const invalid = createSanityProvider(environment, () => ({ fetch: async () => null }));
  await assert.rejects(() => invalid.getProfile(), TypeError);
  await assert.rejects(() => invalid.getProjects(), TypeError);
  const unavailable = createSanityProvider(environment, () => ({ fetch: async () => { throw new Error('Offline'); } }));
  await assert.rejects(() => unavailable.getProfile(), /Offline/);
  await assert.rejects(() => unavailable.getProjects(), /Offline/);
  await assert.rejects(() => unavailable.getProject('progetto-1'), /Offline/);
});
