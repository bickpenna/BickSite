import { localProvider } from './local.mjs';

export interface HomeContent {
  title: string;
  description: string;
}

export interface ContentProvider {
  getHome(): Promise<HomeContent>;
}

export const contentProvider: ContentProvider = localProvider;
