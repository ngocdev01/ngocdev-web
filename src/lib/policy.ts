import { tagId, tagKey } from './urls.ts';

type Item = {
  id: string;
  data: { draft: boolean; publishedAt: string; tags: string[] };
};

export function published<T extends Item>(items: T[], now: number) {
  return items.filter(({ data }) => !data.draft && Date.parse(data.publishedAt) <= now)
    .sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt) ||
      a.id.localeCompare(b.id, 'en'));
}

export function groupTags<T extends Item>(items: T[]) {
  const tags = new Map<string, { name: string; entries: T[] }>();
  for (const item of items) {
    for (const name of item.data.tags) {
      const id = tagId(name);
      const group = tags.get(id) ?? { name, entries: [] };
      if (tagKey(group.name) !== tagKey(name)) {
        throw new Error('Tag collision: ' + group.name + ' / ' + name);
      }
      group.entries.push(item);
      tags.set(id, group);
    }
  }
  return tags;
}

export function neighbors<T extends Item>(posts: T[], id: string) {
  const i = posts.findIndex(post => post.id === id);
  return i < 0 ? undefined : { previous: posts[i + 1], next: posts[i - 1] };
}
