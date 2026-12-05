import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import home from '../src/content/home.json' with { type: 'json' };

const html = load(await readFile('dist/index.html', 'utf8'));
assert.equal(html('html').attr('lang'), 'it');
assert.equal(html('title').text(), home.title);
assert.equal(html('main h1').text(), home.title);
assert.equal(html('main p').text(), home.description);
assert.equal(html('meta[name=description]').attr('content'), home.description);
assert.equal(html('link[rel=canonical]').attr('href'), 'https://bickpenna.github.io/BickSite/');
