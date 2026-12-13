import assert from 'node:assert/strict';
import test from 'node:test';
import type { SanityClient } from '@sanity/client';
import { InMemoryAdapter } from '../../src/adapters/in-memory/InMemoryAdapter.ts';
import { SanityAdapter } from '../../src/adapters/sanity/SanityAdapter.ts';
import type { SanityReader } from '../../src/adapters/sanity/SanityAdapter.ts';
import {
  profileQuery,
  projectQuery,
  projectsQuery,
  resumeQuery,
  siteSettingsQuery,
} from '../../src/adapters/sanity/queries.ts';
import { normalizeProfile, normalizeProject, normalizeResume } from '../../src/domain/normalize.ts';
import type { PortfolioRepository } from '../../src/domain/repository.ts';
import {
  image,
  rawImage,
  minimalProfile,
  minimalProject,
  policy,
  profile,
  project,
  rawProject,
  resume,
} from './fixtures.ts';

// Compile-time contract with the installed SDK; the test suite never creates a network client.
type Assert<T extends true> = T;
type SdkCompatibility = Assert<SanityClient extends SanityReader ? true : false>;

function clientForData(): SanityReader {
  return {
    async fetch(query, params) {
      if (query === siteSettingsQuery) return null;
      if (query === profileQuery) return profile;
      if (query === resumeQuery) return resume;
      if (query === projectsQuery) return [rawProject];
      assert.equal(query, projectQuery);
      return params?.slug === project.slug ? [rawProject] : [];
    },
  };
}

const factories: [string, () => PortfolioRepository][] = [
  ['InMemoryAdapter', () => new InMemoryAdapter({ profile, resume, projects: [project] }, policy)],
  ['SanityAdapter', () => new SanityAdapter(clientForData(), policy)],
];

for (const [name, create] of factories) {
  test(`${name} satisfies the shared repository contract`, async () => {
    const adapter = create();
    assert.equal(await adapter.getSiteSettings(), null);
    assert.deepEqual(await adapter.getProfile(), normalizeProfile(profile, policy));
    assert.deepEqual(await adapter.getResume(), normalizeResume(resume));
    assert.deepEqual(await adapter.getProjects(), [normalizeProject(project, policy)]);
    assert.deepEqual(
      await adapter.getProject(' example-project '),
      normalizeProject(project, policy),
    );
    assert.equal(await adapter.getProject('missing'), null);
    await assert.rejects(() => adapter.getProject('../invalid'), /slug/);
  });

  test(`${name} returns snapshots isolated from consumer mutations`, async () => {
    const adapter = create();
    const firstProfile = await adapter.getProfile();
    const firstResume = await adapter.getResume();
    const firstProjects = await adapter.getProjects();
    const firstProject = await adapter.getProject(project.slug);
    assert.ok(firstProfile && firstResume && firstProject && firstProjects[0]);
    assert.ok(firstProfile.contacts.email);
    firstProfile.contacts.email.value = 'changed@example.test';
    firstProfile.fullBio.push('changed');
    firstResume.work[0]!.highlights.push('changed');
    firstProjects[0].gallery[0]!.alt = 'changed';
    firstProjects.pop();
    firstProject.links.liveUrl = 'https://evil.test';
    assert.deepEqual(await adapter.getProfile(), normalizeProfile(profile, policy));
    assert.deepEqual(await adapter.getResume(), normalizeResume(resume));
    assert.deepEqual(await adapter.getProjects(), [normalizeProject(project, policy)]);
    assert.deepEqual(await adapter.getProject(project.slug), normalizeProject(project, policy));
  });
}

test('both adapters expose the same optional profile image without CMS fields or shared mutations', async () => {
  const profileWithImage = { ...profile, image };
  const adapters = [
    new InMemoryAdapter({ profile: profileWithImage }, policy),
    new SanityAdapter({ fetch: async () => ({ ...profile, image: rawImage }) }, policy),
  ];
  for (const adapter of adapters) {
    const first = await adapter.getProfile();
    assert.ok(first?.image);
    assert.deepEqual(first, normalizeProfile(profileWithImage, policy));
    first.image.alt = 'Changed by consumer';
    assert.deepEqual(await adapter.getProfile(), normalizeProfile(profileWithImage, policy));
  }
  assert.match(profileQuery, /image\{alt, caption, asset->\{url\}\}/);
});

test('InMemoryAdapter handles absent data and rejects invalid fixtures', async () => {
  const adapter = new InMemoryAdapter();
  assert.equal(await adapter.getProfile(), null);
  assert.equal(await adapter.getResume(), null);
  assert.deepEqual(await adapter.getProjects(), []);
  assert.equal(await adapter.getProject('missing'), null);
  assert.equal(await new InMemoryAdapter({ profile: null, resume: null }).getProfile(), null);
  const minimal = new InMemoryAdapter({
    profile: normalizeProfile(minimalProfile),
    resume: normalizeResume({}),
    projects: [normalizeProject(minimalProject)],
  });
  assert.deepEqual(await minimal.getProjects(), [normalizeProject(minimalProject)]);
  assert.throws(
    () =>
      new InMemoryAdapter({
        projects: [normalizeProject(minimalProject), normalizeProject(minimalProject)],
      }),
    /duplicate/,
  );
  assert.throws(
    () => new InMemoryAdapter({ profile: { ...profile, firstName: '' } }, policy),
    /firstName/,
  );
  assert.throws(
    () =>
      new InMemoryAdapter({
        resume: { ...resume, work: [{ ...resume.work[0]!, isCurrent: true }] },
      }),
    /endDate/,
  );
});

test('InMemoryAdapter detaches constructor input as well as output', async () => {
  const input = structuredClone({ profile, resume, projects: [project] });
  const adapter = new InMemoryAdapter(input, policy);
  input.profile.location.city = 'changed';
  input.resume.languages[0]!.fluency = 'changed';
  input.projects[0]!.stack.push('changed');
  assert.deepEqual(await adapter.getProfile(), normalizeProfile(profile, policy));
  assert.deepEqual(await adapter.getResume(), normalizeResume(resume));
  assert.deepEqual(await adapter.getProjects(), [normalizeProject(project, policy)]);
});

test('SanityAdapter uses distinct queries and parameterizes validated slug input', async () => {
  const requests: { query: string; params: Record<string, unknown> | undefined }[] = [];
  const reader = clientForData();
  const adapter = new SanityAdapter(
    {
      async fetch(query, params) {
        requests.push({ query, params });
        return reader.fetch(query, params);
      },
    },
    policy,
  );
  await adapter.getProfile();
  await adapter.getResume();
  await adapter.getProjects();
  await adapter.getProject(project.slug);
  assert.deepEqual(requests, [
    { query: profileQuery, params: undefined },
    { query: resumeQuery, params: undefined },
    { query: projectsQuery, params: undefined },
    { query: projectQuery, params: { slug: project.slug } },
  ]);
  await assert.rejects(() => adapter.getProject('a" || true'), /slug/);
  assert.equal(requests.length, 4);
  assert.match(projectsQuery, /asset->/);
  assert.match(projectsQuery, /order\(order asc, title asc, id asc\)/);
  for (const query of [profileQuery, resumeQuery, projectsQuery, projectQuery])
    assert.doesNotMatch(query, /\{\s*\.\.\.|_rev|_ref/);
});

test('SanityAdapter handles missing singletons, empty projects and the default policy', async () => {
  const adapter = new SanityAdapter({
    async fetch(query) {
      return query === profileQuery || query === resumeQuery ? null : [];
    },
  });
  assert.equal(await adapter.getProfile(), null);
  assert.equal(await adapter.getResume(), null);
  assert.deepEqual(await adapter.getProjects(), []);
  assert.equal(await adapter.getProject('missing'), null);
});

test('SanityAdapter propagates transport errors, can recover and never falls back to fixtures', async () => {
  const failure = new Error('offline');
  let offline = true;
  const adapter = new SanityAdapter({
    async fetch() {
      if (offline) throw failure;
      return [];
    },
  });
  for (const call of [
    () => adapter.getProfile(),
    () => adapter.getResume(),
    () => adapter.getProjects(),
    () => adapter.getProject('project'),
  ])
    await assert.rejects(call, (error) => error === failure);
  offline = false;
  assert.deepEqual(await adapter.getProjects(), []);
});

test('SanityAdapter rejects malformed responses and ambiguous detail lookups', async () => {
  const invalid = new SanityAdapter({ fetch: async () => 42 });
  await assert.rejects(() => invalid.getProfile(), TypeError);
  await assert.rejects(() => invalid.getResume(), TypeError);
  await assert.rejects(() => invalid.getProjects(), TypeError);
  await assert.rejects(() => invalid.getProject('project'), TypeError);
  const duplicate = new SanityAdapter({
    fetch: async () => [minimalProject, { ...minimalProject, id: 'two' }],
  });
  await assert.rejects(() => duplicate.getProject('project'), /duplicate/);
  const inconsistent = new SanityAdapter({ fetch: async () => [minimalProject] });
  await assert.rejects(() => inconsistent.getProject('different'), /inconsistent/);
});

test('SanityAdapter snapshots URL policy to prevent changes after construction', async () => {
  const mutablePolicy = structuredClone(policy);
  const adapter = new SanityAdapter(clientForData(), mutablePolicy);
  mutablePolicy.linkHosts = [];
  mutablePolicy.imageHosts = [];
  assert.deepEqual(await adapter.getProjects(), [normalizeProject(project, policy)]);
});

test('illustrated story sections obey the same repository contract and isolate returned snapshots', async () => {
  const story = [{ title: 'The interface', paragraphs: ['A design choice'], images: [image] }];
  const normalized = normalizeProject({ ...minimalProject, story }, policy);
  const offline: PortfolioRepository = new InMemoryAdapter({ projects: [normalized] }, policy);
  const online: PortfolioRepository = new SanityAdapter(
    {
      async fetch() {
        return [{ ...minimalProject, story: [{ ...story[0], images: [rawImage] }] }];
      },
    },
    policy,
  );
  for (const repository of [offline, online]) {
    const first = await repository.getProjects();
    assert.deepEqual(first[0]?.story, normalized.story);
    first[0]!.story![0]!.paragraphs[0] = 'Changed locally';
    first[0]!.story![0]!.images[0]!.alt = 'Changed alt';
    const second = await repository.getProjects();
    assert.deepEqual(second[0]?.story, normalized.story);
  }
});
