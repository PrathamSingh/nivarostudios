/*
 * The video cover on the app detail pages (apps/*.html).
 *
 * Everything else those pages do is in site.js, which every page loads. The
 * same rules apply here: no writes to el.style, and nothing that leaves the
 * page unusable if this file never runs.
 */
(function () {
  'use strict';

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
