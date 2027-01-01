/**
 * The header and footer shared by every page, as functions.
 *
 * They used to be pasted into each file, in five slightly different versions.
 * The copyright year had to be corrected in 33 places, and the one app that is
 * actually on a store was missing from the footer of the page people land on.
 *
 * `build-chrome.mjs` writes these into the pages, `build-app-pages.mjs` uses
 * them for the pages it generates, and `check.mjs` fails if a page drifts.
 */

import { APPS, SOCIAL } from './site-config.mjs';

export const FOOT_START = '<!-- footer:start · generated, edit scripts/chrome.mjs then `npm run chrome` -->';
export const FOOT_END = '<!-- footer:end -->';
export const HEAD_START = '<!-- header:start · generated, edit scripts/chrome.mjs then `npm run chrome` -->';
export const HEAD_END = '<!-- header:end -->';

/**
 * The year in the markup is only the starting point: js/site.js replaces it
 * with the current one on every visit, so 1 January needs nobody. This value
 * is what a reader without JavaScript sees.
 */
const YEAR = Math.max(2027, new Date().getFullYear());

/** 404.html is served at any depth, so it alone needs absolute paths. */
export const prefixFor = (page) =>
  page === '404.html' ? '/' : page.includes('/') ? '../' : '';

const mark = (id, size) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2f5bd7"/><stop offset="1" stop-color="#7b3fe4"/>
        </linearGradient></defs>
        <rect width="100" height="100" rx="24" fill="url(#${id})"/>
        <path d="M30 72V28h9l22 29V28h9v44h-9L39 43v29z" fill="white"/>
      </svg>`;

const social = (list) => {
  const live = list.filter((s) => s.url);
  if (!live.length) return '';
  return `
        <ul class="social" aria-label="Nivaro Studios on social media">
${live.map((s) => `          <li><a href="${s.url}" target="_blank" rel="me noopener noreferrer" aria-label="Nivaro Studios on ${s.name}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.icon}</svg></a></li>`).join('\n')}
        </ul>`;
};

export function footer(page, { socials = SOCIAL } = {}) {
  const p = prefixFor(page);
  const home = page === 'index.html' ? '' : page === '404.html' ? '/' : p || './';
  const col = (title, cls, rows) => `      <nav class="foot-col${cls}" aria-label="${title}">
        <p class="foot-title">${title}</p>
        <ul>
${rows.map(([href, label]) => `          <li><a href="${href}">${label}</a></li>`).join('\n')}
        </ul>
      </nav>`;

  return `${FOOT_START}
<footer class="foot">
  <div class="foot-shell">
    <div class="foot-top">
      <div class="foot-brand">
        <a class="foot-mark" href="${home || '/'}">${mark('footMark', 30)} Nivaro Studios</a>
        <p>Small Android apps that each do one thing well. Built, shipped and answered by
           one person in Delhi, India.</p>${social(socials)}
      </div>
${col('Apps', ' foot-wide', APPS.map(([slug, name]) => [`${home}#${slug}`, name]))}
${col('Privacy policies', ' foot-wide', APPS.map(([slug, name]) => [`${p}privacy/${slug}.html`, name]))}
${col('Studio', '', [
    [`${p}guides/`, 'Guides'],
    [`${p}support.html`, 'Support my work'],
    ['mailto:support@nivarostudios.com', 'Contact'],
  ])}
    </div>
    <p class="foot-note">This site uses no cookies, no analytics and no trackers, and loads
       nothing from anyone else's servers.</p>
    <div class="foot-bottom">
      <p>Copyright &copy; <span data-year>${YEAR}</span> <strong>Nivaro Studios</strong>. All rights reserved.</p>
      <nav aria-label="Legal">
        <a href="${p}terms.html">Terms of use</a>
        <a href="${p}refunds.html">Refunds</a>
        <a href="${p}disclaimer.html">Disclaimer</a>
      </nav>
    </div>
  </div>
</footer>
${FOOT_END}`;
}

/** The bar for legal pages and guides. The home and app pages have their own. */
export function header(page) {
  const p = prefixFor(page);
  const home = p || './';
  return `${HEAD_START}
<header class="topbar" id="topbar">
  <div class="topbar-inner">
    <a class="mark" href="${home}">
      ${mark('headMark', 30)}
      <span class="mark-text">Nivaro Studios</span>
    </a>
    <nav aria-label="Main">
      <a class="navlink" href="${home}#apps">Apps</a>
      <a class="navlink" href="${p}guides/">Guides</a>
      <a class="navlink" href="${p}support.html" data-narrow-hide>Support</a>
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
${HEAD_END}`;
}

/** Ignores which year the markup was generated in: the script supplies that. */
export const sameChrome = (a, b) => {
  const norm = (s) => s.replace(/(<span data-year>)\d{4}/g, '$1YYYY');
  return norm(a) === norm(b);
};

/** The generated block in a page, or null when the page has none. */
export const blockIn = (html, start, end) => {
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  return a < 0 || b < a ? null : html.slice(a, b + end.length);
};
