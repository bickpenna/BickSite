import assert from 'node:assert/strict';
import test from 'node:test';
import { contentProvider } from '../src/content/provider.ts';
import { readHome } from '../src/content/local.mjs';
import home from '../src/content/home.json' with { type: 'json' };

test('il provider restituisce il contenuto locale secondo il contratto della homepage', async () => {
  assert.deepEqual(await contentProvider.getHome(), home);
});

test('il mapping normalizza gli spazi e conserva i testi di un carattere', () => {
  assert.deepEqual(readHome({ title: ' A ', description: ' B ' }), { title: 'A', description: 'B' });
});

test('un titolo o una descrizione vuoti, mancanti o di tipo errato bloccano la build', () => {
  for (const entry of [null, undefined, [], 'invalid', 12, {}, { title: 12 }, { title: '  ' }, { title: 'A' }, { title: 'A', description: '' }]) {
    assert.throws(() => readHome(entry), TypeError);
  }
});
