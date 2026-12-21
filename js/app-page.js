/*
 * Behaviour for the app detail pages (apps/*.html).
 *
 * Three rules this file is written against, all of them enforced elsewhere:
 *
 *  1. Never write to el.style. The page's Content-Security-Policy has no
 *     'unsafe-inline' in style-src, so an inline style is dropped *silently*;
 *     scripts/check.mjs fails the build on `.style.x =` for that reason.
 *     Everything here goes through classList or textContent.
 *  2. Nothing may depend on this file running. Every element it touches is
 *     already readable with JavaScript off — the reveals only hide things
 *     under `html.js`, which theme.js sets.
 *  3. Respect prefers-reduced-motion. The CSS switches the animations off;
 *     the count-up has to check for itself, because it animates in script.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- theme */

  var toggle = document.getElementById('theme');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var dark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('nivaro-theme', next); } catch (e) { /* private mode */ }
    });
  }

  /* --------------------------------------------------------------- topbar */

  var bar = document.getElementById('topbar');
  if (bar) {
    var onScroll = function () { bar.classList.toggle('stuck', window.scrollY > 8); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------------- counts */

  /**
   * Animate a number from zero to its final value.
   *
   * The element's text already *is* the final value, so a visitor with no
   * JavaScript — or one who arrives mid-animation — reads the right number.
   * `data-to` carries the numeric part and `data-suffix` whatever follows it,
   * because "23.6 MB" is not a number and parsing it back out of the text
   * would break the first time a unit changed.
   */
  var countUp = function (el) {
    var to = parseFloat(el.dataset.to);
    if (isNaN(to)) return;
    var suffix = el.dataset.suffix || '';
    var decimals = (el.dataset.to.split('.')[1] || '').length;

    /*
     * Grouped, so 1555 reads as "1,555". The static text in the markup is
     * already written that way, and the animation has to land on exactly the
     * same string or the number visibly changes shape as it stops.
     */
    var fmt = function (n) {
      return n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    };

    if (reduced || to === 0) {
      el.textContent = fmt(to) + suffix;
      return;
    }

    var DURATION = 1100;
    var start = null;
    var step = function (now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / DURATION, 1);
      /* ease-out cubic: fast first, settles rather than stopping dead */
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Number((to * eased).toFixed(decimals))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* -------------------------------------------------------------- reveals */

  var revealables = document.querySelectorAll('.reveal, .reveal-l, .reveal-r, .words');
  var counters = document.querySelectorAll('[data-to]');

  var showAll = function () {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('in'); });
    Array.prototype.forEach.call(counters, countUp);
  };

  if (!('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });

    /* Counters fire once, when the strip is properly on screen. */
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
  }

  /* ---------------------------------------------------------------- video */

  /*
   * The <video> carries preload="none" and a real src, so with scripting off
   * the native controls work and nothing is downloaded until someone presses
   * play. The cover is a button layered over it purely to make that target
   * the size of the card.
   */
  var player = document.querySelector('.player');
  if (player) {
    var cover = player.querySelector('.cover');
    var video = player.querySelector('video');
    if (cover && video) {
      cover.addEventListener('click', function () {
        player.classList.add('playing');
        var played = video.play();
        /* Older Safari returns undefined rather than a promise. */
        if (played && typeof played.catch === 'function') {
          played.catch(function () { player.classList.remove('playing'); });
        }
        video.focus();
      });
    }
  }
})();
