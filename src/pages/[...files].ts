import type { APIRoute } from 'astro';
import rss from '@astrojs/rss';
import { site } from '../config/site';
import { publicContent } from '../lib/content';
import { entryUrl } from '../lib/urls';

export function getStaticPaths() {
  const files = ['_redirects'];
  if (import.meta.env.SITE) files.push('rss.xml');
  return files.map(files => ({ params: { files } }));
}

export const GET: APIRoute = async ({params, site: origin}) => {
  const { blog, redirects } = await publicContent();
  if (params.files === '_redirects') {
    return new Response(Object.entries(redirects)
      .map(([from,to]) => from + ' ' + to + ' 301').join('\n') + '\n');
  }
  if (!origin) throw new Error('Configure SITE_URL before generating RSS.');
  return rss({
    title: site.name,
    description: 'Articles about game development by NgocDev',
    site: origin,
    items: blog.map(({id,data}) => ({
      title: data.title,
      description: data.summary,
      pubDate: new Date(data.publishedAt),
      categories: data.tags,
      link: entryUrl('blog',id),
    })),
  });
};
