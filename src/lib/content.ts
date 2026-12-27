import { getCollection } from 'astro:content';
import { groupTags, neighbors, published } from './policy';
import { legacyPaths, type Collection } from './urls';

declare const __BUILD_TIME__: number;

export async function publicContent() {
  const [blog, projects] = await Promise.all([getCollection('blog'), getCollection('projects')]);
  const visible = {
    blog: published(blog.filter(post => !post.data.sample || import.meta.env.DEV), __BUILD_TIME__),
    projects: published(projects.filter(project => !project.data.sample || import.meta.env.DEV), __BUILD_TIME__),
  };
  const all = published([...visible.blog, ...visible.projects], __BUILD_TIME__);
  return {
    ...visible,
    tags: groupTags(all),
    redirects: legacyPaths(visible.projects.map(project => project.id)),
    find: (collection: Collection, id: string) => visible[collection].find(entry => entry.id === id),
    adjacent: (id: string) => neighbors(visible.blog, id),
  };
}
