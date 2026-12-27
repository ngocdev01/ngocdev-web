import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'astro/zod';
import { schemas } from '../src/lib/schema.ts';
import { resolveCover } from '../src/lib/media.ts';
import { entryId, validatePaths, legacyPaths, tagId } from '../src/lib/urls.ts';
import { published, groupTags, neighbors } from '../src/lib/policy.ts';

const { blog, projects: project } = schemas(z.string());
const base = { title: 'Bài viết', summary: 'Tóm tắt', publishedAt: '2024-02-29' };

test('Git covers are adjacent files with meaningful alt text', () => {
  for (const schema of [blog, project]) {
    for (const src of ['../a.png', './dir/a.png', './..\\a.png', '/a.png', './%2f.png', './a.txt', 'https://example.org/a.png']) {
      assert.throws(() => schema.parse({ ...base, cover: { src, alt: 'Example' } }));
    }
    assert.throws(() => schema.parse({ ...base, cover: { src: './a.png', alt: ' ' } }));
  }
});

test('resolver preserves metadata and reports missing images', () => {
  assert.equal(resolveCover(), undefined);
  assert.throws(() => resolveCover({ src: './missing.png' }, 'blog/example/index.md'), /blog\/example/);
  const source = { src: '/_astro/img.webp', width: 20, height: 10, format: 'webp' };
  assert.deepEqual(resolveCover({ src: source, alt: 'Screenshot' }),
    { source, url: source.src, width: 20, height: 10, alt: 'Screenshot' });
});
const item = (id, overrides = {}) => ({ id, data: blog.parse({ ...base, draft: false, ...overrides }) });

test('strict dates, cover metadata and project-only links', () => {
  for (const invalid of [{ publishedAt: '2025-02-29' }, { updatedAt: '2020-01-01' },
    { cover: { src: 'x' } }, { cover: { alt: 'x' } }, { summary: ' ' }, { lang: 'fr' }]) {
    assert.throws(() => blog.parse({ ...base, ...invalid }));
  }
  assert.throws(() => project.parse({ ...base, demo: 'http://example.org' }));
  assert.throws(() => blog.parse({ ...base, repository: 'https://example.org' }));
  assert.equal(blog.parse(base).draft, true);
});

test('stable IDs and legacy destinations', () => {
  assert.equal(entryId('tank-tank-tank/index.mdx'), 'tank-tank-tank');
  assert.throws(() => validatePaths(['one/index.md', 'one/index.mdx']));
  assert.throws(() => entryId('Bad Slug/index.md'));
  assert.equal(legacyPaths(['game'])['/portfolio/game'], '/projects/game/');
});

test('UTC boundary, drafts, tie breaks and neighbors', () => {
  const now = Date.parse('2024-02-29T00:00:00Z');
  const entries = [item('b'), item('a'), item('secret', { draft: true, featured: true }),
    item('future', { publishedAt: '2024-03-01' })];
  assert.deepEqual(published([], now), []);
  assert.deepEqual(published(entries, now - 1), []);
  const posts = published(entries, now);
  assert.deepEqual(posts.map(post => post.id), ['a', 'b']);
  assert.equal(neighbors(posts, 'a').previous.id, 'b');
  assert.equal(neighbors(posts, 'secret'), undefined);
});

test('Vietnamese labels, aliases and collisions', () => {
  const tags = groupTags([item('a', { lang: 'vi', tags: [' Đồ họa ', 'đồ họa'] })]);
  assert.equal(tags.get('do-hoa').entries.length, 1);
  assert.notEqual(tagId('C#'), tagId('C++'));
  assert.throws(() => groupTags([item('a', { tags: ['a b', 'a-b'] })]), /collision/);
});
