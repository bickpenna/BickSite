import { httpsUrl } from '../domain/validation.ts';

export type LinkKind = 'page' | 'section' | 'external';

export interface LinkContext {
  currentUrl: URL;
  siteUrl: URL;
}

/** Treat canonical URLs as internal even while browsing a local preview. */
export function classifyLink(href: string, { currentUrl, siteUrl }: LinkContext): LinkKind {
  const destination = new URL(href, currentUrl);
  const internal =
    destination.origin === currentUrl.origin || destination.origin === siteUrl.origin;
  if (!internal) return 'external';
  if (href.startsWith('#')) return 'section';
  return destination.pathname === currentUrl.pathname &&
    destination.search === currentUrl.search &&
    destination.hash
    ? 'section'
    : 'page';
}

export type InlineLinkPart =
  { type: 'text'; text: string } | { type: 'link'; text: string; href: string };

/** Only inline [label](URL) links: no HTML, images, nesting, titles or executable Markdown. */
export function parseInlineLinks(
  text: string,
  context: LinkContext & { linkHosts: readonly string[] },
): InlineLinkPart[] {
  const parts: InlineLinkPart[] = [];
  const pattern = /(?<![!\\])\[([^\[\]\r\n]+)\]\(([^()\s]+)\)/gu;
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const [source, label, destination] = match;
    if (match.index > end) parts.push({ type: 'text', text: text.slice(end, match.index) });
    const href = editorialHref(destination!, context);
    parts.push(
      href && label!.trim() ? { type: 'link', text: label!, href } : { type: 'text', text: source },
    );
    end = match.index + source.length;
  }
  if (end < text.length) parts.push({ type: 'text', text: text.slice(end) });
  return parts;
}

function editorialHref(
  href: string,
  { siteUrl, linkHosts }: LinkContext & { linkHosts: readonly string[] },
): string | undefined {
  if (/[\s\\\u0000-\u001f\u007f]/u.test(href)) return undefined;
  if (href.startsWith('#') || /^\/(?!\/)/u.test(href)) return href;
  try {
    const url = new URL(httpsUrl(href, [...linkHosts, siteUrl.hostname], 'markdown.link'));
    return url.origin === siteUrl.origin ? `${url.pathname}${url.search}${url.hash}` : url.href;
  } catch {
    return undefined;
  }
}
