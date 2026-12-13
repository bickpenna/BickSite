import type { Project } from '../domain/models.ts';

/** Projects are already validated by PortfolioRepository; URL encodes their path. */
export function sitemapXml(
  site: URL,
  projects: readonly Project[],
  paths: readonly string[],
  privacyReady: boolean,
): string {
  const staticPaths = paths.filter((path) => path !== 'privacy/' || privacyReady);
  const locations = [...staticPaths, ...projects.map((project) => `progetti/${project.slug}/`)];
  const urls = locations
    .map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`)
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`;
}
