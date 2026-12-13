import type { Profile, Project, Resume } from '../../src/domain/models.ts';
import type { ContentPolicy } from '../../src/domain/validation.ts';

/** Synthetic examples only; no CV or production CMS data. */
export const policy: ContentPolicy = {
  linkHosts: ['example.test', 'github.com'],
  imageHosts: ['cdn.sanity.io'],
};
export const image = {
  url: 'https://cdn.sanity.io/images/bicktest/production/example-800x600.png',
  alt: ' Screenshot ',
  caption: ' Caption ',
};
export const rawImage = {
  _type: 'portfolioImage',
  alt: image.alt,
  caption: image.caption,
  asset: { _id: 'image-internal', url: image.url },
};

export const profile: Profile = {
  firstName: ' Example ',
  lastName: ' Person ',
  nickname: ' example ',
  headline: ' Developer ',
  shortBio: ' Short bio ',
  fullBio: [' First paragraph ', ' Second paragraph '],
  location: { city: ' City ', region: ' Region ', country: ' Country ' },
  contacts: {
    email: { value: ' person@example.test ', isPublic: false },
    phone: { value: ' +00 12345 ', isPublic: true },
  },
  socials: [
    {
      platform: ' GitHub ',
      handle: ' example ',
      url: 'https://github.com/example',
      featured: true,
    },
  ],
};

export const resume: Resume = {
  work: [
    {
      role: ' Developer ',
      organization: ' Organization ',
      employmentType: ' Freelance ',
      location: ' Remote ',
      startDate: '2020',
      endDate: '2022-03',
      isCurrent: false,
      periodLabel: ' 2020–2022 ',
      summary: ' Summary ',
      highlights: [' Result '],
    },
  ],
  volunteer: [
    {
      role: ' Volunteer ',
      organization: ' Association ',
      startDate: '2023-01',
      isCurrent: true,
      highlights: [],
    },
  ],
  education: [
    {
      institution: ' University ',
      department: ' Department ',
      degree: ' Degree ',
      fieldOfStudy: ' Computing ',
      startDate: '2016',
      endDate: '2019',
      isCurrent: false,
      notes: ' Notes ',
    },
  ],
  skillGroups: [
    {
      category: ' Languages ',
      items: [{ name: ' TypeScript ', level: ' Advanced ', featured: true }],
    },
  ],
  languages: [{ language: ' Italian ', fluency: ' Native ' }],
  licenses: [{ title: ' Certificate ', issuer: ' Issuer ', year: '2024', notes: ' Notes ' }],
};

export const project: Project = {
  id: ' independent-identity ',
  title: ' Example project ',
  slug: 'example-project',
  summary: ' Summary ',
  description: [' Paragraph one ', ' Paragraph two '],
  role: ' Developer ',
  year: '2024',
  featured: true,
  tags: [' Web '],
  stack: [' TypeScript '],
  links: {
    liveUrl: 'https://example.test/',
    repoUrl: 'https://github.com/example/project',
    demoUrl: 'https://example.test/demo',
  },
  redesignComparison: { beforeImage: image, afterImage: image },
  gallery: [image],
};

export const rawProject = {
  ...project,
  _id: 'cms-identity',
  _type: 'portfolioProject',
  _rev: 'revision',
  slug: project.slug,
  redesignComparison: { beforeImage: rawImage, afterImage: rawImage },
  gallery: [rawImage],
};

export const minimalProfile = {
  firstName: 'A',
  lastName: 'B',
  nickname: 'ab',
  headline: 'Developer',
  shortBio: 'Bio',
  location: { city: 'City' },
  contacts: { email: { value: 'a@example.test' } },
};
export const minimalProject = { id: 'one', title: 'Project', slug: 'project', summary: 'Summary' };
