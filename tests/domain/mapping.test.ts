import assert from 'node:assert/strict';
import test from 'node:test';
import {
  mapImage,
  mapProfile,
  mapProject,
  mapProjects,
  mapResume,
} from '../../src/adapters/sanity/mapping.ts';
import { normalizeProfile, normalizeProject, normalizeResume } from '../../src/domain/normalize.ts';
import {
  image,
  minimalProfile,
  minimalProject,
  policy,
  profile,
  project,
  rawImage,
  rawProject,
  resume,
} from './fixtures.ts';

test('Sanity profile and resume mapping strips metadata at every level', () => {
  assert.deepEqual(
    mapProfile(
      {
        ...profile,
        _type: 'portfolioProfile',
        _rev: 'revision',
        location: { ...profile.location, _type: 'location' },
      },
      policy,
    ),
    normalizeProfile(profile, policy),
  );
  assert.deepEqual(
    mapResume({
      ...resume,
      _id: 'resume',
      work: resume.work.map((entry) => ({ ...entry, _key: 'internal' })),
    }),
    normalizeResume(resume),
  );
  assert.deepEqual(mapProfile(minimalProfile), normalizeProfile(minimalProfile));
  for (const absent of [null, undefined]) {
    assert.equal(mapProfile(absent), null);
    assert.equal(mapResume(absent), null);
  }
  for (const invalid of [42, [], 'invalid']) {
    assert.throws(() => mapProfile(invalid), TypeError);
    assert.throws(() => mapResume(invalid), TypeError);
  }
});

test('Sanity profile images resolve assets and omit deleted or unresolved references', () => {
  assert.deepEqual(
    mapProfile({ ...minimalProfile, image: rawImage }, policy),
    normalizeProfile({ ...minimalProfile, image }, policy),
  );
  const expected = normalizeProfile(minimalProfile);
  for (const absent of [
    null,
    undefined,
    {},
    { asset: null },
    { asset: { _ref: 'missing' } },
    { asset: { url: null } },
  ]) {
    assert.deepEqual(mapProfile({ ...minimalProfile, image: absent }), expected);
  }
  for (const invalid of [
    42,
    { asset: 42 },
    { asset: { url: image.url }, alt: '' },
    { asset: { url: 'http://cdn.sanity.io/image.png' }, alt: 'Alt' },
  ]) {
    assert.throws(() => mapProfile({ ...minimalProfile, image: invalid }), TypeError);
  }
});

test('Sanity projects resolve images into plain URLs and keep business identity', () => {
  assert.deepEqual(mapProject(rawProject, policy), normalizeProject(project, policy));
  assert.equal(mapProject(rawProject, policy).id, 'independent-identity');
  assert.deepEqual(mapImage(rawImage), { url: image.url, alt: 'Screenshot', caption: 'Caption' });
  assert.deepEqual(mapProjects([rawProject], policy), [normalizeProject(project, policy)]);
  assert.deepEqual(mapProjects([]), []);
  const mapped = mapProject(rawProject, policy);
  const checkKeys = (value: unknown): void => {
    if (value !== null && typeof value === 'object') {
      for (const [key, nested] of Object.entries(value)) {
        assert.equal(key.startsWith('_'), false, `CMS field leaked: ${key}`);
        checkKeys(nested);
      }
    }
  };
  checkKeys(mapped);
});

test('missing images, deleted assets and unresolved image references are omitted safely', () => {
  for (const absent of [
    null,
    undefined,
    {},
    { asset: null },
    { asset: {} },
    { asset: { _type: 'reference', _ref: 'missing' } },
    { asset: { url: null } },
  ])
    assert.equal(mapImage(absent), undefined);
  const expected = normalizeProject(minimalProject);
  for (const gallery of [undefined, null, [], [null, {}, { asset: null }]])
    assert.deepEqual(mapProject({ ...minimalProject, gallery }), expected);
  for (const redesignComparison of [
    undefined,
    null,
    {},
    { beforeImage: { asset: null }, afterImage: null },
  ])
    assert.deepEqual(mapProject({ ...minimalProject, redesignComparison }), expected);
  assert.deepEqual(
    mapProject({ ...minimalProject, gallery: [null, rawImage, { asset: null }] }).gallery,
    [{ url: image.url, alt: 'Screenshot', caption: 'Caption' }],
  );
  assert.deepEqual(
    mapProject({ ...minimalProject, redesignComparison: { beforeImage: rawImage } })
      .redesignComparison,
    { beforeImage: { url: image.url, alt: 'Screenshot', caption: 'Caption' } },
  );
});

test('illustrated sections resolve their own images and keep explanatory text independent of the gallery', () => {
  const value = {
    ...minimalProject,
    story: [
      {
        _key: 'one',
        title: 'The form',
        paragraphs: ['Why this choice'],
        images: [null, rawImage, { asset: { _ref: 'missing' } }],
      },
      { title: 'Architecture' },
    ],
  };
  const result = mapProject(value, policy);
  assert.deepEqual(result.story, [
    {
      title: 'The form',
      paragraphs: ['Why this choice'],
      images: [{ url: image.url, alt: 'Screenshot', caption: 'Caption' }],
    },
    { title: 'Architecture', paragraphs: [], images: [] },
  ]);
  assert.deepEqual(result.gallery, []);
  assert.equal(mapProject({ ...minimalProject, story: null }).story, undefined);
  assert.deepEqual(mapProject({ ...minimalProject, story: [] }).story, []);
  for (const story of [
    {},
    [null],
    [{ title: 'Text', images: {} }],
    [{ title: 'Text', images: [42] }],
  ])
    assert.throws(() => mapProject({ ...minimalProject, story }, policy), TypeError);
});

test('present but invalid assets reject content instead of creating broken images', () => {
  for (const invalid of [
    42,
    [],
    { asset: 42 },
    { asset: { url: 'http://cdn.sanity.io/image.png' }, alt: 'Alt' },
    { asset: { url: image.url } },
    { ...rawImage, alt: '' },
    { ...rawImage, caption: 42 },
  ])
    assert.throws(() => mapImage(invalid), TypeError);
  for (const invalid of [
    null,
    [],
    {},
    { ...minimalProject, gallery: {} },
    { ...minimalProject, gallery: [42] },
    { ...minimalProject, redesignComparison: [] },
    { ...minimalProject, slug: { current: 'project' } },
  ])
    assert.throws(() => mapProject(invalid), TypeError);
  for (const invalid of [null, {}, [null], [rawProject, rawProject]])
    assert.throws(() => mapProjects(invalid, policy), TypeError);
});
