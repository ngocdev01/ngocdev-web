import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const privateImages = new Set(JSON.parse(readFileSync('.astro/private-images.json', 'utf8')));
for (const file of readdirSync('dist', { recursive: true })) {
  assert.doesNotMatch(file, /(?:^|[\\/])(?:coast|orbit)\.[^.]+\.svg$/, 'Unexpected sample artwork');
  assert.ok(!privateImages.has(file), 'Draft image in production: ' + file);
  if (/\.(html|js|json|xml)$/.test(file)) {
    assert.doesNotMatch(readFileSync('dist/' + file, 'utf8'), /data-id="test-code"|Ember Coast|Orbit Loom|Drawing a ricochet path|Two shades for a tiny tank|Camera follow without the wobble|Đo thời gian khung hình|Testing the new Shiki code block component/);
  }
}
await import('./links.mjs');
