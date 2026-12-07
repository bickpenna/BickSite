import { defaultContentPolicy } from '../../domain/validation.ts';
import type { ContentPolicy } from '../../domain/validation.ts';

/** Vendor defaults belong to the adapter; domain validation has no CMS-specific hosts. */
export const defaultSanityPolicy: ContentPolicy = Object.freeze({
  ...defaultContentPolicy,
  imageHosts: Object.freeze(['cdn.sanity.io']),
});
