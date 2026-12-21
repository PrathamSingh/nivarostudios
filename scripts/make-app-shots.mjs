#!/usr/bin/env node
/**
 * Build the web-sized phone screenshots used by the app pages.
 *
 *   npm run shots
 *
 * Sources live outside this repo, in each app's own store-listing folder.
 * Anyone cloning this repo will not have them, so a missing source is a
 * quiet skip: the committed JPEGs are what the site serves, and this script
 * only regenerates them.
 *
 * Output is JPEG rather than WebP because the only image tool guaranteed on
 * this machine is macOS `sips`, which cannot write WebP. At these sizes the
 * difference is a few kilobytes and not worth a dependency.
 *
 * Two rules worth keeping:
 *
 * 1. Never upscale. Universe Alerts was captured at 412x915 — a logical-pixel
 *    capture, not a device one — and enlarging it to 1400 would invent detail
 *    that was never there and ship a blurrier file than the original.
 *
 * 2. Each app's own aspect ratio travels with its images. These are not all
 *    9:20: SnapText was captured at 1080x1920. The page reads the ratio from
 *    the manifest this script writes, so a frame never crops a screenshot it
 *    was not shaped for.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const LISTINGS = join(process.env.HOME, 'AndroidApps/store-listings');

/** Apps whose pages use real screenshots, and where to find them. */
const APPS = [
  { slug: 'blinksave',       dir: 'blinksave/assets/captures/light', hero: '01-today' },
  { slug: 'sg-metro',        dir: 'sg-metro/screenshots',            hero: 'phone-1' },
  { slug: 'nyc-subway',      dir: 'nyc-subway/screenshots',          hero: 'phone-1' },
  { slug: 'dubai-metro',     dir: 'dubai-metro/screenshots',         hero: 'phone-1' },
  { slug: 'metro-maps',      dir: 'metro-maps/screenshots',          hero: 'phone-1' },
  { slug: 'snaptext-ai',     dir: 'snaptext-ai/screenshots',         hero: 'phone-1' },
  { slug: 'universe-alerts', dir: 'universe-alerts/screenshots',     hero: 'phone-1' },
];

const dimensions = (file) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file]).toString();
  const w = Number(/pixelWidth:\s*(\d+)/.exec(out)?.[1]);
  const h = Number(/pixelHeight:\s*(\d+)/.exec(out)?.[1]);
  return { w, h };
};

/** `phone-3-fares.png` -> `fares`; `01-today.png` -> `today`. */
const outputName = (file) =>
  file.replace(/\.(png|jpg|jpeg)$/i, '').replace(/^(phone-)?\d+-?/, '') || 'shot';

const manifest = {};
let written = 0;

for (const app of APPS) {
  const src = join(LISTINGS, app.dir);
  if (!existsSync(src)) {
    console.log(`  skip ${app.slug} — no sources at ${src}`);
    continue;
  }

  const files = readdirSync(src)
    .filter((f) => /\.png$/i.test(f) && !/^tablet/i.test(f))
    .sort();

  if (!files.length) {
    console.log(`  skip ${app.slug} — no phone captures`);
    continue;
  }

  const out = join(ROOT, 'img', app.slug);
  mkdirSync(out, { recursive: true });

  // The ratio is taken from the first capture and asserted against the rest,
  // because a frame shaped for 9:20 will crop a 9:16 screenshot silently.
  const first = dimensions(join(src, files[0]));
  manifest[app.slug] = { ratio: `${first.w} / ${first.h}`, shots: {} };

  for (const file of files) {
    const from = join(src, file);
    const { w, h } = dimensions(from);
    if (w * first.h !== h * first.w) {
      console.error(`  ${app.slug}/${file}: ${w}x${h} does not match ${first.w}x${first.h}`);
      process.exit(1);
    }

    const isHero = file.startsWith(app.hero);
    const longest = Math.max(w, h);
    // Never upscale: a 412px capture stays 412px.
    const edge = Math.min(isHero ? 1600 : 1400, longest);
    const name = `${outputName(file)}.jpg`;

    execFileSync('sips', [
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', '80',
      '-Z', String(edge),
      from, '--out', join(out, name),
    ], { stdio: 'ignore' });

    manifest[app.slug].shots[outputName(file)] = name;
    written += 1;
  }
  console.log(`  ${app.slug}: ${files.length} shots at ${first.w}x${first.h}`);
}

/*
 * The demo poster. Only BlinkSave has a video, and the poster has to be a
 * real still of the product because the VideoObject schema points at it.
 */
const poster = join(LISTINGS, 'blinksave/assets/feature-graphic-1024x500.png');
if (existsSync(poster)) {
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82',
    poster, '--out', join(ROOT, 'img/blinksave/demo-poster.jpg')], { stdio: 'ignore' });
  written += 1;
}

writeFileSync(join(ROOT, 'scripts/shots.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`wrote ${written} images and scripts/shots.json`);
