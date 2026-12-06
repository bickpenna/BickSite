import { localProvider } from './local.mjs';
import { createSanityProvider } from './sanity.mjs';

/** @param {Record<string, string | undefined>} environment */
export function selectContentProvider(environment) {
  const source = environment.CONTENT_SOURCE ?? 'local';
  if (source === 'local') return localProvider;
  if (source === 'sanity') return createSanityProvider(environment);
  throw new TypeError('CONTENT_SOURCE deve essere local oppure sanity.');
}
