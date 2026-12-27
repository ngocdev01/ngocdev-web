import { z } from 'astro/zod';
import { tagKey } from './urls.ts';
import { site } from '../config/site.ts';

const text = z.string().trim().min(1);
const date = z.iso.date();
const link = z.url({ protocol: /^https$/ });
const adjacentImage = z.string().regex(
  /^\.\/[^/\\?#:%\x00-\x1f]+\.(?:avif|gif|jpe?g|png|svg|webp)$/i,
  'Use an adjacent Git image such as ./cover.png',
);

export function schemas<T extends z.ZodType>(image: T) {
  const common = {
    title: text,
    summary: text,
    publishedAt: date,
    updatedAt: date.optional(),
    sample: z.boolean().default(false),
    draft: z.boolean().default(true),
    featured: z.boolean().default(false),
    lang: z.enum(['en', 'vi']).default(site.defaultLanguage),
    tags: z.array(text).default([]).transform(names =>
      names.filter((name, i) => names.findIndex(n => tagKey(n) === tagKey(name)) === i)),
    cover: z.strictObject({
      src: adjacentImage.pipe(image as T & z.ZodType<unknown, string>),
      alt: text,
    }).optional(),
  };
  const blog = z.strictObject(common).refine(data => !data.updatedAt || data.updatedAt >= data.publishedAt,
    { message: 'updatedAt precedes publishedAt', path: ['updatedAt'] });
  const projects = blog.safeExtend({
    preview: z.boolean().default(false),
    linksVerified: z.boolean().default(false),
    repository: link.optional(), demo: link.optional(), category: text.optional(),
  });
  return { blog, projects };
}
