#!/usr/bin/env node
/**
 * Build the per-app detail pages.
 *
 *   npm run pages
 *
 * Content comes from scripts/app-content.mjs, screenshot ratios from the
 * manifest `npm run shots` writes. Output is plain static HTML committed to
 * the repo — the site itself still has no build step, and GitHub Pages serves
 * these files directly.
 *
 * apps/blinksave.html is NOT generated. It is the only published app, so it
 * is the only page with a real Play link, a demo video, a QR code and a
 * download size, and it was written by hand around those. Generating it would
 * mean teaching this script five things it needs exactly once. When a second
 * app goes live, move the shared parts here rather than copying the page.
 *
 * Every page this script writes is checked by `npm run check` afterwards:
 * missing alt text, an image path that does not resolve, a class with no CSS
 * rule, an internal link that 404s and an inline style all fail the build.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { APPS, icon } from './app-content.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE = 'https://nivarostudios.com';
const MANIFEST = JSON.parse(readFileSync(join(ROOT, 'scripts/shots.json'), 'utf8'));

/* Escape for HTML text and attribute values alike. */
const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* Typographic polish the hand-written page also uses. */
const txt = (s) => esc(s).replace(/ - /g, ' — ');

const dimensions = (file) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file]).toString();
  return {
    w: Number(/pixelWidth:\s*(\d+)/.exec(out)[1]),
    h: Number(/pixelHeight:\s*(\d+)/.exec(out)[1]),
  };
};

/*
 * The ratio class. Pages whose captures are 9:20 get no class and fall back
 * to the stylesheet's default, so the common case stays clean.
 */
const ratioClass = (ratio) => {
  const [w, h] = ratio.split('/').map((n) => Number(n.trim()));
  if (w === 1080 && h === 2400) return '';
  return ` shots-${w}x${h}`;
};

/* <h1> split into words so each can be animated separately. */
const headline = (lines) => lines
  .map((words, i) => words
    .map((w) => `<span class="w${i ? ' tint' : ''}">${txt(w)}</span>`)
    .join(' '))
  .join('\n        ');

const pills = (list) =>
  `<ul class="pills">${list.map((p) => `<li>${txt(p)}</li>`).join('')}</ul>`;

const svg = (key) => icon(key);

/*
 * The phone's status bar. The captures have none of their own — the app's
 * first line of text sits on pixel row 0 — so without this strip the Dynamic
 * Island is drawn across it and the first word of every screen is lost.
 *
 * aria-hidden because it is set dressing: a screen reader reading "9:41" out
 * between two feature descriptions is noise. The colours come from the page's
 * screen-<slug> class in style.css.
 */
const STATUS_BAR =
  '<span class="phone-status" aria-hidden="true">'
  + '<span>9:41</span><span class="phone-ind"></span>'
  + '</span>';

/**
 * A screenshot inside a phone frame.
 * `eager` is the hero shot: it is the page's largest contentful paint, so it
 * is not lazy-loaded and carries fetchpriority.
 */
function phone(app, shotKey, alt, eager = false) {
  const entry = MANIFEST[app.slug];
  const file = entry?.shots?.[shotKey];
  if (!file) throw new Error(`${app.slug}: no screenshot named "${shotKey}"`);
  const path = join(ROOT, 'img', app.slug, file);
  const { w, h } = dimensions(path);
  const loading = eager
    ? 'fetchpriority="high"'
    : 'loading="lazy" decoding="async"';
  return `<div class="phone">
        ${STATUS_BAR}
        <img src="../img/${app.slug}/${file}" width="${w}" height="${h}" ${loading}
             alt="${esc(alt)}">
      </div>`;
}

function page(app) {
  const entry = MANIFEST[app.slug];
  if (!entry) throw new Error(`${app.slug}: run "npm run shots" first`);

  const url = `${SITE}/apps/${app.slug}.html`;
  const privacy = `../privacy/${app.slug}.html`;

  /*
   * No screenshot may appear twice. The first draft used features[0] for the
   * hero as well, which put the same screen in the hero and again in the row
   * directly beneath it — it read as a mistake, because it was one.
   */
  const shots = [app.hero, ...app.features.map((f) => f.shot)];
  const seen = shots.filter((s, i) => shots.indexOf(s) !== i);
  if (seen.length) throw new Error(`${app.slug}: screenshot reused — ${seen.join(', ')}`);
  for (const key of shots) {
    if (!MANIFEST[app.slug]?.shots?.[key]) {
      throw new Error(`${app.slug}: no screenshot named "${key}"`);
    }
  }

  /*
   * SoftwareApplication with no offers, no price and no aggregateRating.
   * The app is not released: a rating it has not earned or a price it does
   * not have yet would be a false claim in structured data, which is exactly
   * the kind Google issues manual actions for.
   */
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: app.name,
      operatingSystem: 'Android',
      applicationCategory: 'MobileApplication',
      description: app.description,
      url,
      author: { '@type': 'Organization', name: 'Nivaro Studios', url: `${SITE}/` },
      screenshot: shots
        .slice(0, 4)
        .map((key) => `${SITE}/img/${app.slug}/${entry.shots[key]}`),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Nivaro Studios', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Apps', item: `${SITE}/#apps` },
        { '@type': 'ListItem', position: 3, name: app.short, item: url },
      ],
    },
  ];

  const siblings = app.siblings
    .map((s) => {
      const sib = APPS.find((a) => a.slug === s);
      return `<li><a href="${s}.html">${txt(sib.name)}</a></li>`;
    })
    .join('\n        ');

  /*
   * The visible text is the final value, grouped — a visitor with no
   * JavaScript reads the right number, and the count-up animation in
   * app-page.js lands on this exact string.
   */
  const grouped = (n) => Number(n).toLocaleString('en-US');

  const stats = app.stats
    .map((s, i) => `<li class="reveal d${i}">
          <b data-to="${esc(s.to)}"${s.suffix ? ` data-suffix="${esc(s.suffix)}"` : ''}>${
            esc(grouped(s.to))}${s.suffix ? esc(s.suffix) : ''}</b>
          <span>${txt(s.label)}</span>
        </li>`)
    .join('\n        ');

  const features = app.features
    .map((f, i) => {
      const flip = i % 2 === 1;
      const textSide = flip ? 'reveal-r' : 'reveal-l';
      const mediaSide = flip ? 'reveal-l' : 'reveal-r';
      const id = i === 0 ? ' id="features"' : '';
      const alt = f.alt || `${app.short}: ${f.h2}`;
      return `<section class="feat${flip ? ' flip' : ''}"${id}>
    <div class="ap-shell feat-grid">
      <div class="feat-text ${textSide}">
        <p class="ap-kicker">${txt(f.kicker)}</p>
        <h2>${txt(f.h2)}</h2>
${f.body.map((p) => `        <p>${txt(p)}</p>`).join('\n')}
        ${pills(f.pills)}
      </div>
      <div class="feat-media phone-wrap ${mediaSide}">
        ${phone(app, f.shot, alt)}
      </div>
    </div>
  </section>`;
    })
    .join('\n\n  ');

  const panels = app.limits.panels
    .map((p) => `<div class="panel${p.wide ? ' wide' : ''} reveal">
        <div class="ico">${svg(p.icon)}</div>
        <h3>${txt(p.h3)}</h3>
        <p>${txt(p.p)}</p>
      </div>`)
    .join('\n\n      ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${txt(app.name)} — ${txt(app.title)} | Nivaro Studios</title>
<meta name="description" content="${esc(app.description)}">
<!--
  Generated by scripts/build-app-pages.mjs — edit scripts/app-content.mjs
  and re-run "npm run pages" rather than editing this file.

  No 'unsafe-inline' anywhere: both scripts are external files and the page
  carries no style attribute. There is no media-src because there is no
  video on this page — add one to the CSP before adding a <video>, or it is
  blocked by default-src with nothing useful in the console.
-->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131316" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<link rel="stylesheet" href="../style.css">
<script src="../js/theme.js"></script>

<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nivaro Studios">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(app.name)} — ${esc(app.title)}">
<meta property="og:description" content="${esc(app.description)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Nivaro Studios">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(app.name)} — ${esc(app.title)}">
<meta name="twitter:description" content="${esc(app.description)}">
<meta name="twitter:image" content="${SITE}/og-image.png">

${ld.map((o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`).join('\n\n')}
</head>
<body>

<header class="topbar topbar-wide" id="topbar">
  <div class="topbar-inner">
    <a class="mark" href="/">
      <svg width="30" height="30" viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2f5bd7"/><stop offset="1" stop-color="#7b3fe4"/>
        </linearGradient></defs>
        <rect width="100" height="100" rx="24" fill="url(#bg)"/>
        <path d="M30 72V28h9l22 29V28h9v44h-9L39 43v29z" fill="white"/>
      </svg>
      <span class="mark-text">Nivaro Studios</span>
    </a>
    <nav>
      <div class="navpills">
        <a class="navlink" href="/#apps">All apps</a>
        <a class="navlink" href="#features" data-optional>Features</a>
        <a class="navlink" href="${privacy}" data-optional>Privacy</a>
      </div>
      <button class="theme-toggle" id="theme" type="button" aria-label="Switch between light and dark">
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
        </svg>
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>
        </svg>
      </button>
    </nav>
  </div>
</header>

<main class="app-page${ratioClass(entry.ratio)} screen-${app.slug}">

  <section class="ap-hero">
    <nav class="crumb" aria-label="Breadcrumb">
      <div class="ap-shell">
        <ol>
          <li><a href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg> Nivaro Studios</a></li>
          <li class="crumb-sep" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></li>
          <li><a href="/#apps">Apps</a></li>
          <li class="crumb-sep" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></li>
          <li><span class="crumb-here" aria-current="page">${txt(app.short)}</span></li>
        </ol>
      </div>
    </nav>

    <div class="ap-shell ap-hero-grid">
      <div class="ap-hero-copy">
        <!--
          "Coming to", not "in review": the second asserts the app has been
          submitted and is waiting on Google, which is a fact about a console
          this page cannot see. The home page says "Coming soon" and this
          must not claim more than that.
        -->
        <p class="ap-eyebrow soon"><span class="ap-dot"></span> Coming to Google Play</p>

        <h1 class="words">
        ${headline(app.h1)}
        </h1>

        <p class="ap-lede reveal-l">
          ${txt(app.lede)}
        </p>

        <div class="cta-row reveal-l">
          <a class="b b-primary" href="#features">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 16.5 4.5 9h15Z"/></svg>
            See what it does
          </a>
          <a class="b b-ghost" href="${privacy}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 4 6v6c0 5 3.4 8.3 8 9.5 4.6-1.2 8-4.5 8-9.5V6l-8-3.5Z"/></svg>
            Privacy policy
          </a>
        </div>

        <ul class="spec reveal-l">
${app.spec.map(([k, label]) => `          <li>${svg(k)} ${txt(label)}</li>`).join('\n')}
        </ul>
      </div>

      <div class="phone-wrap reveal-r">
        ${phone(app, app.hero, app.heroAlt, true)}
      </div>
    </div>
  </section>

  <section class="ap-stats">
    <div class="ap-shell">
      <ul>
        ${stats}
      </ul>
    </div>
  </section>

  ${features}

  <section class="bento-wrap" id="limits">
    <div class="ap-shell">
      <div class="head reveal">
        <p class="ap-kicker">${txt(app.limits.kicker)}</p>
        <h2>${txt(app.limits.h2)}</h2>
        <p>${txt(app.limits.intro)}</p>
      </div>

      <div class="bento">
      ${panels}
      </div>
    </div>
  </section>

  <section class="close-cta">
    <div class="ap-shell">
      <div class="close-card reveal">
        <h2>${txt(app.close.h2)}</h2>
        <p>${txt(app.close.p)}</p>
        <div class="close-row">
          <a class="b b-ghost" href="/#apps">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            See what is out now
          </a>
        </div>
      </div>
    </div>
  </section>

  <section class="tail">
    <div class="ap-shell tail-grid">
      <div>
        <h3>More from Nivaro</h3>
        <ul>
        ${siblings}
        <li><a href="blinksave.html">BlinkSave — out now on Google Play</a></li>
        </ul>
      </div>
      <div>
        <h3>Support</h3>
        <ul>
          <li><a href="mailto:support@nivarostudios.com">support@nivarostudios.com</a></li>
          <li><a href="../support.html">Buy me a coffee</a></li>
        </ul>
        <p class="ap-lede">${txt(app.dataNote)} Read by the person who built the app,
           which at this size is the only honest kind of support there is.</p>
      </div>
      <div>
        <h3>The small print</h3>
        <ul>
          <li><a href="${privacy}">Privacy policy</a></li>
          <li><a href="../terms.html">Terms of use</a></li>
          <li><a href="../refunds.html">Refunds &amp; cancellation</a></li>
        </ul>
      </div>
    </div>
  </section>

</main>

<footer class="ap-footer">
  <div class="ap-shell">
    <a class="ap-footer-mark" href="/">
      <svg width="26" height="26" viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id="footerMark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2f5bd7"/><stop offset="1" stop-color="#7b3fe4"/>
        </linearGradient></defs>
        <rect width="100" height="100" rx="24" fill="url(#footerMark)"/>
        <path d="M30 72V28h9l22 29V28h9v44h-9L39 43v29z" fill="white"/>
      </svg>
      Nivaro Studios
    </a>
    <p class="ap-footer-line">Small Android apps that each do one thing properly.
       Built, shipped and answered by one person.</p>
    <nav class="ap-footer-nav" aria-label="Footer">
      <a href="/#apps">All apps</a><a href="../support.html">Support</a>
      <a href="${privacy}">Privacy</a><a href="../terms.html">Terms</a>
    </nav>
    <p class="ap-footer-legal">&copy; 2026 Nivaro Studios</p>
  </div>
</footer>

<script src="../js/app-page.js" defer></script>
</body>
</html>
`;
}

let written = 0;
for (const app of APPS) {
  const out = join(ROOT, 'apps', `${app.slug}.html`);
  writeFileSync(out, page(app));
  console.log(`  apps/${app.slug}.html`);
  written += 1;
}

if (!existsSync(join(ROOT, 'apps/blinksave.html'))) {
  console.error('apps/blinksave.html is missing — it is hand-written, not generated');
  process.exit(1);
}

console.log(`wrote ${written} app pages`);
