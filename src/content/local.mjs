import home from './home.json' with { type: 'json' };
import profile from './profile.json' with { type: 'json' };
import projects from './projects.json' with { type: 'json' };
import { readHome } from './home.mjs';
import { readProfile, readProjects, readProjectSlug } from './portfolio.mjs';

export { readHome } from './home.mjs';

/** @param {{home: unknown, profile: unknown, projects: unknown}} content */
export function createLocalProvider(content) {
  return {
    async getHome() {
      return readHome(content.home);
    },
    async getProfile() {
      return readProfile(content.profile);
    },
    async getProjects() {
      return readProjects(content.projects);
    },
    /** @param {string} slug */
    async getProject(slug) {
      const validSlug = readProjectSlug(slug);
      return readProjects(content.projects).find((project) => project.slug === validSlug) ?? null;
    },
  };
}

export const localProvider = createLocalProvider({ home, profile, projects });
