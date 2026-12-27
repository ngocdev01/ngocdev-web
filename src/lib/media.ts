import type { ImageMetadata } from 'astro';

type GitCover = { src: ImageMetadata; alt: string };

/** Keep Astro's original source for optimization and its emitted URL for links. */
export function resolveCover(cover?: GitCover, entryPath = 'cover') {
  if (!cover) return undefined;
  const { src: source, alt } = cover;
  if (!source?.src || !(source.width > 0 && source.height > 0)) {
    throw new Error(`Missing or invalid cover image in ${entryPath}`);
  }
  return { source, url: source.src, width: source.width, height: source.height, alt };
}
