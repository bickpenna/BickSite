import assert from 'node:assert/strict';
import test from 'node:test';
import home from '../src/content/home.json' with { type: 'json' };
import { readHome } from '../src/content/home.mjs';
import { createSanityProvider, homeQuery } from '../src/content/sanity.mjs';

test('la homepage legge soltanto l’immagine scelta nel CMS e non usa una predefinita', () => {
  assert.equal(readHome(home).heroImage, null);
  const result = readHome({ ...home, displayName: 'Mario Penna', heroImage: {
    alt: 'Il taccuino di {nome}',
    asset: { url: 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png', metadata: { dimensions: { width: 800, height: 600 } } },
  } });
  assert.equal(result.heroImage.alt, 'Il taccuino di Mario Penna');
  assert.equal(result.heroImage.width, 800);
  assert.equal(result.heroImage.height, 600);
  assert.equal(result.heroImage.src, 'https://cdn.sanity.io/images/bicktest/production/demo-800x600.png?w=640&fit=max&auto=format');
});

test('il nome pubblico aggiorna i testi senza cambiare il titolo SEO personalizzato', () => {
  const entry = structuredClone(home);
  entry.displayName = ' Mario Penna ';
  entry.title = 'Portfolio personale';
  entry.description = 'Sono {nome}. Benvenuto nel taccuino di {nome}.';
  entry.presentation.eyebrow = 'Il taccuino di {nome}';
  entry.presentation.about.title = 'Piacere, {nome}.';
  entry.presentation.visualNotes = ['Gli appunti di {nome}'];
  entry.presentation.approach = [{ title: 'Il percorso di {nome}', description: 'Scritto da {nome}.' }];
  entry.presentation.navigation.contact = 'Scrivi a {nome}';
  entry.presentation.footer.description = 'Il sito di {nome}.';
  const result = readHome(entry);
  assert.equal(result.displayName, 'Mario Penna');
  assert.equal(result.title, 'Portfolio personale');
  assert.equal(result.description, 'Sono Mario Penna. Benvenuto nel taccuino di Mario Penna.');
  assert.equal(result.presentation.eyebrow, 'Il taccuino di Mario Penna');
  assert.equal(result.presentation.about.title, 'Piacere, Mario Penna.');
  assert.deepEqual(result.presentation.visualNotes, ['Gli appunti di Mario Penna']);
  assert.deepEqual(result.presentation.approach, [{ title: 'Il percorso di Mario Penna', description: 'Scritto da Mario Penna.' }]);
  assert.equal(result.presentation.navigation.contact, 'Scrivi a Mario Penna');
  assert.equal(result.presentation.footer.description, 'Il sito di Mario Penna.');
  assert.equal(entry.displayName, ' Mario Penna ', 'Il mapping non deve modificare il documento originale');
});

test('il segnaposto nome funziona nei metadati e non sostituisce parole scritte esplicitamente', () => {
  const result = readHome({ ...home, displayName: 'Mario Penna', title: '{nome} | Progetti', description: 'bickpenna è un alias di {nome}.' });
  assert.equal(result.title, 'Mario Penna | Progetti');
  assert.equal(result.description, 'bickpenna è un alias di Mario Penna.');
  assert.equal(readHome({ title: 'Nome precedente', description: 'Ciao {nome}.' }).displayName, 'Nome precedente');
  assert.equal(readHome({ displayName: null, title: 'Nome precedente', description: 'Ciao {nome}.' }).description, 'Ciao Nome precedente.');
});

test('il nome viene inserito come testo letterale anche con caratteri di sostituzione', () => {
  const result = readHome({ displayName: 'Mario $& Penna', title: '{nome}', description: 'Ciao {nome}.' });
  assert.equal(result.title, 'Mario $& Penna');
  assert.equal(result.description, 'Ciao Mario $& Penna.');
});

test('un nome pubblico vuoto, invalido o ricorsivo non diventa testo del sito', () => {
  for (const displayName of ['', ' ', 12, [], {}, '{nome}', 'Ciao {nome}']) {
    assert.throws(() => readHome({ ...home, displayName }), TypeError);
  }
  assert.throws(() => readHome({ title: '{nome}', description: 'Descrizione' }), /displayName/);
});

test('i documenti precedenti restano leggibili senza contenuti di presentazione', () => {
  assert.equal(readHome({ title: 'A', description: 'B' }).presentation, undefined);
  assert.equal(readHome({ title: 'A', description: 'B', presentation: null }).presentation, undefined);
});

test('la homepage completa normalizza testi, appunti e ordine dei progetti scelti', () => {
  const entry = structuredClone(home);
  entry.presentation.headline = ' Nuovo titolo ';
  entry.presentation.visualNotes = [' Un appunto '];
  entry.presentation.approach = [{ title: ' Un titolo ', description: ' Una descrizione ' }];
  entry.featuredProjectSlugs = [' secondo ', null, 'primo'];
  const result = readHome(entry);
  assert.equal(result.presentation.headline, 'Nuovo titolo');
  assert.deepEqual(result.presentation.visualNotes, ['Un appunto']);
  assert.deepEqual(result.presentation.approach, [{ title: 'Un titolo', description: 'Una descrizione' }]);
  assert.deepEqual(result.featuredProjectSlugs, ['secondo', 'primo']);
  delete entry.featuredProjectSlugs;
  delete entry.presentation.visualNotes;
  entry.presentation.approach = null;
  const empty = readHome(entry);
  assert.deepEqual(empty.featuredProjectSlugs, []);
  assert.deepEqual(empty.presentation.visualNotes, []);
  assert.deepEqual(empty.presentation.approach, []);
});

test('una presentazione parziale o con testi invalidi fallisce senza sostituzioni locali', () => {
  for (const presentation of [false, [], 'testo', {}, { ...home.presentation, projects: null }, { ...home.presentation, navigation: [] }]) {
    assert.throws(() => readHome({ ...home, presentation }), TypeError);
  }
  const paths = [
    ['headline'], ['highlight'], ['eyebrow'], ['annotation'], ['primaryLabel'], ['secondaryLabel'],
    ['navigation', 'projects'], ['navigation', 'about'], ['navigation', 'contact'],
    ['projects', 'eyebrow'], ['projects', 'title'], ['projects', 'introduction'], ['projects', 'emptyTitle'], ['projects', 'emptyDescription'], ['projects', 'detailLabel'],
    ['about', 'eyebrow'], ['about', 'title'], ['about', 'description'],
    ['contact', 'eyebrow'], ['contact', 'title'], ['contact', 'description'], ['contact', 'buttonLabel'],
    ['footer', 'description'], ['footer', 'backToTop'],
  ];
  for (const path of paths) {
    for (const invalid of ['', '  ', undefined, 12]) {
      const entry = structuredClone(home);
      let section = entry.presentation;
      for (const key of path.slice(0, -1)) section = section[key];
      section[path.at(-1)] = invalid;
      assert.throws(() => readHome(entry), TypeError, path.join('.'));
    }
  }
});

test('appunti e riferimenti invalidi non arrivano alla pagina', () => {
  for (const update of [{ visualNotes: 'nota' }, { visualNotes: [12] }, { approach: {} }, { approach: [null] }, { approach: [{ title: 'A', description: '' }] }]) {
    assert.throws(() => readHome({ ...home, presentation: { ...home.presentation, ...update } }), TypeError);
  }
  for (const featuredProjectSlugs of ['primo', ['../invalid'], ['progetto', 'progetto']]) {
    assert.throws(() => readHome({ ...home, featuredProjectSlugs }), TypeError);
  }
});

test('Sanity restituisce tutti i testi editoriali della homepage senza note interne', async () => {
  const expected = structuredClone(home);
  expected.title = 'Titolo CMS';
  expected.description = 'Descrizione CMS';
  expected.presentation.eyebrow = 'Dal CMS';
  expected.presentation.about.title = 'Presentazione dal CMS';
  expected.presentation.contact.buttonLabel = 'Contattami dal CMS';
  expected.presentation.navigation.projects = 'Lavori dal CMS';
  const provider = createSanityProvider({ SANITY_PROJECT_ID: 'bicktest', SANITY_DATASET: 'production' }, () => ({ async fetch(query) {
    assert.equal(query, homeQuery);
    return { ...expected, editorialNotes: 'privato' };
  } }));
  assert.deepEqual(await provider.getHome(), expected);
});
