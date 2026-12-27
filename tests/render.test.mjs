import test from 'node:test';
import assert from 'node:assert/strict';
import { preview, checkImages } from './preview.mjs';

test('isolated Astro build renders Markdown, MDX and private entries', () => {
  const html = preview(true);
  assert.match(html, /Sample Markdown/);
  assert.equal(html.match(/alt="Git cover"/g)?.length, 2);
  assert.equal(html.match(/alt="Git body"/g)?.length, 2);
  assert.match(html, /<pre/);
  assert.match(html, /data-id="test-code" data-public="false"/);
  assert.match(html, /data-id="test-markdown" data-public="false"/);
});

test('broken body image names the entry', () => {
  const html = '<article data-id="abc" data-public="false" data-entry="blog/abc"><img src="./missing.png"></article>';
  assert.throws(() => checkImages(html, 'dist'), /blog\/abc: .\/missing.png/);
});
