import { readdirSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { schemas } from './lib/schema';
import { entryId, validatePaths, type Collection } from './lib/urls';

function loader(name: Collection) {
  const base = './src/content/' + name;
  validatePaths(readdirSync(base, { recursive: true, encoding: "utf8" }).filter(p => /\.mdx?$/i.test(p)));
  // Exclude sample sources before Astro imports their assets for production.
  const pattern = ['**/*.{md,mdx}'];
  if (process.env.NODE_ENV === 'production' && !process.env.NGOCDEV_FIXTURES) {
    pattern.push('!sample-*/**');
  }
  return glob({ base, pattern, generateId: ({ entry }) => entryId(entry) });
}

export const collections = {
  blog: defineCollection({ loader: loader('blog'), schema: ({ image }) => schemas(image()).blog }),
  projects: defineCollection({ loader: loader('projects'), schema: ({ image }) => schemas(image()).projects }),
};
