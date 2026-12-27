import { parse, walkSync } from 'ultrahtml';
import { readdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Check built pages, including responsive image candidates and in-page navigation.
const files = new Set(readdirSync('dist', { recursive: true, withFileTypes: false })
  .map(path => path.replaceAll('\\', '/')));
const pages = new Map();
const origin = 'https://build.invalid';
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const ids = new Set();
  const links = [];
  walkSync(parse(readFileSync('dist/' + file, 'utf8')), ({attributes}) => {
    if (!attributes) return;
    if (attributes.id) ids.add(attributes.id);
    for (const attr of ['href', 'src', 'poster']) {
      if (attributes[attr]) links.push(attributes[attr]);
    }
    if (attributes.srcset && !attributes.srcset.includes('data:')) {
      for (const candidate of attributes.srcset.split(',')) links.push(candidate.trim().split(/\s+/)[0]);
    }
  });
  pages.set(file, { ids, links });
}

function check(url, source) {
  const target = new URL(url, origin + '/' + source);
  if (target.origin !== origin) return;
  let path = decodeURIComponent(target.pathname.slice(1));
  if (!path || path.endsWith('/')) path += 'index.html';
  if (pages.has(path + '/index.html')) path += '/index.html';
  assert.ok(files.has(path), source + ' has a broken reference to ' + url);
  if (target.hash && pages.has(path)) {
    assert.ok(pages.get(path).ids.has(decodeURIComponent(target.hash.slice(1))),
      source + ' has a missing anchor ' + url);
  }
}
for (const [file, { links }] of pages) {
  for (const link of links) check(link, file);
}
for (const line of readFileSync('dist/_redirects', 'utf8').trim().split(/\r?\n/)) {
  check(line.split(/\s+/)[1], '_redirects');
}
console.log('Checked internal links and assets on ' + pages.size + ' pages.');
