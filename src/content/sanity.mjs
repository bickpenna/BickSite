import { createClient } from '@sanity/client';
import { readHome } from './home.mjs';
import { readProfile, readProject, readProjects, readProjectSlug } from './portfolio.mjs';

export const homeQuery = '*[_type == "home" && _id == "home"][0]{displayName, title, description, heroImage{alt, asset->{url, metadata{dimensions{width, height}}}}, presentation{eyebrow, headline, highlight, annotation, primaryLabel, secondaryLabel, navigation{projects, about, contact}, visualNotes, projects{eyebrow, title, introduction, emptyTitle, emptyDescription, detailLabel}, about{eyebrow, title, description}, approach[]{title, description}, contact{eyebrow, title, description, buttonLabel}, footer{description, backToTop}}, "featuredProjectSlugs": featuredProjects[]->slug.current}';
export const profileQuery = '*[_type == "profile" && _id == "profile"][0]{name, headline, biography, location, contactEmail, contactPhone, experiences[]{role, organization, category, startDate, endDate, periodLabel, description}, education[]{qualification, institution, startDate, endDate, periodLabel, description}, skills, languages, drivingLicenses, interests, declarations, "projectSlugs": projects[]->slug.current}';
const projectFields = '{title, "slug": slug.current, summary, role, technologies, "body": pt::text(caseStudy), order}';
export const projectsQuery = `*[_type == "project"]${projectFields}`;
export const projectQuery = `*[_type == "project" && slug.current == $slug][0]${projectFields}`;

/** @param {Record<string, string | undefined>} environment */
export function readSanityConfig(environment) {
  const projectId = environment.SANITY_PROJECT_ID;
  const dataset = environment.SANITY_DATASET;
  if (!projectId || !/^[a-z0-9]+$/.test(projectId)) {
    throw new TypeError('SANITY_PROJECT_ID è obbligatorio e deve essere un ID Sanity valido.');
  }
  if (!dataset || !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)) {
    throw new TypeError('SANITY_DATASET è obbligatorio e deve essere un nome di dataset valido.');
  }
  return {
    projectId,
    dataset,
    apiVersion: '2026-03-01',
    perspective: /** @type {const} */ ('published'),
    useCdn: false,
    token: environment.SANITY_API_READ_TOKEN || undefined,
  };
}

/**
 * @param {Record<string, string | undefined>} environment
 * @param {(config: import('@sanity/client').ClientConfig) => { fetch(query: string, params?: Record<string, unknown>): Promise<unknown> }} clientFactory
 */
export function createSanityProvider(environment, clientFactory = createClient) {
  const client = clientFactory(readSanityConfig(environment));
  return {
    async getHome() {
      return readHome(await client.fetch(homeQuery));
    },
    async getProfile() {
      return readProfile(await client.fetch(profileQuery));
    },
    async getProjects() {
      return readProjects(await client.fetch(projectsQuery));
    },
    /** @param {string} slug */
    async getProject(slug) {
      const validSlug = readProjectSlug(slug);
      return readProject(await client.fetch(projectQuery, { slug: validSlug }));
    },
  };
}
