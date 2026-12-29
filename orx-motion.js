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

/* Field titles in Title Case: the label above every input, dropdown, date picker and
   text area, and the field names in detail lists, start each main word with a capital
   ("Expiration date" shows as "Expiration Date"). Small words (of, to, by…) stay lowercase
   unless first, words that already have capitals (CA, AX, ID) are kept, and anything in
   parentheses, like "(optional)", is left as written. Checkbox, radio and switch labels
   are sentences, so they are not changed. */
(function () {
  var SMALL = /^(a|an|and|as|at|but|by|for|in|into|nor|of|on|or|per|the|to|via|vs\.?|with)$/i;
  function cap(w) { return w.replace(/^([“"'(]?)([a-z])/, function (m, p, c) { return p + c.toUpperCase(); }); }
  function title(t) {
    var depth = 0, words = t.split(/(\s+)/), real = words.filter(function (w) { return /\S/.test(w); }), n = 0;
    return words.map(function (w) {
      if (!/\S/.test(w)) return w;
      var i = n++, inP = depth > 0 || /^\(/.test(w);
      depth += (w.match(/\(/g) || []).length - (w.match(/\)/g) || []).length;
      if (inP || /[A-Z]/.test(w) || /^[^a-z]*$/.test(w)) return w;
      if (i > 0 && i < real.length - 1 && SMALL.test(w)) return w;
      return w.split('-').map(cap).join('-');
    }).join('');
  }
  function eligible(el) {
    if (!el || el.__orxTc === 2) return false;
    var txt = (el.textContent || '').trim();
    if (!txt || txt.length > 48 || /[.?!:]$/.test(txt) || txt.split(/\s+/).length > 6) return false;
    if (el.querySelector('input,select,textarea,button,svg,img')) return false;
    return true;
  }
  function apply(el) {
    if (!eligible(el)) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) {
      var v = t.nodeValue; if (!/\S/.test(v)) continue;
      var nv = title(v);
      if (nv !== v) t.nodeValue = nv;
    }
  }
  var CTRL = 'input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),select,textarea,[role=combobox],[role=radiogroup],[aria-haspopup=dialog][class*="date" i],[aria-haspopup=listbox]';
  function fieldLabels() {
    var set = [];
    document.querySelectorAll('label').forEach(function (l) {
      var f = l.htmlFor && document.getElementById(l.htmlFor);
      if (l.querySelector('input[type=checkbox],input[type=radio]') || (f && /checkbox|radio/.test(f.type || ''))) return;
      if (l.querySelector('input[type=file]')) return;
      set.push(l);
    });
    document.querySelectorAll(CTRL).forEach(function (c) {
      if (/search/.test(c.type || '') ) return;
      (c.getAttribute('aria-labelledby') || '').split(/\s+/).forEach(function (id) { var e = id && document.getElementById(id); if (e) set.push(e); });
      var a = c;
      for (var k = 0; k < 4 && a && a !== document.body; k++, a = a.parentElement) {
        var p = a.previousElementSibling;
        if (p) { if (p.tagName !== 'LABEL' && !p.querySelector(CTRL) && eligible(p) && getComputedStyle(p).display !== 'none') set.push(p); break; }
      }
    });
    document.querySelectorAll('dt').forEach(function (d) { set.push(d); });
    return set;
  }
  var raf = 0;
  function run() { raf = 0; fieldLabels().forEach(apply); }
  function start() {
    run();
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.orxTitleCase = title;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Date picker calendars: when there isn't room for a calendar below its field, it opens
   above the field instead, so it is never cut off at the bottom of a page or dialog. */
(function () {
  var raf = 0;
  function clipBox(el) {
    var t = 0, b = window.innerHeight;
    for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowY)) { var r = n.getBoundingClientRect(); t = Math.max(t, r.top); b = Math.min(b, r.bottom); }
    }
    return { t: t, b: b };
  }
  var fixed = [];
  /* Neither above nor below fits inside the dialog: lift the calendar out of the
     dialog's scroll area so it floats over the screen next to its field. */
  function place(pop, dp) {
    var f = dp.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth, H = window.innerHeight, W = window.innerWidth;
    var top = H - f.bottom >= h + 12 ? f.bottom + 6 : Math.max(8, f.top - h - 6);
    var left = Math.max(8, Math.min(f.left, W - w - 8));
    pop.style.setProperty('top', top + 'px', 'important');
    pop.style.setProperty('left', left + 'px', 'important');
    var r = pop.getBoundingClientRect(), dy = r.top - top, dx = r.left - left;
    if (Math.abs(dy) > 1) pop.style.setProperty('top', (top - dy) + 'px', 'important');
    if (Math.abs(dx) > 1) pop.style.setProperty('left', (left - dx) + 'px', 'important');
  }
  function sync() {
    raf = 0;
    fixed = fixed.filter(function (x) { return x.pop.isConnected; });
    document.querySelectorAll('.ax-datepicker').forEach(function (dp) {
      for (var i = 0; i < dp.children.length; i++) {
        var pop = dp.children[i];
        if (getComputedStyle(pop).position !== 'absolute' || pop.offsetHeight < 120 || pop.__orxDp) continue;
        pop.__orxDp = 1;
        var f = dp.getBoundingClientRect(), h = pop.offsetHeight, c = clipBox(dp), below = c.b - f.bottom, above = f.top - c.t;
        if (below >= h + 12) continue;
        if (above >= h + 12) {
          pop.style.setProperty('top', 'auto', 'important');
          pop.style.setProperty('bottom', 'calc(100% + 6px)', 'important');
          continue;
        }
        var w = pop.offsetWidth;
        pop.style.setProperty('position', 'fixed', 'important');
        pop.style.setProperty('bottom', 'auto', 'important');
        pop.style.setProperty('right', 'auto', 'important');
        pop.style.setProperty('width', w + 'px', 'important');
        pop.style.setProperty('z-index', '2000', 'important');
        place(pop, dp);
        fixed.push({ pop: pop, dp: dp });
      }
    });
  }
  function refix() { fixed.forEach(function (x) { if (x.pop.isConnected) place(x.pop, x.dp); }); }
  window.addEventListener('scroll', refix, true);
  window.addEventListener('resize', refix);
  function start() {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sync); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Button loading states: when someone confirms an action in a dialog or form footer
   (Save, Submit, Send, Revoke, Deactivate, Download…), the button shows a spinner and
   what it is doing ("Saving…", "Sending…") for a moment before the action goes through.
   Buttons that already show their own loading state, Cancel/Close buttons, and buttons
   that only open a menu or another dialog are left alone. */
(function () {
  var ACT = /^(add|save|submit|send|resend|process|confirm|revoke|deactivate|reactivate|activate|withdraw|renew|set as default|remove|invite|download|print|approve|reject|apply|update|upload|re-upload|change|delete|create|verify|reissue|retry|mark|assign|restore|resume|pause|snooze|export)\b/i;
  var OWN = /^(affirm signature|add and send email|send to \d+ recipients|send to ax now|send \d+ orders?|export\b|resend to \d+ selected|confirm and submit|check record|send code|verify and continue|resend code|download pdf|download digital certificate)/i;
  var NOT = /^(cancel|close|back|dismiss|done|no\b|keep|go back|not now)/i;
  var ING = { submit: 'Submitting', set: 'Setting', 're-upload': 'Re-uploading', print: 'Preparing to print', download: 'Preparing download', invite: 'Sending invite', add: 'Adding', export: 'Exporting' };
  function busyText(t) {
    var w = t.split(/\s+/)[0].toLowerCase(), v = ING[w];
    if (!v) v = w.charAt(0).toUpperCase() + (/[^e]e$/.test(w) ? w.slice(1, -1) : w.slice(1)) + 'ing';
    if (w === 'set' && /default/i.test(t)) v = 'Setting as default';
    if (w === 'remove' && /default/i.test(t)) v = 'Removing default';
    return v + '…';
  }
  var st = document.createElement('style');
  st.textContent = '.orx-btn-busy{pointer-events:none!important;cursor:progress!important}' +
    '.orx-btn-busy>*{display:none!important}' +
    '.orx-btn-busy::before{content:"";flex:0 0 auto;width:16px;height:16px;margin-right:8px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:orxSpin .7s linear infinite}' +
    '.orx-btn-busy::after{content:attr(data-orx-busy-text);white-space:nowrap}' +
    '@keyframes orxSpin{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){.orx-btn-busy::before{animation-duration:1.6s}}';
  (document.head || document.documentElement).appendChild(st);
  var live = document.createElement('div');
  live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  function label(b) { return (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim(); }
  function inFooterOrDialog(b) {
    if (b.closest('[role=dialog],[aria-modal=true],dialog')) return true;
    var p = b.parentElement;
    for (var k = 0; k < 3 && p; k++, p = p.parentElement) {
      var bs = p.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if (bs[i] !== b && /^cancel\b/i.test(label(bs[i]))) return true;
    }
    return false;
  }
  function eligible(b) {
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || (b.type === 'submit' && b.form)) return false;
    if (b.hasAttribute('aria-haspopup') || b.hasAttribute('aria-expanded') || b.closest('[role=menu],[role=tablist],[role=listbox],nav')) return false;
    var t = label(b);
    if (!t || t.length > 40 || NOT.test(t) || OWN.test(t) || !ACT.test(t)) return false;
    if (b.getAttribute('aria-busy') === 'true' || b.querySelector('[role=status],.ax-spinner,[class*=spinner i]')) return false;
    return inFooterOrDialog(b);
  }
  document.addEventListener('click', function (e) {
    if (e.__orxReplay || e.button !== 0) return;
    var b = e.target && e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('orx-btn-busy')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!eligible(b)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var txt = busyText(label(b)), mw = b.style.minWidth;
    b.style.minWidth = b.offsetWidth + 'px';
    b.setAttribute('data-orx-busy-text', txt);
    b.classList.add('orx-btn-busy'); b.setAttribute('aria-busy', 'true');
    if (!live.isConnected) document.body.appendChild(live);
    live.textContent = txt;
    setTimeout(function () {
      b.classList.remove('orx-btn-busy'); b.removeAttribute('aria-busy'); b.removeAttribute('data-orx-busy-text'); b.style.minWidth = mw;
      var ev = new MouseEvent('click', { bubbles: true, cancelable: true, view: window });
      ev.__orxReplay = 1;
      if (b.isConnected) b.dispatchEvent(ev);
    }, 800);
  }, true);
})();

/* Phones: tab rows scroll sideways instead of running off the screen. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (max-width:640px){.ax-tabs{max-width:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ax-tabs::-webkit-scrollbar{display:none}.ax-tabs>*{flex:0 0 auto}}';
  (document.head || document.documentElement).appendChild(st);
})();

/* Content icons: load the Untitled UI icon set (orx-icons.css) next to this script. */
(function () {
  try {
    var src = (document.currentScript && document.currentScript.src) || '';
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = src ? src.replace(/orx-motion\.js(\?.*)?$/, 'orx-icons.css') : 'orx-icons.css';
    (document.head || document.documentElement).appendChild(l);
  } catch (e) {}
})();
