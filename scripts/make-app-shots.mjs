#!/usr/bin/env node
/**
 * Build the web-sized phone screenshots used by the app pages.
 *
 *   npm run shots
 *
 * The sources are the raw 1080x2400 device captures in the app's own asset
 * folder, which lives outside this repo. They are deliberately *not* the
 * captioned 1080x1920 frames uploaded to Google Play: a visitor who reaches
 * this page has either not seen the Play listing or has just left it, and
 * showing them the same six images twice is a wasted surface.
 *
 * Output is JPEG rather than WebP because the only image tool guaranteed on
 * the build machine is macOS `sips`, which cannot write WebP. At the sizes
 * used here the difference is a few kilobytes and not worth a dependency.
 *
 * Sources absent (anyone cloning this repo) => skip quietly. The committed
 * output is what the site serves; this script only regenerates it.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(process.env.HOME, 'AndroidApps/store-listings/blinksave/assets/captures/light');
const OUT = join(ROOT, 'img/blinksave');

/** [source file, output name, longest edge in px] */
const SHOTS = [
  ['01-today.png',    'today.jpg',    1600],
  ['02-save.png',     'save.jpg',     1400],
  ['03-search.png',   'search.jpg',   1400],
  ['04-week.png',     'week.jpg',     1400],
  ['05-clearout.png', 'clearout.jpg', 1400],
  ['06-privacy.png',  'privacy.jpg',  1400],
];

if (!existsSync(SRC)) {
  console.log(`sources not present (${SRC}) — keeping the committed images`);
  process.exit(0);
}

mkdirSync(OUT, { recursive: true });

for (const [src, out, edge] of SHOTS) {
  const from = join(SRC, src);
  if (!existsSync(from)) {
    console.error(`missing source: ${from}`);
    process.exit(1);
  }
  execFileSync('sips', [
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '80',
    '-Z', String(edge),
    from, '--out', join(OUT, out),
  ], { stdio: 'ignore' });
  console.log(`  ${out}`);
}
/*
 * Poster for the demo video. The source is the app's own Play feature
 * graphic — the video has no extractable still without ffmpeg, and this is
 * the one image that is genuinely *of* the product rather than a guess.
 * It is also what the VideoObject schema points at, so it has to be real.
 */
const POSTER_SRC = join(process.env.HOME,
  'AndroidApps/store-listings/blinksave/assets/feature-graphic-1024x500.png');

if (existsSync(POSTER_SRC)) {
  execFileSync('sips', [
    '-s', 'format', 'jpeg', '-s', 'formatOptions', '82',
    POSTER_SRC, '--out', join(OUT, 'demo-poster.jpg'),
  ], { stdio: 'ignore' });
  console.log('  demo-poster.jpg');
}

console.log(`wrote ${SHOTS.length + 1} images to img/blinksave/`);
