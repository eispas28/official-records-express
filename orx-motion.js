/* ORX micro-interactions: marks the page as loading while its top loading bar shows,
   so orx-motion.css can draw skeleton rows in the tables. */
(function () {
  var raf = 0;
  function sync() {
    raf = 0;
    var busy = !!document.querySelector('[style*="orxBar"]');
    document.body.classList.toggle('orx-loading', busy);
  }
  function start() {
    sync();
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sync); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* Full-screen modal dimming: when a dialog's dark overlay is open in this page,
   ask the ORX app shell to dim its side menu too, so the overlay covers the whole
   screen. Clicking the dimmed menu acts like clicking the overlay (closes the dialog). */
(function () {
  var inShell = false;
  try { inShell = window.parent !== window && /shell\.html$/.test(window.parent.location.pathname); } catch (e) {}
  if (!inShell) return;
  var last = null, el = null, raf = 0;
  function alpha(c) { var m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; var p = m[1].split(','); return p.length > 3 ? parseFloat(p[3]) : 1; }
  function find() {
    var W = window.innerWidth, H = window.innerHeight, all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.offsetWidth < W * 0.95 || n.offsetHeight < H * 0.95) continue;
      var cs = getComputedStyle(n);
      if (cs.position !== 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
      var a = alpha(cs.backgroundColor);
      if (a > 0.15 && a < 0.95) return { n: n, bg: cs.backgroundColor, blur: cs.backdropFilter || cs.webkitBackdropFilter || '' };
    }
    return null;
  }
  function sync() {
    raf = 0;
    var f = find(); el = f && f.n;
    var key = f ? f.bg + '|' + f.blur : '';
    if (key === last) return;
    last = key;
    try { window.parent.postMessage({ orxDim: !!f, bg: f ? f.bg : '', blur: f ? f.blur : '' }, '*'); } catch (e) {}
  }
  function start() {
    sync();
    var t2 = 0; new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sync); clearTimeout(t2); t2 = setTimeout(sync, 320); })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'open', 'aria-hidden'] });
  }
  window.addEventListener('message', function (e) {
    if (e.data && e.data.orxDimClick && el) {
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
  });
  window.addEventListener('pagehide', function () { try { window.parent.postMessage({ orxDim: false }, '*'); } catch (e) {} });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
