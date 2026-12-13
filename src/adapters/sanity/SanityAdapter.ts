import type { ContentAdapter } from '../../domain/repository.ts';
import type { Profile, Project, Resume } from '../../domain/models.ts';
import { slug } from '../../domain/validation.ts';
import type { ContentPolicy } from '../../domain/validation.ts';
import { mapProfile, mapProjects, mapResume, mapSiteSettings } from './mapping.ts';
import {
  profileQuery,
  projectQuery,
  projectsQuery,
  resumeQuery,
  siteSettingsQuery,
} from './queries.ts';
import { defaultSanityPolicy } from './policy.ts';

/** Structural subset of @sanity/client, injectable without importing the SDK or Astro. */
export interface SanityReader {
  fetch(query: string, params?: Record<string, unknown>): Promise<unknown>;
}

export class SanityAdapter implements ContentAdapter {
  private readonly client: SanityReader;
  private readonly policy: ContentPolicy;

  constructor(client: SanityReader, policy: ContentPolicy = defaultSanityPolicy) {
    this.client = client;
    this.policy = structuredClone(policy);
  }

  async getProfile(): Promise<Profile | null> {
    return mapProfile(await this.client.fetch(profileQuery), this.policy);
  }

  async getSiteSettings() {
    const data = await this.client.fetch(siteSettingsQuery);
    return mapSiteSettings(data, this.policy);
  }

  async getResume(): Promise<Resume | null> {
    return mapResume(await this.client.fetch(resumeQuery));
  }

  async getProjects(): Promise<Project[]> {
    return mapProjects(await this.client.fetch(projectsQuery), this.policy);
  }

  async getProject(value: string): Promise<Project | null> {
    const requestedSlug = slug(value);
    const projects = mapProjects(
      await this.client.fetch(projectQuery, { slug: requestedSlug }),
      this.policy,
    );
    if (projects.some((project) => project.slug !== requestedSlug))
      throw new TypeError('slug: inconsistent CMS lookup result');
    return projects[0] ?? null;
  }
}
