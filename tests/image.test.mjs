import assert from 'node:assert/strict';
import test from 'node:test';
import { readImage } from '../src/content/image.mjs';

const url = 'https://cdn.sanity.io/images/bicktest/production/demo-1200x800.jpg';
const image = { alt: ' Un’immagine scelta ', asset: { url, metadata: { dimensions: { width: 1200, height: 800 } } } };

test('nessuna immagine selezionata o riferimento non disponibile restituisce null senza sostituzioni', () => {
  for (const value of [undefined, null, {}, { asset: null }, { alt: 'Immagine da scegliere' }]) {
    assert.equal(readImage(value), null);
  }
});

test('l’immagine Sanity conserva proporzioni e testo alternativo e genera sorgenti responsive limitate', () => {
  assert.deepEqual(readImage(image), {
    alt: 'Un’immagine scelta', width: 1200, height: 800,
    src: `${url}?w=640&fit=max&auto=format`,
    srcSet: [320, 480, 640, 960].map((width) => `${url}?w=${width}&fit=max&auto=format ${width}w`).join(', '),
  });
  for (const width of [1, 200, 320, 480, 640, 800, 960]) {
    const result = readImage({ alt: 'A', asset: { url: `https://cdn.sanity.io/images/bicktest/production/demo-${width}x100.png`, metadata: { dimensions: { width, height: 100 } } } });
    const sources = result.srcSet.split(', ');
    const sizes = sources.map((source) => Number(source.match(/ (\d+)w$/)[1]));
    assert.equal(new Set(sizes).size, sizes.length);
    assert.equal(sizes.at(-1), width);
    assert(sizes.every((size) => size <= width));
    assert.equal(result.src, `https://cdn.sanity.io/images/bicktest/production/demo-${width}x100.png?w=${Math.min(width, 640)}&fit=max&auto=format`);
  }
});

test('URL esterni, credenziali, protocolli e percorsi non ammessi vengono rifiutati', () => {
  for (const unsafeUrl of [
    '', 'not a URL', 'http://cdn.sanity.io/images/bicktest/production/demo-1200x800.jpg',
    'https://example.com/image.jpg', 'https://cdn.sanity.io.example.com/images/bicktest/production/demo-1200x800.jpg',
    'https://user:password@cdn.sanity.io/images/bicktest/production/demo-1200x800.jpg',
    'https://cdn.sanity.io:444/images/bicktest/production/demo-1200x800.jpg',
    'javascript:alert(1)', 'data:image/png;base64,AAA', '//cdn.sanity.io/images/bicktest/production/demo-1200x800.jpg',
    'https://cdn.sanity.io/files/bicktest/production/file.pdf',
    'https://cdn.sanity.io/images/bicktest/production/demo-1200x800.svg', `${url}?w=999999`, `${url}#image`,
  ]) {
    assert.throws(() => readImage({ ...image, asset: { ...image.asset, url: unsafeUrl } }), TypeError, unsafeUrl);
  }
});

test('un’immagine selezionata richiede testo alternativo e dimensioni originali coerenti', () => {
  for (const alt of [undefined, null, '', '  ', 12]) assert.throws(() => readImage({ ...image, alt }), TypeError);
  for (const asset of [false, [], {}, { url }, { url, metadata: {} }, { url, metadata: { dimensions: [] } }]) {
    assert.throws(() => readImage({ ...image, asset }), TypeError);
  }
  for (const invalid of [-1, 0, 0.1, '1200', undefined, Infinity, Number.MAX_SAFE_INTEGER + 1, 400]) {
    assert.throws(() => readImage({ ...image, asset: { ...image.asset, metadata: { dimensions: { width: invalid, height: 800 } } } }), TypeError);
    assert.throws(() => readImage({ ...image, asset: { ...image.asset, metadata: { dimensions: { width: 1200, height: invalid } } } }), TypeError);
  }
  for (const value of [false, [], 'image']) assert.throws(() => readImage(value), TypeError);
});
