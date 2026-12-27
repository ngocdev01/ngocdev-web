export type Collection = 'blog' | 'projects';

export function entryId(path: string) {
  const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/index\.mdx?$/.exec(path.replaceAll('\\', '/'));
  if (!match) throw new Error('Expected <slug>/index.md or index.mdx: ' + path);
  return match[1];
}

export function validatePaths(paths: string[]) {
  const seen = new Set<string>();
  for (const path of paths) {
    const id = entryId(path);
    if (seen.has(id)) throw new Error('Duplicate entry: ' + id);
    seen.add(id);
  }
}

export const entryUrl = (collection: Collection, id: string) => '/' + collection + '/' + id + '/';
export const tagUrl = (id: string) => '/tags/' + id + '/';

const aliases = new Map([['c#', 'c-sharp'], ['c++', 'cpp']]);
export const tagKey = (name: string) => name.trim().normalize().toLowerCase();

export function tagId(name: string) {
  const key = tagKey(name);
  const id = aliases.get(key) ?? key.normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!id) throw new Error('Add a tag alias for ' + name);
  return id;
}

export function legacyPaths(publishedProjects: string[]) {
  return {
    '/home': '/',
    '/portfolio': '/projects/',
    ...Object.fromEntries(publishedProjects.map(id => ['/portfolio/' + id, entryUrl('projects', id)])),
  };
}
