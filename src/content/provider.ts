import { selectContentProvider } from './select.mjs';
import type { readProfile, readProject } from './portfolio.mjs';

export type ProfileContent = ReturnType<typeof readProfile>;
export type ProjectContent = NonNullable<ReturnType<typeof readProject>>;

export interface HomeContent {
  title: string;
  description: string;
}

export interface ContentProvider {
  getHome(): Promise<HomeContent>;
  getProfile(): Promise<ProfileContent>;
  getProjects(): Promise<ProjectContent[]>;
  getProject(slug: string): Promise<ProjectContent | null>;
}

export const contentProvider: ContentProvider = selectContentProvider(import.meta.env ?? process.env);
