import { portfolioObjects } from './objects';
import { portfolioProfile } from './profile';
import { portfolioResume } from './resume';
import { portfolioProject } from './project';
import { portfolioProjectCategory } from './category';
import { siteSettingsSchemas } from './site-settings';

export const portfolioSchemas = [
  ...portfolioObjects,
  ...siteSettingsSchemas,
  portfolioProfile,
  portfolioResume,
  portfolioProject,
  portfolioProjectCategory,
];
