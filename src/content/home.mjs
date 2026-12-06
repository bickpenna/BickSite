import { readDocument, readText, readList } from './validation.mjs';
import { readProjectSlug } from './portfolio.mjs';
import { readImage } from './image.mjs';

/** @param {unknown} value @param {string} field @param {string} displayName */
function readCopy(value, field, displayName) {
  return readText(value, field).replaceAll('{nome}', () => displayName);
}

/**
 * @template {string} Key
 * @param {unknown} value
 * @param {Key[]} fields
 * @param {string} displayName
 * @returns {Record<Key, string>}
 */
function readSection(value, fields, displayName) {
  const section = readDocument(value, 'presentation');
  return /** @type {Record<Key, string>} */ (Object.fromEntries(fields.map((field) => [field, readCopy(section[field], field, displayName)])));
}

/** @param {unknown} value @param {string} displayName */
function readPresentation(value, displayName) {
  const entry = readDocument(value, 'presentation');
  return {
    ...readSection(entry, ['eyebrow', 'headline', 'highlight', 'annotation', 'primaryLabel', 'secondaryLabel'], displayName),
    navigation: readSection(entry.navigation, ['projects', 'about', 'contact'], displayName),
    visualNotes: readList(entry.visualNotes, 'visualNotes').map((note) => readCopy(note, 'visualNote', displayName)),
    projects: readSection(entry.projects, ['eyebrow', 'title', 'introduction', 'emptyTitle', 'emptyDescription', 'detailLabel'], displayName),
    about: readSection(entry.about, ['eyebrow', 'title', 'description'], displayName),
    approach: readList(entry.approach, 'approach').map((note) => readSection(note, ['title', 'description'], displayName)),
    contact: readSection(entry.contact, ['eyebrow', 'title', 'description', 'buttonLabel'], displayName),
    footer: readSection(entry.footer, ['description', 'backToTop'], displayName),
  };
}

/** @param {unknown} value */
export function readHome(value) {
  const entry = readDocument(value, 'home');
  const title = readText(entry.title, 'title');
  const displayName = readText(entry.displayName ?? title, 'displayName');
  if (displayName.includes('{nome}')) throw new TypeError('displayName: indicare un nome, senza segnaposto.');
  const image = readImage(entry.heroImage);
  const heroImage = image && { ...image, alt: readCopy(image.alt, 'image.alt', displayName) };
  const metadata = { displayName, title: readCopy(title, 'title', displayName), description: readCopy(entry.description, 'description', displayName), heroImage };
  // Existing homepage documents keep working until their presentation is filled in.
  if (entry.presentation == null) return { ...metadata, presentation: undefined, featuredProjectSlugs: [] };
  const featuredProjectSlugs = readList(entry.featuredProjectSlugs, 'featuredProjectSlugs').filter((slug) => slug != null).map(readProjectSlug);
  if (new Set(featuredProjectSlugs).size !== featuredProjectSlugs.length) throw new TypeError('featuredProjectSlugs: progetto duplicato.');
  return { ...metadata, presentation: readPresentation(entry.presentation, displayName), featuredProjectSlugs };
}
