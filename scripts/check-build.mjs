import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import home from '../src/content/home.json' with { type: 'json' };
import profile from '../src/content/profile.json' with { type: 'json' };
import { readHome } from '../src/content/home.mjs';

const html = load(await readFile('dist/index.html', 'utf8'));
assert.equal(html('html').attr('lang'), 'it');
const title = html('title').text();
const description = html('meta[name=description]').attr('content');
assert(title.trim().length > 0, 'Titolo mancante');
assert(description?.trim().length > 0, 'Descrizione mancante');
assert.equal(html('main h1').length, 1, 'La pagina deve avere un solo titolo principale');
assert(html('main h1').text().trim().length > 0, 'Titolo principale mancante');
assert.equal(html('[data-home-description]').text(), description);
if ((process.env.CONTENT_SOURCE ?? 'local') === 'local') {
  const expected = readHome(home);
  assert.equal(title, expected.title);
  assert.equal(description, expected.description);
  assert.equal(html('header .brand').text(), `${expected.displayName}*`);
  assert.equal(html('footer .brand').text(), `${expected.displayName}*`);
  assert.equal(html('.sketch-code').text(), `<${expected.displayName} />`);
  assert.equal(html('main h1').text(), `${expected.presentation.headline}${expected.presentation.highlight}`);
  assert.equal(html('.empty-projects h3').text(), expected.presentation.projects.emptyTitle);
  assert.equal(html('.project-card').length, 0);
  assert.equal(html('.contact-email').text(), profile.contactEmail);
  assert.equal(html('.hero-image img').length, 0, 'Non è prevista un’immagine iniziale nei dati locali');
}
assert.equal(html('.pen-sketch').length, 0, 'La penna predefinita deve essere rimossa');
assert.equal(html('link[rel=canonical]').attr('href'), 'https://bickpenna.github.io/BickSite/');
for (const link of html('a[href^="#"]').toArray()) {
  const id = html(link).attr('href').slice(1);
  assert(html('[id]').toArray().some((element) => html(element).attr('id') === id), `Destinazione interna mancante: ${id}`);
}
assert.equal(html('script[src^="https://"], link[href^="https://fonts."]').length, 0, 'Risorse di terze parti inattese');
