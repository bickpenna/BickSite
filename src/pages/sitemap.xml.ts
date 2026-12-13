import type { APIRoute } from 'astro';
import { getPortfolioRepository } from '../content/portfolio-repository.ts';
import { publication } from '../config/publication.ts';
import { sitemapXml } from '../presentation/indexing.ts';

export const GET: APIRoute = async ({ site }) => {
  const repository = await getPortfolioRepository();
  const projects = await repository.getProjects();
  const settings = await repository.getSiteSettings();
  const paths = publication.staticPaths.filter(
    (path) => path !== 'licenze/' || settings?.licenses?.sections.length,
  );
  return new Response(
    sitemapXml(
      site!,
      projects,
      paths,
      !!settings?.privacyEmail && !!settings.privacy?.sections.length,
    ),
    {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    },
  );
};
