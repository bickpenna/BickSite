import type { Profile, Project, Resume, SiteSettings } from './models.ts';

/** Missing documents return null; invalid data and transport failures reject. */
export interface PortfolioRepository {
  getSiteSettings(): Promise<SiteSettings | null>;
  getProfile(): Promise<Profile | null>;
  getResume(): Promise<Resume | null>;
  /** Preserve editorial order. Each project must have a unique id and slug. */
  getProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
}

export type ContentAdapter = PortfolioRepository;
