import { publicContent } from './content';
import { galleryProjects } from './projects';
import { groupTags } from './policy';

export async function discover() {
  const { blog, projects } = await publicContent();
  const entries = [...blog, ...await galleryProjects(projects)].sort((a,b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt));
  return { entries, tags:groupTags(entries) };
}
