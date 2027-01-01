/*
 * Behaviour shared by every page: the footer year, the theme button, the top
 * bar, the scroll animations and smooth wheel scrolling.
 *
 * Three rules this file is written against, all of them enforced elsewhere:
 *
 *  1. Never write to el.style. Everything goes through classList or
 *     textContent; scripts/check.mjs fails the build on `.style.x =`.
 *  2. Nothing may depend on this file running. The reveals only hide things
 *     under `html.js`, and style.css shows them anyway after a few seconds if
 *     `html.ready` never arrives.
 *  3. Respect prefers-reduced-motion. The CSS switches the animations off;
 *     the count-up and the smooth wheel have to check for themselves.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var each = Array.prototype.forEach;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('ready');

  /* ----------------------------------------------------------------- year */

  /*
   * The copyright year keeps itself current, on every page, for good. It only
   * ever moves forward: a phone whose clock has reset to 1970 should not
   * print 1970 under our name.
   */
  var year = new Date().getFullYear();
  each.call(document.querySelectorAll('[data-year]'), function (el) {
    if (year > parseInt(el.textContent, 10)) el.textContent = year;
  });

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

  /* Hairline under the bar only once the page has moved. */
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
  var WAITS = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'];

  if (reduced || !('IntersectionObserver' in window)) {
    each.call(revealables, function (el) { el.classList.add('in'); });
    each.call(counters, countUp);
  } else {
    /*
     * Plays in both directions. An element is only put back to its starting
     * position once it is completely off screen, so nothing is ever seen
     * disappearing; the next time it arrives, from whichever side, it plays
     * again. `above` marks the ones that left over the top, so that scrolling
     * back up brings them down into place rather than up.
     */
    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (entry) {
        var list = entry.target.classList;
        if (!entry.isIntersecting) {
          list.remove('in');
          WAITS.forEach(function (d) { list.remove(d); });
          list.toggle('above', entry.boundingClientRect.top < 0);
          return;
        }
        if (list.contains('in')) return;
        /* A sliver is not an arrival. Tall blocks count by height instead. */
        if (entry.intersectionRatio < 0.12 && entry.intersectionRect.height < 96) return;
        list.add('in', WAITS[Math.min(order, 5)]);
        order += 1;
      });
    }, { threshold: [0, 0.06, 0.12, 0.3] });
    each.call(revealables, function (el) { io.observe(el); });

    /* Counters fire once, when the strip is properly on screen. */
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        cio.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    each.call(counters, function (el) { cio.observe(el); });
  }

  /* --------------------------------------------------------- smooth wheel */

  /*
   * Eases the page towards where the wheel asked it to go, instead of jumping
   * there a notch at a time. Written here rather than pulled in as a library
   * because this is all of it that the site needs.
   *
   * Only for a mouse or trackpad. Touch scrolling is already smooth and runs
   * off the main thread, and taking it over would make phones worse. Keys, the
   * scroll bar and in-page links are left to the browser too, and any of them
   * cancels a glide in progress.
   */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduced) {
    var EASE_MS = 110;
    var goal = 0;
    var at = 0;
    var frame = 0;
    var last = 0;

    var limit = function () { return root.scrollHeight - window.innerHeight; };
    var stop = function () { cancelAnimationFrame(frame); frame = 0; };

    var glide = function (now) {
      /* Something else moved the page: let it win. */
      if (Math.abs(window.scrollY - at) > 2) { stop(); return; }
      /*
       * Never negative. A frame is stamped with when it *began*, which can be
       * before the wheel event that asked for it; the first version stepped
       * backwards, decided something else had moved the page, and gave up, so
       * the wheel did nothing at all.
       */
      var dt = last ? Math.max(0, Math.min(now - last, 64)) : 16;
      last = now;
      at += (goal - at) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(goal - at) < 0.5) at = goal;
      window.scrollTo({ top: at, behavior: 'instant' });
      if (at === goal) { frame = 0; return; }
      frame = requestAnimationFrame(glide);
    };

    /* A scrollable box under the pointer keeps its own wheel. */
    var ownScroller = function (node, dy) {
      if (!(node instanceof Element)) return false;
      for (; node && node !== document.body && node !== root; node = node.parentElement) {
        if (node.scrollHeight <= node.clientHeight + 1) continue;
        var flow = getComputedStyle(node).overflowY;
        if (flow !== 'auto' && flow !== 'scroll') continue;
        if (dy < 0 ? node.scrollTop > 0
                   : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
      }
      return false;
    };

    addEventListener('wheel', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      if (ownScroller(e.target, e.deltaY)) return;

      var unit = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1;
      var from = frame ? goal : window.scrollY;
      var to = Math.max(0, Math.min(limit(), from + e.deltaY * unit));
      /* Already at the end: leave the event alone so the browser can bounce. */
      if (to === from && !frame) return;

      e.preventDefault();
      goal = to;
      if (!frame) {
        at = window.scrollY;
        last = 0;
        frame = requestAnimationFrame(glide);
      }
    }, { passive: false });

    ['keydown', 'pointerdown', 'touchstart'].forEach(function (type) {
      addEventListener(type, stop, { passive: true });
    });
  }
})();
