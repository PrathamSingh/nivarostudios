/*
 * Runs before first paint, so a dark-mode visitor never sees a white flash.
 *
 * Loaded as a blocking <script src> in <head> rather than inline: an inline
 * block would force 'unsafe-inline' into this page's script-src, and the only
 * reason the home page still carries that is history. A synchronous external
 * script runs at exactly the same moment and costs one cached request.
 */
(function () {
  document.documentElement.classList.add('js');
  try {
    var saved = localStorage.getItem('nivaro-theme');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.dataset.theme = saved;
    }
  } catch (e) {
    /* private mode: fall back to the OS preference */
  }
})();
