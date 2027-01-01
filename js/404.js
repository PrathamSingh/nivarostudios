/*
 * Show what was actually asked for. Written with textContent, never innerHTML:
 * the path comes from the address bar, so treating it as markup would let a
 * crafted link inject into this page.
 */
try {
  var path = location.pathname + location.search;
  if (path && path !== '/404.html' && path !== '/') {
    document.getElementById('nf-url').textContent = path.slice(0, 120);
    document.getElementById('nf-path').hidden = false;
  }
} catch (e) { /* leave it hidden */ }
