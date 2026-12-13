import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyLink, parseInlineLinks } from '../src/presentation/links.ts';

const context = {
  currentUrl: new URL('http://127.0.0.1:4323/cv/'),
  siteUrl: new URL('https://bickpenna.com/'),
  linkHosts: ['github.com', 'example.test'],
};

test('la destinazione distingue pagina, sezione e servizio esterno anche in anteprima', () => {
  for (const href of [
    '/progetti/',
    '/cv/',
    '/cv/?print=1#formazione',
    'https://bickpenna.com/progetti/#project-story',
  ]) {
    assert.equal(classifyLink(href, context), 'page', href);
  }
  for (const href of [
    '#',
    '#formazione',
    '/cv/#formazione',
    'https://bickpenna.com/cv/#formazione',
    'http://127.0.0.1:4323/cv/#formazione',
  ]) {
    assert.equal(classifyLink(href, context), 'section', href);
  }
  for (const href of ['https://github.com/', 'mailto:example@example.test', 'tel:+390000']) {
    assert.equal(classifyLink(href, context), 'external', href);
  }
});

test('i paragrafi mantengono testo e ordine e generano solo link inline autorizzati', () => {
  assert.deepEqual(parseInlineLinks('', context), []);
  assert.deepEqual(parseInlineLinks('Testo <b>letterale</b>', context), [
    { type: 'text', text: 'Testo <b>letterale</b>' },
  ]);
  assert.deepEqual(
    parseInlineLinks('Vedi [CV](/cv/) e [codice](https://github.com/example/repo).', context),
    [
      { type: 'text', text: 'Vedi ' },
      { type: 'link', text: 'CV', href: '/cv/' },
      { type: 'text', text: ' e ' },
      { type: 'link', text: 'codice', href: 'https://github.com/example/repo' },
      { type: 'text', text: '.' },
    ],
  );
  assert.deepEqual(parseInlineLinks('[Qui](#formazione)', context), [
    { type: 'link', text: 'Qui', href: '#formazione' },
  ]);
  assert.deepEqual(
    parseInlineLinks('[CV](https://bickpenna.com/cv/?print=1#formazione)', context),
    [{ type: 'link', text: 'CV', href: '/cv/?print=1#formazione' }],
  );
  assert.deepEqual(
    parseInlineLinks('[Documento](https://example.test/a%28b%29?q=1&n=2)', context),
    [{ type: 'link', text: 'Documento', href: 'https://example.test/a%28b%29?q=1&n=2' }],
  );
});

test('URL non ammessi, sintassi incompleta e immagini restano testo inerte', () => {
  const sources = [
    '[Link](javascript:alert)',
    '[Link](data:text/html,test)',
    '[Link](http://example.test/)',
    '[Link](https://evil.test/)',
    '[Link](https://example.test.evil.test/)',
    '[Link](https://user:pass@example.test/)',
    '[Link](https://example.test:444/)',
    '[Link](//example.test/)',
    '[Link](/\\evil.test/)',
    '[Link](https://)',
    '[Link](mailto:user@example.test)',
    '[Link](../cv/)',
    '[Link](\u0000)',
    '[Link](\u007f)',
    '[   ](/cv/)',
    '[Link](https://example.test/a b)',
    '[Link](/cv/',
    '[Link]',
    '![Immagine](https://example.test/a.png)',
    '\\[Link](/cv/)',
  ];
  for (const source of sources) {
    assert.deepEqual(parseInlineLinks(source, context), [{ type: 'text', text: source }], source);
  }
  assert.equal(
    parseInlineLinks('[Link](https://example.test/)', { ...context, linkHosts: [] })[0].type,
    'text',
  );
});
