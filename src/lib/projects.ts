import { getCollection, type CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projects'>;

// Preview only explicitly selected drafts, without exposing them to public feeds or tags.
export async function galleryProjects(published: Project[]) {
  const previews = import.meta.env.DEV
    ? await getCollection('projects', ({ data }) => data.draft && data.preview)
    : [];
  return [...previews, ...published].sort((a, b) =>
    Number(b.data.featured) - Number(a.data.featured) ||
    b.data.publishedAt.localeCompare(a.data.publishedAt) || a.id.localeCompare(b.id));
}
