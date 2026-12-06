import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import home from '../src/content/home.json' with { type: 'json' };

const html = load(await readFile('dist/index.html', 'utf8'));
assert.equal(html('html').attr('lang'), 'it');
const title = html('title').text();
const description = html('meta[name=description]').attr('content');
assert(title.trim().length > 0, 'Titolo mancante');
assert(description?.trim().length > 0, 'Descrizione mancante');
assert.equal(html('main h1').text(), title);
assert.equal(html('main p').text(), description);
if ((process.env.CONTENT_SOURCE ?? 'local') === 'local') {
  assert.equal(title, home.title);
  assert.equal(description, home.description);
}
assert.equal(html('link[rel=canonical]').attr('href'), 'https://bickpenna.github.io/BickSite/');
