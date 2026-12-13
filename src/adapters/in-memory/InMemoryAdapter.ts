import type { PortfolioData, Profile, Project, Resume } from '../../domain/models.ts';
import type { ContentAdapter } from '../../domain/repository.ts';
import { normalizeProfile, normalizeProjects, normalizeResume } from '../../domain/normalize.ts';
import { defaultContentPolicy, slug } from '../../domain/validation.ts';
import type { ContentPolicy } from '../../domain/validation.ts';
import { normalizeSiteSettings } from '../../domain/site-settings.ts';
import type { SiteSettings } from '../../domain/models.ts';

/** Validates once, then returns detached snapshots. No fixture is bundled in production. */
export class InMemoryAdapter implements ContentAdapter {
  private readonly siteSettings: SiteSettings | null;
  private readonly profile: Profile | null;
  private readonly resume: Resume | null;
  private readonly projects: Project[];

  constructor(data: PortfolioData = {}, policy: ContentPolicy = defaultContentPolicy) {
    this.siteSettings =
      data.siteSettings == null ? null : normalizeSiteSettings(data.siteSettings, policy);
    this.profile = data.profile == null ? null : normalizeProfile(data.profile, policy);
    this.resume = data.resume == null ? null : normalizeResume(data.resume);
    this.projects = normalizeProjects(data.projects ?? [], policy);
  }

  async getProfile(): Promise<Profile | null> {
    return structuredClone(this.profile);
  }
  async getSiteSettings(): Promise<SiteSettings | null> {
    return structuredClone(this.siteSettings);
  }
  async getResume(): Promise<Resume | null> {
    return structuredClone(this.resume);
  }
  async getProjects(): Promise<Project[]> {
    return structuredClone(this.projects);
  }
  async getProject(value: string): Promise<Project | null> {
    const requestedSlug = slug(value);
    return structuredClone(this.projects.find((project) => project.slug === requestedSlug) ?? null);
  }
}
