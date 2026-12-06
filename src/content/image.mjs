import { readDocument, readText } from './validation.mjs';

/** @param {unknown} value */
export function readImage(value) {
  if (value == null) return null;
  const image = readDocument(value, 'image');
  if (image.asset == null) return null;
  const asset = readDocument(image.asset, 'image.asset');
  const url = new URL(readText(asset.url, 'image.url'));
  const match = /^\/images\/[a-z0-9]+\/[a-z0-9][a-z0-9_-]*\/[a-zA-Z0-9]+-(\d+)x(\d+)\.(?:jpe?g|png|webp|avif|gif|tiff?|pjpg)$/.exec(url.pathname);
  if (url.protocol !== 'https:' || url.hostname !== 'cdn.sanity.io' || url.username || url.password || url.port || url.search || url.hash || !match) {
    throw new TypeError('image.url: è richiesta un’immagine HTTPS del CDN Sanity.');
  }
  const metadata = readDocument(asset.metadata, 'image.metadata');
  const dimensions = readDocument(metadata.dimensions, 'image.dimensions');
  const { width, height } = dimensions;
  if (typeof width !== 'number' || typeof height !== 'number' || !Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0 || width !== Number(match[1]) || height !== Number(match[2])) {
    throw new TypeError('image.dimensions: dimensioni originali non valide.');
  }
  const alt = readText(image.alt, 'image.alt');
  /** @param {number} size */
  const source = (size) => `${url.href}?w=${size}&fit=max&auto=format`;
  const maxWidth = Math.min(width, 960);
  const widths = [...[320, 480, 640].filter((size) => size < maxWidth), maxWidth];
  return {
    src: source(Math.min(width, 640)),
    srcSet: widths.map((size) => `${source(size)} ${size}w`).join(', '),
    width,
    height,
    alt,
  };
}
