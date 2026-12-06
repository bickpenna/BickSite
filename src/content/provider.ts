import { selectContentProvider } from './select.mjs';
import type { readProfile, readProject } from './portfolio.mjs';
import type { readHome } from './home.mjs';
import type { readImage } from './image.mjs';

export type ProfileContent = ReturnType<typeof readProfile>;
export type ProjectContent = NonNullable<ReturnType<typeof readProject>>;
export type ImageContent = NonNullable<ReturnType<typeof readImage>>;

export type HomeContent = ReturnType<typeof readHome>;

export interface ContentProvider {
  getHome(): Promise<HomeContent>;
  getProfile(): Promise<ProfileContent>;
  getProjects(): Promise<ProjectContent[]>;
  getProject(slug: string): Promise<ProjectContent | null>;
}

export const contentProvider: ContentProvider = selectContentProvider(import.meta.env ?? process.env);
