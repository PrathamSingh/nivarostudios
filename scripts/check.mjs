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
import { FOOT_END, FOOT_START, HEAD_END, HEAD_START, blockIn, footer, header, sameChrome } from './chrome.mjs';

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
const RUNTIME_CLASSES = new Set(['js', 'ready', 'in', 'above', 'playing', 'stuck',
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

/*
 * Every page carries the shared footer, exactly as chrome.mjs writes it, with
 * a year that keeps itself current. A hand-edit to one page is how the site
 * ended up with five different footers, and a page that does not load site.js
 * would still be saying 2027 in 2030.
 */
for (const page of pages) {
  const html = readFileSync(join(ROOT, page), 'utf8');
  const foot = blockIn(html, FOOT_START, FOOT_END);
  if (!foot) fail.push(`${page}: no generated footer`);
  else if (!sameChrome(foot, footer(page))) fail.push(`${page}: footer is out of date — run \`npm run chrome\``);
  const head = blockIn(html, HEAD_START, HEAD_END);
  if (head && !sameChrome(head, header(page))) fail.push(`${page}: header is out of date — run \`npm run chrome\``);
  if (!/<script src="[^"]*js\/site\.js" defer>/.test(html)) fail.push(`${page}: does not load js/site.js, so its footer year would freeze`);
  const outside = html.replace(foot ?? '', '').match(/(?:&copy;|©)\s*20\d\d Nivaro/);
  if (outside) fail.push(`${page}: a second, hard-coded copyright line`);
}

/*
 * Text contrast of the colour pairs introduced with the card tints and the
 * dark footer, in both themes. 4.5:1 is the WCAG AA line for body text.
 */
{
  const tokens = (block) => Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
  const light = tokens(STYLESHEET.match(/:root \{([^}]*--live-border[^}]*)\}/)[1]);
  const dark = { ...light, ...tokens(STYLESHEET.match(/:root\[data-theme="dark"\] \{([^}]*--live-border[^}]*)\}/)[1]) };
  const lum = (hex) => [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  for (const [theme, t] of [['light', light], ['dark', dark]]) {
    const pairs = [1, 2, 3, 4].flatMap((n) => [[`t${n}-ink`, `t${n}`], ['text', `t${n}`]]);
    pairs.push(['ink-text', 'ink-bg'], ['ink-muted', 'ink-bg'], ['muted', 'bg-deep'], ['muted', 'surface-2'], ['accent', 'bg-deep'],
               ['on-accent', 'accent'], ['on-accent', 'accent-2']);
    for (const [fg, bg] of pairs) {
      if (!t[fg] || !t[bg]) { fail.push(`style.css: --${fg} or --${bg} is missing (${theme})`); continue; }
      const r = ratio(t[fg], t[bg]);
      if (r < 4.5) fail.push(`style.css: --${fg} on --${bg} is ${r.toFixed(2)}:1 in the ${theme} theme`);
    }
  }
  for (const m of STYLESHEET.matchAll(/--stat:\s*(#[0-9a-fA-F]{6})/g)) {
    if (ratio('#ffffff', m[1]) < 4.5) fail.push(`style.css: white on the ${m[1]} stat card is too faint`);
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
