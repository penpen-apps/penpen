/* penpen: pull down to refresh, on every page (Kate's Claude, Nov 29 call).
   At the very top of a page, pull down: "Pull to refresh" → "Let go to refresh" → "Refreshing…".
   Letting go marks every screen out of date and reloads the one you're on (window.ppRefresh in index.html),
   asking the server again instead of using the saved copy. Not on Talk (that's a chat), the map, games or open pop-ups. */
(function () {
  'use strict';
  var GO = 70, MAX = 110;
  var css = document.createElement('style');
  css.textContent =
    '#pp-pull{position:fixed;left:50%;top:0;z-index:9000;transform:translate(-50%,-60px);display:flex;align-items:center;gap:8px;' +
    'padding:9px 16px;border-radius:22px;background:var(--card);color:var(--ink);font-weight:700;font-size:14px;' +
    'box-shadow:0 6px 18px rgba(10,25,38,.18);pointer-events:none;opacity:0;transition:transform .2s,opacity .2s}' +
    '#pp-pull.drag{transition:none}' +
    '#pp-pull .ar{display:inline-block;transition:transform .2s;font-size:16px}' +
    '#pp-pull.ready .ar{transform:rotate(180deg)}' +
    '#pp-pull.spin .ar{animation:pp-pull-spin .8s linear infinite}' +
    '@keyframes pp-pull-spin{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion:reduce){#pp-pull,#pp-pull .ar{transition:none}#pp-pull.spin .ar{animation:none}}';
  document.head.appendChild(css);
  var tip = document.createElement('div'); tip.id = 'pp-pull'; tip.setAttribute('role', 'status'); tip.setAttribute('aria-live', 'polite');
  tip.innerHTML = '<span class="ar" aria-hidden="true">↓</span><span class="tx">Pull to refresh</span>';
  function mount() { if (!tip.parentNode && document.body) document.body.appendChild(tip); }
  mount(); document.addEventListener('DOMContentLoaded', mount);
  var tx = tip.querySelector('.tx'), ar = tip.querySelector('.ar');

  function show(y, text, cls) {
    tip.className = cls || ''; tx.textContent = text;
    tip.style.opacity = y > 8 ? '1' : '0';
    tip.style.transform = 'translate(-50%,' + (Math.min(y, MAX) - 46) + 'px)';
  }
  function hide() { tip.className = ''; tip.style.opacity = '0'; tip.style.transform = 'translate(-50%,-60px)'; ar.textContent = '↓'; }

  var s = null, busy = false;
  function scroller(t) {
    if (!t.closest || busy) return null;
    if (t.closest('input,textarea,select,.leaflet-container,#pp-play,.ppx-shade,#pp-me,#pp-talk,.pp-sheet,dialog')) return null;
    var pane = t.closest('.pane.on'); if (!pane || pane.id === 'p-chat') return null;
    var sc = t.closest('.scroll') || pane.querySelector('.scroll');
    return sc && sc.scrollTop <= 0 ? sc : null;
  }
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    var sc = scroller(e.target); if (!sc) { s = null; return; }
    s = { sc: sc, x: e.touches[0].clientX, y: e.touches[0].clientY, pull: 0, on: false };
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!s) return;
    var dx = e.touches[0].clientX - s.x, dy = e.touches[0].clientY - s.y;
    if (!s.on) {
      if (dy < 6 && Math.abs(dx) < 6) return;
      if (dy <= 0 || Math.abs(dx) > dy || s.sc.scrollTop > 0) { s = null; return; }   // scrolling up, or a sideways swipe
      s.on = true;
    }
    s.pull = Math.max(0, dy * 0.55);
    show(s.pull, s.pull >= GO ? 'Let go to refresh' : 'Pull to refresh', 'drag' + (s.pull >= GO ? ' ready' : ''));
  }, { passive: true });
  function end() {
    if (!s) return;
    var go = s.on && s.pull >= GO; s = null;
    if (!go) { hide(); return; }
    refresh();
  }
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', function () { s = null; hide(); }, { passive: true });

  function refresh() {
    if (busy) return; busy = true;
    ar.textContent = '↻'; show(GO, 'Refreshing…', 'spin');
    var pane = document.querySelector('.pane.on'), done = false;
    function finish(text) {
      if (done) return; done = true; obs.disconnect();
      ar.textContent = '✓'; show(GO, text, '');
      setTimeout(function () { hide(); busy = false; }, 900);
    }
    // the page counts as refreshed when its content is redrawn (or after a few seconds, whichever is first)
    var LOADING = /Loading…|Checking every number…|Making the receipt…|Asking penpen/;
    var settle = null, obs = new MutationObserver(function () {
      clearTimeout(settle);
      settle = setTimeout(function () { if (!pane || !LOADING.test(pane.textContent)) finish('Up to date'); }, 400);
    });
    if (pane) obs.observe(pane, { childList: true, subtree: true, characterData: true });
    setTimeout(function () { finish('Up to date'); }, 8000);   // never spin forever
    var did = false;
    try { did = window.ppRefresh ? window.ppRefresh() : (location.reload(), true); }
    catch (x) { finish('Couldn’t refresh just now'); return; }
    if (!did) setTimeout(function () { finish('Up to date'); }, 500);   // a page with nothing to fetch
  }
  window.ppPullRefresh = refresh;   // for tests
})();
