import type { Profile, Project, Resume } from './models.ts';

/** Missing documents return null; invalid data and transport failures reject. */
export interface PortfolioRepository {
  getProfile(): Promise<Profile | null>;
  getResume(): Promise<Resume | null>;
  /** Preserve editorial order. Each project must have a unique id and slug. */
  getProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
}

export type ContentAdapter = PortfolioRepository;
