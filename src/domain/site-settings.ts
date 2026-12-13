import type { Favicon, InformationPage, ProjectCategory, SiteSettings } from './models.ts';
import {
  defaultContentPolicy,
  httpsUrl,
  list,
  optional,
  optionalText,
  record,
  slug,
  text,
  texts,
} from './validation.ts';
import type { ContentPolicy } from './validation.ts';

const legalHosts = [
  'github.com',
  'docs.github.com',
  'assoe.it',
  'www.sanity.io',
  'www.garanteprivacy.it',
  'policies.google.com',
];
const licensePaths = [
  '/licenses/bicksite-MIT.txt',
  '/fonts/permanentmarker-LICENSE.txt',
  '/fonts/truculenta-LICENSE.txt',
  '/fonts/splinesansmono-LICENSE.txt',
];

export function categoryColor(value: unknown): string {
  const color = text(value, 'category.color');
  if (!/^#[\da-f]{6}$/i.test(color))
    throw new TypeError('category.color: expected a six-digit hex color');
  return color.toLowerCase();
}

export function normalizeProjectCategory(value: unknown): ProjectCategory {
  const entry = record(value, 'category');
  return {
    id: slug(entry.id),
    title: text(entry.title, 'category.title'),
    color: categoryColor(entry.color),
  };
}

export function informationLink(value: unknown): string {
  const href = text(value, 'information.link');
  return licensePaths.includes(href) ? href : httpsUrl(href, legalHosts, 'information.link');
}

export function normalizeInformationPage(value: unknown): InformationPage {
  const entry = record(value, 'information');
  const ids = new Set<string>(['contenuto', 'inizio', 'image-viewer-title']);
  return {
    title: text(entry.title, 'information.title'),
    description: text(entry.description, 'information.description'),
    sections: list(entry.sections, 'information.sections').map((value) => {
      const section = record(value, 'information.section');
      const id = slug(section.id);
      for (const elementId of [id, `${id}-title`]) {
        if (ids.has(elementId)) throw new TypeError('information.sections: duplicate id');
        ids.add(elementId);
      }
      return {
        id,
        title: text(section.title, 'information.section.title'),
        paragraphs: texts(section.paragraphs, 'information.paragraphs'),
        links: list(section.links, 'information.links').map((value) => {
          const link = record(value, 'information.link');
          return {
            label: text(link.label, 'information.link.label'),
            href: informationLink(link.href),
          };
        }),
      };
    }),
  };
}

export function normalizeFavicon(value: unknown, policy: ContentPolicy): Favicon {
  const entry = record(value, 'favicon');
  const mimeType = entry.mimeType;
  if (mimeType !== 'image/png' && mimeType !== 'image/svg+xml')
    throw new TypeError('favicon.mimeType: expected PNG or SVG');
  return { url: httpsUrl(entry.url, policy.imageHosts, 'favicon.url'), mimeType };
}

export function normalizeSiteSettings(
  value: unknown,
  policy: ContentPolicy = defaultContentPolicy,
): SiteSettings {
  const entry = record(value, 'siteSettings');
  const email = optionalText(entry.privacyEmail, 'privacyEmail');
  if (email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))
    throw new TypeError('privacyEmail: invalid email');
  return {
    ...optional(
      'favicon',
      entry.favicon == null ? undefined : normalizeFavicon(entry.favicon, policy),
    ),
    ...optional('legalUpdated', optionalText(entry.legalUpdated, 'legalUpdated')),
    ...optional('privacyEmail', email),
    ...optional(
      'privacy',
      entry.privacy == null ? undefined : normalizeInformationPage(entry.privacy),
    ),
    ...optional(
      'licenses',
      entry.licenses == null ? undefined : normalizeInformationPage(entry.licenses),
    ),
  };
}
