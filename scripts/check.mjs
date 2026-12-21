#!/usr/bin/env node
/**
 * Pre-push checks for the site.
 *
 * Written after shipping a stray `">` to the live homepage: a regex that
 * removed the old data-URI favicon stopped at the first `>` *inside* the URI
 * and left the rest of the SVG as document text. Tag balance was still
 * perfect, so the HTML parser check passed and the screenshot was too small
 * to read. Nothing caught it except a visitor.
 *
 *   npm run check
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const fail = [];

const pages = [];
const walk = (dir) => {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'scripts') continue;
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) walk(rel);
    else if (extname(e.name) === '.html') pages.push(rel);
  }
};
walk('');

/*
 * Every class a page uses must have a rule somewhere in the stylesheet.
 *
 * This exists because renaming `.hero` to `.ap-hero` with a regex also
 * renamed `.hero-grid` in the stylesheet — `-` is a word boundary — while
 * the markup kept `hero-grid`. The hero quietly stopped being a two-column
 * grid and stacked instead. Nothing failed; it just looked like a decision.
 *
 * Classes added at runtime by JavaScript have no counterpart in the markup,
 * so they are listed here rather than inferred.
 */
const STYLESHEET = readFileSync(join(ROOT, 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const STYLED = new Set([...STYLESHEET.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
const RUNTIME_CLASSES = new Set(['js', 'in', 'playing', 'stuck',
                                 'd0', 'd1', 'd2', 'd3', 'd4', 'd5']);

for (const page of pages) {
  const html = readFileSync(join(ROOT, page), 'utf8');
  const body = html.slice(html.indexOf('<body'));

  /*
   * Tag-shaped checks run against the source with comments stripped. A
   * comment explaining why a page needs `media-src` for its `<video>` is not
   * a `<video>`, and the first version of these checks failed the one page
   * that documented itself properly.
   */
  const src = html.replace(/<!--[\s\S]*?-->/g, '');
  const bodySrc = src.slice(src.indexOf('<body'));

  /*
   * Markup fragments loose in the document. An orphaned tag is one that
   * appears at the start of a line outside any element it belongs to — the
   * shape the broken favicon left behind.
   */
  for (const tag of ['defs', 'linearGradient', 'rect', 'path', 'stop', 'circle']) {
    if (new RegExp(`^<${tag}[\\s>]`, 'm').test(html)) {
      fail.push(`${page}: orphaned <${tag}> at the start of a line`);
    }
  }
  if (/^[^<\n]*"\s*>/m.test(html.split('<body')[0].replace(/<[^>]*>/g, ''))) {
    fail.push(`${page}: stray quote-and-bracket in <head> — a truncated tag`);
  }

  // Every page carries the same head contract.
  for (const [what, re] of [
    ['canonical', /rel="canonical"/],
    ['og:title', /property="og:title"/],
    ['favicon', /rel="icon"/],
    ['manifest', /rel="manifest"/],
    ['CSP', /Content-Security-Policy/],
  ]) {
    if (!re.test(html)) fail.push(`${page}: missing ${what}`);
  }

  // The CSP is strict, so these are silently blocked rather than loudly broken.
  if (/\sstyle="/.test(bodySrc)) fail.push(`${page}: inline style attribute — blocked by the CSP`);
  if (/\.style\.[a-zA-Z]+\s*=/.test(bodySrc)) fail.push(`${page}: JS writes el.style — blocked by the CSP`);

  // frame-ancestors cannot be delivered by a meta element.
  if (/Content-Security-Policy[^>]*frame-ancestors/.test(html)) {
    fail.push(`${page}: frame-ancestors in a meta CSP is ignored by the browser`);
  }

  // Relative og:image is the usual reason a preview fails to render.
  const og = html.match(/property="og:image" content="([^"]+)"/);
  if (og && !og[1].startsWith('https://')) fail.push(`${page}: og:image is not absolute`);

  /*
   * Structured data has to parse. A JSON-LD block with a trailing comma is
   * silently ignored by Google rather than reported, so the only way to find
   * out it was broken is to notice the rich result never appeared.
   */
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      fail.push(`${page}: JSON-LD does not parse — ${e.message}`);
    }
  }

  /*
   * Every indexable page below the root carries a breadcrumb.
   *
   * The exemptions are not convenience. The homepage is the breadcrumb root
   * and has nothing to point back to; 404.html is noindex; thank-you.html is
   * Disallow'd in robots.txt, so Google never fetches it and structured data
   * there would be markup nobody reads.
   */
  const noBreadcrumb = ['index.html', '404.html', 'thank-you.html'];
  if (!noBreadcrumb.includes(page) && !/BreadcrumbList/.test(html)) {
    fail.push(`${page}: missing BreadcrumbList structured data`);
  }

  // Links that open a new tab need noopener, or the opened page can rewrite this one.
  for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!m[0].includes('noopener')) fail.push(`${page}: target="_blank" without rel="noopener"`);
  }

  const csp = (html.match(/Content-Security-Policy[^>]*content="([^"]+)"/) || [])[1] || '';

  /*
   * A page that carries a <video> needs media-src. Without it the element is
   * caught by default-src and the video simply never plays — Chrome reports
   * it as a CSP violation, but only in the console, and the poster frame
   * still renders, so the page looks fine to anyone not pressing play.
   */
  if (/<video\b/.test(src) && !/media-src/.test(csp)) {
    fail.push(`${page}: has a <video> but no media-src in its CSP — it will be blocked`);
  }

  // Same shape of silent failure for an external script.
  if (/<script\b[^>]*\bsrc=/.test(src) && !/script-src/.test(csp)) {
    fail.push(`${page}: loads a script but has no script-src in its CSP`);
  }

  /*
   * Video is the heaviest thing the site serves. preload="none" is what keeps
   * it from being fetched by everyone who scrolls past, so it is a rule here
   * rather than a preference.
   */
  for (const m of src.matchAll(/<video\b[^>]*>/g)) {
    if (!/preload="none"/.test(m[0])) fail.push(`${page}: <video> without preload="none"`);
  }

  /*
   * Every image needs alt (screen readers) plus width and height (so the
   * space is reserved and the page does not jump as each one arrives).
   */
  for (const m of src.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const src = (tag.match(/src="([^"]+)"/) || [])[1] || '(no src)';
    if (!/\balt=/.test(tag))    fail.push(`${page}: <img> without alt — ${src}`);
    if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
      fail.push(`${page}: <img> without width/height — ${src}`);
    }
  }

  /*
   * Every local reference has to resolve to a file that is actually here.
   * A mistyped `../img/...` is invisible in review and ships as a broken
   * image; a mistyped stylesheet ships as an unstyled page.
   */
  // A page may also carry its own <style> block; thank-you.html does.
  const ownCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  const styledHere = new Set([...ownCss.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));

  for (const m of src.matchAll(/\sclass="([^"]*)"/g)) {
    for (const cls of m[1].split(/\s+/).filter(Boolean)) {
      if (!STYLED.has(cls) && !styledHere.has(cls) && !RUNTIME_CLASSES.has(cls)) {
        fail.push(`${page}: class="${cls}" has no rule in any stylesheet`);
      }
    }
  }

  const dir = page.includes('/') ? page.slice(0, page.lastIndexOf('/')) : '';
  const refs = [
    ...src.matchAll(/<(?:img|script|video|source)\b[^>]*\bsrc="([^"]+)"/g),
    ...src.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g),
    ...src.matchAll(/<video\b[^>]*\bposter="([^"]+)"/g),
    ...src.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g),
  ];
  for (const [, ref] of refs) {
    if (/^(https?:|mailto:|tel:|data:|#)/.test(ref)) continue;
    const [path] = ref.split('#');
    if (!path) continue;
    // Root-relative resolves from the site root; otherwise from this page.
    let target = path.startsWith('/') ? path.slice(1) : join(dir, path);
    if (target === '' || target.endsWith('/')) target += 'index.html';
    if (!existsSync(join(ROOT, target))) {
      fail.push(`${page}: reference does not resolve — ${ref}`);
    }
  }
}

for (const f of ['sitemap.xml', 'robots.txt', 'manifest.json', 'og-image.png',
                 'favicon.svg', 'favicon.png', 'apple-touch-icon.png']) {
  if (!existsSync(join(ROOT, f))) fail.push(`missing file: ${f}`);
}
JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));

/*
 * Both directions. The first version only checked that every sitemap entry
 * resolved to a file, which says nothing about a new page that was never
 * added — and six of them were not. A page missing from the sitemap is
 * invisible work: it ships, and then quietly never gets crawled.
 */
// Every sitemap URL must point at a file that exists.
for (const m of readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const rel = m[1].replace('https://nivarostudios.com/', '') || 'index.html';
  if (!existsSync(join(ROOT, rel))) fail.push(`sitemap lists a missing page: ${rel}`);
}

// ...and every page must appear in the sitemap. Pages deliberately kept out
// of search go in this list, with the reason.
const NOINDEX = new Set([
  '404.html',      // error page; Google must never serve it as a result
  'thank-you.html' // reached only after a donation, useless as a landing page
]);
const sitemapUrls = new Set(
  [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace('https://nivarostudios.com/', '').replace(/^$/, 'index.html'))
);
for (const page of pages) {
  const rel = page.replace(/\/index\.html$/, '/');
  if (NOINDEX.has(page)) continue;
  if (!sitemapUrls.has(page) && !sitemapUrls.has(rel)) {
    fail.push(`${page}: not listed in sitemap.xml`);
  }
}

console.log(`checked ${pages.length} pages`);
if (fail.length) {
  console.error(`\n${fail.length} problem(s):`);
  for (const f of fail) console.error(`  ${f}`);
  process.exit(1);
}
console.log('all checks passed');
