// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

export default defineConfig({
  output: 'static',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  site: process.env.SITE_URL,
  markdown: { shikiConfig: { defaultColor: false, themes: { light: 'catppuccin-latte', dark: 'catppuccin-mocha' } } },
  integrations: [mdx(), ...(process.env.SITE_URL ? [sitemap({ filter: url => !url.endsWith('/search/') })] : [])],
  vite: { define: { __BUILD_TIME__: JSON.stringify(Date.now()) } },
});
