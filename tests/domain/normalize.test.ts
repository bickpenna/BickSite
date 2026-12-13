import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeContact,
  normalizeEducation,
  normalizeExperience,
  normalizeImage,
  normalizeLanguage,
  normalizeLicense,
  normalizeProfile,
  normalizeProject,
  normalizeProjects,
  normalizeResume,
  normalizeSkillGroup,
  normalizeSocial,
} from '../../src/domain/normalize.ts';
import {
  image,
  minimalProfile,
  minimalProject,
  policy,
  profile,
  project,
  resume,
} from './fixtures.ts';

test('profile normalization selects domain fields and preserves contact visibility', () => {
  const result = normalizeProfile(
    { ...profile, _id: 'private', _rev: 'private', _type: 'profile', unknown: 'discard' },
    policy,
  );
  assert.deepEqual(result, {
    firstName: 'Example',
    lastName: 'Person',
    nickname: 'example',
    headline: 'Developer',
    shortBio: 'Short bio',
    fullBio: ['First paragraph', 'Second paragraph'],
    location: { city: 'City', region: 'Region', country: 'Country' },
    contacts: {
      email: { value: 'person@example.test', isPublic: false },
      phone: { value: '+00 12345', isPublic: true },
    },
    socials: [
      { platform: 'GitHub', handle: 'example', url: 'https://github.com/example', featured: true },
    ],
  });
});

test('minimal profile supplies empty collections and omits optional fields', () => {
  const expected = {
    ...minimalProfile,
    contacts: { email: { value: 'a@example.test', isPublic: false } },
    fullBio: [],
    socials: [],
  };
  assert.deepEqual(normalizeProfile(minimalProfile), expected);
  assert.deepEqual(
    normalizeProfile({
      ...minimalProfile,
      fullBio: null,
      socials: null,
      location: { city: 'City', region: '', country: null },
      contacts: { ...minimalProfile.contacts, phone: null },
    }),
    expected,
  );
  assert.deepEqual(
    normalizeSocial(
      { platform: 'Site', url: 'https://example.test', featured: false, handle: null },
      policy,
    ),
    { platform: 'Site', url: 'https://example.test/', featured: false },
  );
});

test('contacts and profile required fields reject malformed input', () => {
  assert.deepEqual(normalizeContact({ value: ' phone ' }), { value: 'phone', isPublic: false });
  for (const value of ['a@example', 'a@@example.test', 'a@.test', 'a@b..test', 'a@b.test\nx'])
    assert.throws(() => normalizeContact({ value }, true), /email/);
  for (const value of [
    null,
    [],
    {},
    { ...minimalProfile, firstName: '' },
    { ...minimalProfile, location: null },
    { ...minimalProfile, contacts: [] },
    { ...minimalProfile, socials: [null] },
  ])
    assert.throws(() => normalizeProfile(value), TypeError);
  assert.throws(() => normalizeProfile(profile), /social.url/);
});

test('a profile can omit all personal contacts without introducing placeholder values', () => {
  for (const contacts of [undefined, null, {}, { email: null, phone: null }]) {
    assert.deepEqual(normalizeProfile({ ...minimalProfile, contacts }).contacts, {});
  }
  assert.throws(
    () => normalizeProfile({ ...minimalProfile, contacts: { email: { value: 'invalid' } } }),
    /email/,
  );
});

test('profile images are optional, normalized and validated independently from CMS data', () => {
  const expected = normalizeProfile(minimalProfile);
  for (const absent of [null, undefined])
    assert.deepEqual(normalizeProfile({ ...minimalProfile, image: absent }), expected);
  assert.deepEqual(
    normalizeProfile(
      { ...minimalProfile, image: { ...image, _type: 'image', asset: { _ref: 'internal' } } },
      policy,
    ).image,
    { url: image.url, alt: 'Screenshot', caption: 'Caption' },
  );
  for (const invalid of [
    { url: image.url, alt: '' },
    { url: 'http://cdn.sanity.io/image.png', alt: 'Alt' },
    { url: 'https://unlisted.test/image.png', alt: 'Alt' },
    {},
  ]) {
    assert.throws(() => normalizeProfile({ ...minimalProfile, image: invalid }, policy), TypeError);
  }
});

test('resume normalizes all sections and keeps editorial array order', () => {
  const result = normalizeResume(resume);
  assert.deepEqual(result, {
    work: [
      {
        role: 'Developer',
        organization: 'Organization',
        employmentType: 'Freelance',
        location: 'Remote',
        startDate: '2020',
        endDate: '2022-03',
        isCurrent: false,
        periodLabel: '2020–2022',
        summary: 'Summary',
        highlights: ['Result'],
      },
    ],
    volunteer: [
      {
        role: 'Volunteer',
        organization: 'Association',
        startDate: '2023-01',
        isCurrent: true,
        highlights: [],
      },
    ],
    education: [
      {
        institution: 'University',
        department: 'Department',
        degree: 'Degree',
        fieldOfStudy: 'Computing',
        startDate: '2016',
        endDate: '2019',
        isCurrent: false,
        notes: 'Notes',
      },
    ],
    skillGroups: [
      { category: 'Languages', items: [{ name: 'TypeScript', level: 'Advanced', featured: true }] },
    ],
    languages: [{ language: 'Italian', fluency: 'Native' }],
    licenses: [{ title: 'Certificate', issuer: 'Issuer', year: '2024', notes: 'Notes' }],
  });
  assert.deepEqual(
    normalizeResume({
      ...resume,
      languages: [
        { language: 'B', fluency: 'B2' },
        { language: 'A', fluency: 'A1' },
      ],
    }).languages.map((entry) => entry.language),
    ['B', 'A'],
  );
});

test('resume sections, optional values and recurring experiences may be absent', () => {
  const empty = {
    work: [],
    volunteer: [],
    education: [],
    skillGroups: [],
    languages: [],
    licenses: [],
  };
  assert.deepEqual(normalizeResume({}), empty);
  assert.deepEqual(
    normalizeResume({
      work: null,
      volunteer: null,
      education: null,
      skillGroups: null,
      languages: null,
      licenses: null,
    }),
    empty,
  );
  assert.deepEqual(
    normalizeExperience({ role: 'A', organization: 'B', periodLabel: ' Recurring ' }),
    { role: 'A', organization: 'B', isCurrent: false, periodLabel: 'Recurring', highlights: [] },
  );
  assert.deepEqual(normalizeEducation({ institution: 'A', degree: 'B', fieldOfStudy: 'C' }), {
    institution: 'A',
    degree: 'B',
    fieldOfStudy: 'C',
    isCurrent: false,
  });
  assert.deepEqual(normalizeSkillGroup({ category: 'Empty' }), { category: 'Empty', items: [] });
  assert.deepEqual(
    normalizeSkillGroup({
      category: 'Minimal',
      items: [{ name: 'A' }, { name: 'B', featured: false }],
    }),
    { category: 'Minimal', items: [{ name: 'A' }, { name: 'B', featured: false }] },
  );
  assert.deepEqual(normalizeLicense({ title: 'B', issuer: '', notes: null }), { title: 'B' });
});

test('invalid resume sections fail instead of silently dropping content', () => {
  for (const value of [
    null,
    [],
    { work: {} },
    { volunteer: [null] },
    { education: [{}] },
    { skillGroups: [{ category: 'A', items: [null] }] },
    { languages: [{ language: 'A' }] },
    { licenses: [{ title: 'A', year: '2024-01' }] },
  ])
    assert.throws(() => normalizeResume(value), TypeError);
  assert.throws(() => normalizeLanguage({ language: 'A', fluency: '' }), /fluency/);
  assert.throws(
    () => normalizeExperience({ role: 'A', organization: 'B', startDate: '2024-13' }),
    /startDate/,
  );
  assert.throws(
    () =>
      normalizeEducation({
        institution: 'A',
        degree: 'B',
        fieldOfStudy: 'C',
        startDate: '2025',
        endDate: '2024',
      }),
    /endDate/,
  );
});

test('projects normalize all fields, images and independent stable identifiers', () => {
  const result = normalizeProject(
    { ...project, _id: 'cms-id', _rev: 'rev', _type: 'project' },
    policy,
  );
  const normalizedImage = { url: image.url, alt: 'Screenshot', caption: 'Caption' };
  assert.deepEqual(result, {
    id: 'independent-identity',
    title: 'Example project',
    slug: 'example-project',
    summary: 'Summary',
    description: ['Paragraph one', 'Paragraph two'],
    role: 'Developer',
    year: '2024',
    featured: true,
    tags: ['Web'],
    stack: ['TypeScript'],
    links: project.links,
    redesignComparison: { beforeImage: normalizedImage, afterImage: normalizedImage },
    gallery: [normalizedImage],
  });
  assert.deepEqual(normalizeImage({ url: image.url, alt: 'Alt', caption: '' }, policy), {
    url: image.url,
    alt: 'Alt',
  });
});

test('minimal projects omit optional values and supply collections and links', () => {
  const expected = {
    ...minimalProject,
    featured: false,
    tags: [],
    stack: [],
    links: {},
    gallery: [],
  };
  assert.deepEqual(normalizeProject(minimalProject), expected);
  assert.deepEqual(
    normalizeProject({
      ...minimalProject,
      description: null,
      links: null,
      tags: null,
      stack: null,
      gallery: null,
      redesignComparison: null,
    }),
    expected,
  );
  assert.deepEqual(
    normalizeProject({ ...minimalProject, description: [], links: {}, redesignComparison: {} }),
    { ...expected, description: [] },
  );
  for (const key of ['beforeImage', 'afterImage']) {
    assert.deepEqual(
      normalizeProject({ ...minimalProject, redesignComparison: { [key]: image } }, policy)
        .redesignComparison,
      { [key]: { ...image, alt: 'Screenshot', caption: 'Caption' } },
    );
  }
});

test('illustrated project sections retain their order, paragraphs and images without CMS metadata', () => {
  const section = {
    title: ' Content model ',
    paragraphs: [' First ', 'Second'],
    images: [image],
    _key: 'cms-key',
    _type: 'section',
  };
  const result = normalizeProject(
    { ...minimalProject, story: [section, { title: 'Architecture' }] },
    policy,
  );
  assert.deepEqual(result.story, [
    {
      title: 'Content model',
      paragraphs: ['First', 'Second'],
      images: [{ url: image.url, alt: 'Screenshot', caption: 'Caption' }],
    },
    { title: 'Architecture', paragraphs: [], images: [] },
  ]);
  assert.deepEqual(normalizeProject({ ...minimalProject, story: [] }).story, []);
  assert.equal(normalizeProject({ ...minimalProject, story: null }).story, undefined);
  for (const story of [
    {},
    [null],
    [{ title: '' }],
    [{ title: 'Title', paragraphs: [42] }],
    [{ title: 'Title', images: [null] }],
  ])
    assert.throws(() => normalizeProject({ ...minimalProject, story }, policy), TypeError);
});

test('domain image validation is independent of the CMS and requires an explicit host policy', () => {
  const externalImage = { url: 'https://media.example.test/photo.png', alt: 'Photo' };
  const input = { ...minimalProject, gallery: [externalImage] };
  assert.throws(() => normalizeProject(input), /image.url/);
  assert.deepEqual(
    normalizeProject(input, { linkHosts: [], imageHosts: ['media.example.test'] }).gallery,
    [externalImage],
  );
});

test('project normalization rejects invalid data, unsafe URLs and duplicate identities', () => {
  for (const value of [
    null,
    {},
    { ...minimalProject, id: '' },
    { ...minimalProject, slug: '../x' },
    { ...minimalProject, links: [] },
    { ...minimalProject, description: [null] },
    { ...minimalProject, featured: 'false' },
    { ...minimalProject, redesignComparison: [] },
    { ...minimalProject, gallery: [null] },
    { ...minimalProject, links: { demoUrl: 'https://unlisted.test' } },
  ])
    assert.throws(() => normalizeProject(value), TypeError);
  assert.throws(() => normalizeImage({ ...image, alt: '' }, policy), /alt/);
  assert.throws(() => normalizeImage({ ...image, url: 'javascript:alert(1)' }, policy), /url/);
  assert.deepEqual(normalizeProjects([]), []);
  assert.deepEqual(
    normalizeProjects([minimalProject, { ...minimalProject, id: 'two', slug: 'second' }]).map(
      (item) => item.slug,
    ),
    ['project', 'second'],
  );
  for (const value of [
    null,
    {},
    [null],
    [minimalProject, minimalProject],
    [minimalProject, { ...minimalProject, slug: 'different' }],
    [minimalProject, { ...minimalProject, id: 'different' }],
  ])
    assert.throws(() => normalizeProjects(value), TypeError);
});
