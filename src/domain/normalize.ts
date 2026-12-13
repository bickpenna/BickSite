import type {
  Contact,
  Education,
  Experience,
  Language,
  License,
  PortfolioImage,
  Profile,
  Project,
  ProjectStorySection,
  Resume,
  SkillGroup,
  Social,
} from './models.ts';
import {
  boolean,
  defaultContentPolicy,
  httpsUrl,
  list,
  optional,
  optionalBoolean,
  optionalText,
  optionalUrl,
  period,
  record,
  slug,
  text,
  texts,
  year,
} from './validation.ts';
import type { ContentPolicy } from './validation.ts';
import { normalizeProjectCategory } from './site-settings.ts';

export function normalizeContact(value: unknown, email = false): Contact {
  const entry = record(value, 'contact');
  const result = text(entry.value, 'contact.value');
  if (email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(result))
    throw new TypeError('contact.value: invalid email');
  return { value: result, isPublic: boolean(entry.isPublic, 'contact.isPublic') };
}

export function normalizeSocial(value: unknown, policy: ContentPolicy): Social {
  const entry = record(value, 'social');
  return {
    platform: text(entry.platform, 'social.platform'),
    ...optional('handle', optionalText(entry.handle, 'social.handle')),
    url: httpsUrl(entry.url, policy.linkHosts, 'social.url'),
    ...optional('featured', optionalBoolean(entry.featured, 'social.featured')),
  };
}

export function normalizeProfile(
  value: unknown,
  policy: ContentPolicy = defaultContentPolicy,
): Profile {
  const entry = record(value, 'profile');
  const location = record(entry.location, 'location');
  const contacts = entry.contacts == null ? {} : record(entry.contacts, 'contacts');
  return {
    firstName: text(entry.firstName, 'firstName'),
    lastName: text(entry.lastName, 'lastName'),
    nickname: text(entry.nickname, 'nickname'),
    headline: text(entry.headline, 'headline'),
    shortBio: text(entry.shortBio, 'shortBio'),
    fullBio: texts(entry.fullBio, 'fullBio'),
    ...optional('image', entry.image == null ? undefined : normalizeImage(entry.image, policy)),
    location: {
      city: text(location.city, 'location.city'),
      ...optional('region', optionalText(location.region, 'location.region')),
      ...optional('country', optionalText(location.country, 'location.country')),
    },
    contacts: {
      ...optional(
        'email',
        contacts.email == null ? undefined : normalizeContact(contacts.email, true),
      ),
      ...optional('phone', contacts.phone == null ? undefined : normalizeContact(contacts.phone)),
    },
    socials: list(entry.socials, 'socials').map((item) => normalizeSocial(item, policy)),
    ...optional('contactsTitle', optionalText(entry.contactsTitle, 'contactsTitle')),
  };
}

export function normalizeExperience(value: unknown): Experience {
  const entry = record(value, 'experience');
  return {
    role: text(entry.role, 'experience.role'),
    organization: text(entry.organization, 'experience.organization'),
    ...optional('employmentType', optionalText(entry.employmentType, 'employmentType')),
    ...optional('location', optionalText(entry.location, 'experience.location')),
    ...period(entry),
    ...optional('periodLabel', optionalText(entry.periodLabel, 'periodLabel')),
    ...optional('summary', optionalText(entry.summary, 'experience.summary')),
    highlights: texts(entry.highlights, 'highlights'),
  };
}

export function normalizeEducation(value: unknown): Education {
  const entry = record(value, 'education');
  return {
    institution: text(entry.institution, 'institution'),
    ...optional('department', optionalText(entry.department, 'department')),
    degree: text(entry.degree, 'degree'),
    fieldOfStudy: text(entry.fieldOfStudy, 'fieldOfStudy'),
    ...period(entry),
    ...optional('notes', optionalText(entry.notes, 'education.notes')),
  };
}

export function normalizeSkillGroup(value: unknown): SkillGroup {
  const entry = record(value, 'skillGroup');
  return {
    category: text(entry.category, 'category'),
    items: list(entry.items, 'skillGroup.items').map((value) => {
      const item = record(value, 'skill');
      return {
        name: text(item.name, 'skill.name'),
        ...optional('level', optionalText(item.level, 'skill.level')),
        ...optional('featured', optionalBoolean(item.featured, 'skill.featured')),
      };
    }),
  };
}

export function normalizeLanguage(value: unknown): Language {
  const entry = record(value, 'language');
  return { language: text(entry.language, 'language'), fluency: text(entry.fluency, 'fluency') };
}

export function normalizeLicense(value: unknown): License {
  const entry = record(value, 'license');
  return {
    title: text(entry.title, 'license.title'),
    ...optional('issuer', optionalText(entry.issuer, 'issuer')),
    ...optional('year', year(entry.year, 'license.year')),
    ...optional('notes', optionalText(entry.notes, 'license.notes')),
  };
}

export function normalizeResume(value: unknown): Resume {
  const entry = record(value, 'resume');
  return {
    ...optional('workTitle', optionalText(entry.workTitle, 'workTitle')),
    ...optional('volunteerTitle', optionalText(entry.volunteerTitle, 'volunteerTitle')),
    work: list(entry.work, 'work').map(normalizeExperience),
    volunteer: list(entry.volunteer, 'volunteer').map(normalizeExperience),
    education: list(entry.education, 'education').map(normalizeEducation),
    skillGroups: list(entry.skillGroups, 'skillGroups').map(normalizeSkillGroup),
    languages: list(entry.languages, 'languages').map(normalizeLanguage),
    licenses: list(entry.licenses, 'licenses').map(normalizeLicense),
  };
}

export function normalizeImage(value: unknown, policy: ContentPolicy): PortfolioImage {
  const entry = record(value, 'image');
  return {
    url: httpsUrl(entry.url, policy.imageHosts, 'image.url'),
    alt: text(entry.alt, 'image.alt'),
    ...optional('caption', optionalText(entry.caption, 'image.caption')),
  };
}

export function normalizeProjectStorySection(
  value: unknown,
  policy: ContentPolicy,
): ProjectStorySection {
  const entry = record(value, 'project.story.section');
  return {
    title: text(entry.title, 'project.story.title'),
    paragraphs: texts(entry.paragraphs, 'project.story.paragraphs'),
    images: list(entry.images, 'project.story.images').map((image) =>
      normalizeImage(image, policy),
    ),
  };
}

export function normalizeProject(
  value: unknown,
  policy: ContentPolicy = defaultContentPolicy,
): Project {
  const entry = record(value, 'project');
  const links = entry.links == null ? {} : record(entry.links, 'links');
  const comparison =
    entry.redesignComparison == null ? {} : record(entry.redesignComparison, 'redesignComparison');
  const beforeImage =
    comparison.beforeImage == null ? undefined : normalizeImage(comparison.beforeImage, policy);
  const afterImage =
    comparison.afterImage == null ? undefined : normalizeImage(comparison.afterImage, policy);
  return {
    id: text(entry.id, 'project.id'),
    title: text(entry.title, 'project.title'),
    slug: slug(entry.slug),
    summary: text(entry.summary, 'project.summary'),
    ...optional(
      'category',
      entry.category == null ? undefined : normalizeProjectCategory(entry.category),
    ),
    ...optional(
      'description',
      entry.description == null ? undefined : texts(entry.description, 'description'),
    ),
    ...optional(
      'story',
      entry.story == null
        ? undefined
        : list(entry.story, 'project.story').map((section) =>
            normalizeProjectStorySection(section, policy),
          ),
    ),
    ...optional('role', optionalText(entry.role, 'project.role')),
    ...optional('year', year(entry.year, 'project.year')),
    featured: boolean(entry.featured, 'project.featured'),
    tags: texts(entry.tags, 'tags'),
    stack: texts(entry.stack, 'stack'),
    links: {
      ...optional('liveUrl', optionalUrl(links.liveUrl, policy.linkHosts, 'links.liveUrl')),
      ...optional('repoUrl', optionalUrl(links.repoUrl, policy.linkHosts, 'links.repoUrl')),
      ...optional('demoUrl', optionalUrl(links.demoUrl, policy.linkHosts, 'links.demoUrl')),
    },
    ...optional(
      'redesignComparison',
      beforeImage === undefined && afterImage === undefined
        ? undefined
        : {
            ...optional('beforeImage', beforeImage),
            ...optional('afterImage', afterImage),
          },
    ),
    gallery: list(entry.gallery, 'gallery').map((item) => normalizeImage(item, policy)),
  };
}

export function normalizeProjects(
  value: unknown,
  policy: ContentPolicy = defaultContentPolicy,
): Project[] {
  if (!Array.isArray(value)) throw new TypeError('projects: expected an array');
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return value.map((item) => {
    const project = normalizeProject(item, policy);
    if (ids.has(project.id) || slugs.has(project.slug))
      throw new TypeError('projects: duplicate id or slug');
    ids.add(project.id);
    slugs.add(project.slug);
    return project;
  });
}
