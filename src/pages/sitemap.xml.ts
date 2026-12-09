import type { APIRoute } from 'astro';
import { getPortfolioRepository } from '../content/portfolio-repository.ts';
import { publication } from '../config/publication.ts';
import { sitemapXml } from '../presentation/indexing.ts';

export const GET: APIRoute = async ({ site }) => {
  const repository = await getPortfolioRepository();
  const projects = await repository.getProjects();
  return new Response(sitemapXml(site!, projects, publication.staticPaths, !!publication.privacyEmail), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
