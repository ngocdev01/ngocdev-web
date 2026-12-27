import { cpSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, relative, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';

// Inspect emitted HTML after Astro has finished writing optimized files.
export function checkImages(html, dist) {
  const privateFiles = new Set();
  const publicFiles = new Set();
  for (const [, visible, entry, body] of html.matchAll(/<article data-id="[^"]+" data-public="(true|false)" data-entry="([^"]+)">([\s\S]*?)<\/article>/g)) {
    for (const [, src] of body.matchAll(/<img\b[^>]*?\ssrc="([^"]*)"/gi)) {
      if (/^(?:https?:|data:|\/\/)/i.test(src)) continue;
      const path = decodeURIComponent(src.split(/[?#]/)[0]).replace(/^\//, '');
      const file = resolve(dist, path);
      const name = relative(dist, file);
      if (isAbsolute(name) || name.startsWith('..') || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`Missing image in ${entry}: ${src}`);
      }
      (visible === 'true' ? publicFiles : privateFiles).add(name);
    }
  }
  return [...privateFiles].filter(name => !publicFiles.has(name));
}

export function preview(fixtures = false) {
  const root = mkdtempSync(resolve('.system-test-'));
  try {
    for (const file of ['src/content', 'src/lib', 'src/config', 'src/content.config.ts', 'astro.config.mjs', 'tsconfig.json']) {
      cpSync(file, resolve(root, file), { recursive: true });
    }
    mkdirSync(resolve(root, 'src/pages'));
    cpSync('tests/fixtures/preview.astro.txt', resolve(root, 'src/pages/index.astro'));
    if (fixtures) {
      for (const collection of ['blog', 'projects']) {
        const dir = resolve(root, 'src/content', collection, 'test-git-image');
        mkdirSync(dir);
        writeFileSync(resolve(dir, 'sample.png'), Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'));
        writeFileSync(resolve(dir, 'index.md'), `---
title: Image fixture
summary: Reuse the cover in the body
publishedAt: "2024-01-01"
cover:
  src: ./sample.png
  alt: Git cover
---
![Git body](./sample.png)
`);
      }
      const fixture = 'tests/fixtures/code-block-test.mdx';
      const code = statSync(fixture, { throwIfNoEntry: false })
        ? readFileSync(fixture, 'utf8').replace(/^---[\s\S]*?\n---/, '')
        : ['```ts', 'const value: number = 1;', '```'].join('\n');
      for (const [id, body] of [['test-markdown', '## Sample Markdown'], ['test-code', code]]) {
        const dir = resolve(root, 'src/content/blog', id);
        mkdirSync(dir);
        const ext = id === 'test-code' ? 'mdx' : 'md';
        writeFileSync(resolve(dir, 'index.' + ext),
          '---\ntitle: ' + id + '\nsummary: Example\npublishedAt: "2024-01-01"\n---\n' + body);
      }
    }
    execFileSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: root, stdio: 'inherit', env: { ...process.env, NGOCDEV_FIXTURES: '1' },
    });
    const page = resolve(root, 'dist/index.html');
    const html = readFileSync(page, 'utf8').replaceAll('/_astro/', './_astro/');
    const privateFiles = checkImages(html, resolve(root, 'dist'));
    if (fixtures) {
      mkdirSync('.astro', { recursive: true });
      writeFileSync('.astro/private-images.json', JSON.stringify(privateFiles));
    } else {
      writeFileSync(page, html);
      console.log('Local draft preview:', pathToFileURL(page).href);
    }
    return html;
  } finally {
    if (fixtures) rmSync(root, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) preview();
