#!/usr/bin/env node
/**
 * Writes the shared header and footer into every page, and the social
 * profiles into the home page's Organization data.
 *
 *   npm run chrome
 *
 * Only the text between the generated markers is touched, so a page's own
 * words can never be changed by running this.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { SOCIAL } from './site-config.mjs';
import { FOOT_END, FOOT_START, HEAD_END, HEAD_START, blockIn, footer, header } from './chrome.mjs';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const pages = execSync('git ls-files --cached --others --exclude-standard "*.html"', { cwd: ROOT })
  .toString().trim().split('\n');

let changed = 0;
for (const page of pages) {
  const file = join(ROOT, page);
  const before = readFileSync(file, 'utf8');
  let html = before;

  const foot = blockIn(html, FOOT_START, FOOT_END);
  if (!foot) { console.error(`${page}: no footer markers`); process.exitCode = 1; continue; }
  html = html.replace(foot, () => footer(page));

  const head = blockIn(html, HEAD_START, HEAD_END);
  if (head) html = html.replace(head, () => header(page));

  if (page === 'index.html') {
    const urls = SOCIAL.filter((s) => s.url).map((s) => s.url);
    html = html.replace(/,\n {2}"sameAs": \[[^\]]*\]/, '');
    if (urls.length) {
      html = html.replace(/("addressCountry": "IN"\n {2}\})/,
        (m) => `${m},\n  "sameAs": ${JSON.stringify(urls, null, 4).replace(/\n\]/, '\n  ]')}`);
    }
  }

  if (html !== before) { writeFileSync(file, html); changed += 1; }
}
console.log(`${pages.length} pages, ${changed} changed`);
