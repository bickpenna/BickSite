import { createClient } from '@sanity/client';
import type { ClientConfig } from '@sanity/client';
import { InMemoryAdapter } from '../adapters/in-memory/InMemoryAdapter.ts';
import { SanityAdapter } from '../adapters/sanity/SanityAdapter.ts';
import type { SanityReader } from '../adapters/sanity/SanityAdapter.ts';
import type { PortfolioRepository } from '../domain/repository.ts';

export interface PortfolioEnvironment {
  DEV?: boolean;
  PORTFOLIO_DEMO?: string;
  PORTFOLIO_SOURCE?: string;
  PORTFOLIO_PREVIEW_DRAFTS?: string;
  PORTFOLIO_LINK_HOSTS?: string;
  SANITY_PROJECT_ID?: string;
  SANITY_DATASET?: string;
  SANITY_API_READ_TOKEN?: string;
}

export function portfolioPreview(environment: PortfolioEnvironment) {
  const demo = environment.DEV === true && environment.PORTFOLIO_DEMO === 'true';
  const draftPreview =
    !demo &&
    environment.DEV === true &&
    environment.PORTFOLIO_SOURCE === 'sanity' &&
    environment.PORTFOLIO_PREVIEW_DRAFTS === 'true';
  return { demo, draftPreview };
}

/** Composition boundary, injectable without a framework or network transport in tests. */
export async function createPortfolioRepository(
  environment: PortfolioEnvironment,
  clientFactory: (config: ClientConfig) => SanityReader = createClient,
): Promise<PortfolioRepository> {
  const { demo, draftPreview } = portfolioPreview(environment);
  if (demo) {
    const { portfolioDemo } = await import('./fixtures/portfolio-demo.ts');
    return new InMemoryAdapter(portfolioDemo);
  }
  const source = environment.PORTFOLIO_SOURCE ?? 'local';
  if (source === 'local') return new InMemoryAdapter();
  if (source !== 'sanity') throw new TypeError('PORTFOLIO_SOURCE deve essere local oppure sanity.');
  const projectId = environment.SANITY_PROJECT_ID;
  const dataset = environment.SANITY_DATASET;
  if (!projectId || !dataset)
    throw new TypeError('Configurare SANITY_PROJECT_ID e SANITY_DATASET per il portfolio.');
  const linkHosts = (environment.PORTFOLIO_LINK_HOSTS ?? '')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);
  const token = environment.SANITY_API_READ_TOKEN || undefined;
  if (draftPreview && !token)
    throw new TypeError('SANITY_API_READ_TOKEN è necessario per l’anteprima locale delle bozze.');
  const client = clientFactory({
    projectId,
    dataset,
    apiVersion: '2026-03-01',
    perspective: draftPreview ? 'drafts' : 'published',
    useCdn: false,
    token,
  });
  return new SanityAdapter(client, { linkHosts, imageHosts: ['cdn.sanity.io'] });
}

const environment: PortfolioEnvironment = import.meta.env ?? {};
export const { demo: isPortfolioDemo, draftPreview: isPortfolioDraftPreview } =
  portfolioPreview(environment);
export function getPortfolioRepository(): Promise<PortfolioRepository> {
  return createPortfolioRepository(environment);
}
