import type { PortfolioImage, Project, ProjectStorySection } from '../../domain/models.ts';
import {
  normalizeImage,
  normalizeProfile,
  normalizeProject,
  normalizeProjects,
  normalizeProjectStorySection,
  normalizeResume,
} from '../../domain/normalize.ts';
import { list, record } from '../../domain/validation.ts';
import type { ContentPolicy } from '../../domain/validation.ts';
import { defaultSanityPolicy } from './policy.ts';
import { normalizeSiteSettings } from '../../domain/site-settings.ts';

export function mapSiteSettings(value: unknown, policy: ContentPolicy = defaultSanityPolicy) {
  if (value == null) return null;
  const entry = record(value, 'siteSettings');
  const image = entry.favicon == null ? undefined : record(entry.favicon, 'favicon');
  const asset = image?.asset == null ? undefined : record(image.asset, 'favicon.asset');
  return normalizeSiteSettings(
    {
      ...entry,
      favicon: asset?.url == null ? undefined : { url: asset.url, mimeType: asset.mimeType },
    },
    policy,
  );
}

export function mapProfile(value: unknown, policy: ContentPolicy = defaultSanityPolicy) {
  if (value == null) return null;
  const entry = record(value, 'profile');
  return normalizeProfile({ ...entry, image: mapImage(entry.image, policy) }, policy);
}

export function mapResume(value: unknown) {
  return value == null ? null : normalizeResume(value);
}

/** Missing/deleted assets are omitted; present but invalid assets reject the document. */
export function mapImage(
  value: unknown,
  policy: ContentPolicy = defaultSanityPolicy,
): PortfolioImage | undefined {
  if (value == null) return undefined;
  const image = record(value, 'image');
  if (image.asset == null) return undefined;
  const asset = record(image.asset, 'image.asset');
  // An unresolved reference has no URL and must never reach a consumer.
  if (asset.url == null) return undefined;
  return normalizeImage({ url: asset.url, alt: image.alt, caption: image.caption }, policy);
}

export function mapProjectStorySection(
  value: unknown,
  policy: ContentPolicy = defaultSanityPolicy,
): ProjectStorySection {
  const entry = record(value, 'project.story.section');
  return normalizeProjectStorySection(
    {
      ...entry,
      images: list(entry.images, 'project.story.images')
        .map((item) => mapImage(item, policy))
        .filter((item) => item !== undefined),
    },
    policy,
  );
}

export function mapProject(value: unknown, policy: ContentPolicy = defaultSanityPolicy): Project {
  const entry = record(value, 'project');
  const comparison =
    entry.redesignComparison == null ? {} : record(entry.redesignComparison, 'redesignComparison');
  const gallery = entry.gallery == null ? [] : entry.gallery;
  if (!Array.isArray(gallery)) throw new TypeError('gallery: expected an array');
  // Do not spread entry into the result: only the domain normalizer creates public fields.
  const normalized = {
    ...entry,
    story:
      entry.story == null
        ? undefined
        : list(entry.story, 'project.story').map((section) =>
            mapProjectStorySection(section, policy),
          ),
    redesignComparison: {
      beforeImage: mapImage(comparison.beforeImage, policy),
      afterImage: mapImage(comparison.afterImage, policy),
    },
    gallery: gallery.map((item) => mapImage(item, policy)).filter((item) => item !== undefined),
  };
  return normalizeProject(normalized, policy);
}

export function mapProjects(
  value: unknown,
  policy: ContentPolicy = defaultSanityPolicy,
): Project[] {
  if (!Array.isArray(value)) throw new TypeError('projects: expected an array');
  return normalizeProjects(
    value.map((item) => mapProject(item, policy)),
    policy,
  );
}
