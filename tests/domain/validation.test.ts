import assert from 'node:assert/strict';
import test from 'node:test';
import {
  boolean,
  defaultContentPolicy,
  httpsUrl,
  list,
  optional,
  optionalBoolean,
  optionalText,
  optionalUrl,
  partialDate,
  period,
  record,
  slug,
  text,
  texts,
  year,
} from '../../src/domain/validation.ts';

test('objects, required text and lists reject invalid values without coercion', () => {
  assert.deepEqual(record({}, 'field'), {});
  assert.equal(text(' value ', 'field'), 'value');
  for (const invalid of [null, undefined, [], 42, true, 'text'])
    assert.throws(() => record(invalid, 'field'), /field/);
  for (const invalid of [null, undefined, 0, {}, '', '  '])
    assert.throws(() => text(invalid, 'field'), /field/);
  for (const empty of [null, undefined]) {
    assert.deepEqual(list(empty, 'field'), []);
    assert.equal(optionalText(empty, 'field'), undefined);
  }
  assert.equal(optionalText(' ', 'field'), undefined);
  assert.equal(optionalText(' value ', 'field'), 'value');
  assert.throws(() => optionalText(12, 'field'), /field/);
  assert.deepEqual(texts([' a ', 'b'], 'field'), ['a', 'b']);
  assert.deepEqual(texts([], 'field'), []);
  assert.throws(() => list({}, 'field'), /field/);
  assert.throws(() => texts([null], 'field'), /field/);
  assert.deepEqual(optional('value', undefined), {});
  assert.deepEqual(optional('value', false), { value: false });
});

test('booleans default safely and preserve explicit false', () => {
  for (const absent of [null, undefined]) {
    assert.equal(boolean(absent, 'field'), false);
    assert.equal(optionalBoolean(absent, 'field'), undefined);
  }
  for (const value of [true, false]) {
    assert.equal(boolean(value, 'field'), value);
    assert.equal(optionalBoolean(value, 'field'), value);
  }
  for (const invalid of ['false', 0, 1, {}])
    assert.throws(() => boolean(invalid, 'field'), /field/);
});

test('partial dates and years preserve precision and enforce month and year boundaries', () => {
  for (const value of ['0001', '9999', '2020', '2020-01', '2020-12'])
    assert.equal(partialDate(value, 'date'), value);
  for (const value of [undefined, null, '', '  '])
    assert.equal(partialDate(value, 'date'), undefined);
  for (const value of [
    '0000',
    '0000-01',
    '2020-00',
    '2020-13',
    '2020-1',
    '20',
    '10000',
    '2020-02-01',
    2020,
  ])
    assert.throws(() => partialDate(value, 'date'), /date/);
  assert.equal(year(' 2024 ', 'year'), '2024');
  assert.equal(year(undefined, 'year'), undefined);
  assert.throws(() => year('2024-01', 'year'), /year/);
});

test('periods allow missing dates, recurring labels and overlapping partial dates', () => {
  assert.deepEqual(period({}), { isCurrent: false });
  assert.deepEqual(period({ startDate: null, endDate: '', isCurrent: null }), { isCurrent: false });
  assert.deepEqual(period({ endDate: '2024' }), { endDate: '2024', isCurrent: false });
  assert.deepEqual(period({ startDate: '2024', isCurrent: true }), {
    startDate: '2024',
    isCurrent: true,
  });
  for (const [startDate, endDate] of [
    ['2024-12', '2024'],
    ['2024', '2024-01'],
    ['2024-01', '2024-01'],
    ['2023-12', '2024-01'],
  ]) {
    assert.deepEqual(period({ startDate, endDate }), { startDate, endDate, isCurrent: false });
  }
  for (const entry of [
    { startDate: '2025', endDate: '2024' },
    { startDate: '2024-12', endDate: '2024-11' },
    { endDate: '2024', isCurrent: true },
  ])
    assert.throws(() => period(entry), /endDate/);
});

test('slugs are safe path segments and are normalized before querying', () => {
  assert.equal(slug(' a-1 '), 'a-1');
  for (const value of ['', '../secret', 'a/b', 'A', '-a', 'a-', 'a--b', 'a?x=1', '$slug', null])
    assert.throws(() => slug(value), /slug/);
});

test('URLs use HTTPS, exact allowlisted hosts and no embedded credentials', () => {
  const hosts = ['example.test'];
  assert.equal(
    httpsUrl(' HTTPS://EXAMPLE.TEST/path?q=1#section ', hosts, 'url'),
    'https://example.test/path?q=1#section',
  );
  for (const value of [
    'http://example.test',
    'javascript:alert(1)',
    '//example.test',
    'https:example.test',
    'https://',
    'https://example.test:444/',
    'https://user@example.test',
    'https://user:pass@example.test',
    'https://example.test.evil.test',
    'https://sub.example.test',
    'https://evil.test',
    'https://example.test\\@evil.test',
    'https://example.test/with space',
  ])
    assert.throws(() => httpsUrl(value, hosts, 'url'), TypeError);
  assert.throws(() => httpsUrl('https://example.test', [], 'url'), /url/);
  for (const value of [undefined, null, ''])
    assert.equal(optionalUrl(value, hosts, 'url'), undefined);
  assert.equal(optionalUrl('https://example.test', hosts, 'url'), 'https://example.test/');
  assert.deepEqual(defaultContentPolicy.linkHosts, []);
  assert.deepEqual(defaultContentPolicy.imageHosts, []);
  assert.equal(Object.isFrozen(defaultContentPolicy.imageHosts), true);
});
