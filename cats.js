/* Where it went, by category (Kate and Brad, Dec 12): tap the "Where it went" card on Expenses for a page with every
   expense sorted into its category (hotels, transport, food, tours, shopping), each with its total and share, so you can
   check one kind of spending at a time. Tap a category to open it, tap an expense for its details (the same sheet as the
   Expenses list, with Edit and Delete). Reads the list Expenses already has (expenses.js), so it opens instantly. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var X = function () { return window.ppExpenses; };
  var ORDER = ['Accommodation', 'Transportation', 'Food & Drinks', 'Activities & Tours', 'Shopping & Other'];
  var open = {}, scope = 'all';

  var css = document.createElement('style');
  css.textContent =
    '#pp-x .ppx-top>.card.ppx-wgo{cursor:pointer;position:relative}#pp-x .ppx-wgo .ppx-catgo{display:block;margin-top:7px;font-size:12px;font-weight:800;color:var(--accentText)}' +
    '#pp-x .ppx-wgo:focus-visible{outline:3px solid var(--accent);outline-offset:2px}' +
    '#ppx-cats{position:fixed;inset:0;z-index:98000;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(12px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))}' +
    '#ppx-cats .top{display:flex;align-items:center;gap:10px;margin-bottom:12px}' +
    '#ppx-cats .bk{width:44px;height:44px;border-radius:50%;border:0;background:var(--card);color:var(--ink);font-size:22px;box-shadow:0 2px 8px rgba(0,0,0,.06)}' +
    '#ppx-cats h2{margin:0;flex:1;text-align:left;font-family:Fredoka,Nunito,sans-serif;font-weight:500;font-size:24px}' +
    '#ppx-cats .sum{background:var(--card);border-radius:22px;padding:16px;margin-bottom:12px}' +
    '#ppx-cats .sum .tt{font-family:Fredoka,Nunito,sans-serif;font-size:30px;line-height:1.1}#ppx-cats .sum .sb{font-size:13px;color:var(--muted);margin-top:2px}' +
    '#ppx-cats .bar{display:flex;height:14px;border-radius:8px;overflow:hidden;background:var(--chip);margin:12px 0 2px}#ppx-cats .bar i{display:block;height:100%}' +
    '#ppx-cats .scope{display:flex;gap:8px;margin:0 0 12px}#ppx-cats .scope button{flex:1;min-height:42px;border-radius:99px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:800 14px Nunito,sans-serif}' +
    '#ppx-cats .scope button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accentInk)}' +
    '#ppx-cats .cat{background:var(--card);border-radius:20px;margin-bottom:10px;overflow:hidden;border-left:6px solid var(--c)}' +
    '#ppx-cats .ch{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;min-height:72px;padding:12px 14px;border:0;background:none;color:inherit;text-align:left;font:inherit}' +
    '#ppx-cats .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;background:color-mix(in srgb,var(--c) 14%,transparent)}' +
    '#ppx-cats .cxt{font-weight:800;font-size:16px}#ppx-cats .cxn{font-size:12.5px;color:var(--muted);margin-top:1px}' +
    '#ppx-cats .cxm{height:5px;border-radius:3px;background:var(--chip);margin-top:7px;overflow:hidden}#ppx-cats .cxm i{display:block;height:100%;background:var(--c)}' +
    '#ppx-cats .am{text-align:right;font-weight:800;font-size:16px;white-space:nowrap}#ppx-cats .am small{display:block;font-weight:700;font-size:12px;color:var(--muted)}' +
    '#ppx-cats .ch .ar{display:inline-block;margin-left:4px;transition:transform .2s;color:var(--muted)}#ppx-cats .cat.on .ch .ar{transform:rotate(90deg)}' +
    '#ppx-cats .its{border-top:1px solid var(--line)}' +
    '#ppx-cats .it{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;min-height:58px;padding:10px 14px 10px 16px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;text-align:left;font:inherit}' +
    '#ppx-cats .it:last-child{border-bottom:0}#ppx-cats .it .w{font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ppx-cats .it .m{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#ppx-cats .it .a{text-align:right;font-weight:700;font-size:15px;white-space:nowrap}#ppx-cats .it .a small{display:block;font-size:12px;color:var(--muted);font-weight:700}' +
    '#ppx-cats .it .ny{display:inline-block;margin-top:2px;font-size:11px;font-weight:800;border-radius:8px;padding:1px 7px;background:var(--warnSoft);color:var(--warn)}' +
    '#ppx-cats .empty{padding:26px 10px;text-align:center;color:var(--muted)}' +
    '#ppx-cats .note{font-size:12.5px;color:var(--muted);text-align:center;margin:12px 8px 0}' +
    '@media (prefers-reduced-motion:reduce){#ppx-cats .ch .ar{transition:none}}';
  document.head.appendChild(css);

  function local(it, D) { return it.cur === D.local ? Number(it.amt) || 0 : it.local != null && it.local !== '' ? Number(it.local) || 0 : null; }
  function money(n, D) { return D.sym + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function orig(it, D) { return (it.cur === D.home ? D.hsym : it.cur === D.local ? D.sym : it.cur + ' ') + Number(it.amt || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function who(n, D) { return D.me && n === D.me ? 'You' : n; }
  function meta(it, D) {
    var f = it.forr === 'Shared' ? 'shared' : it.forr ? 'for ' + (it.forr === D.me ? 'you' : it.forr) : '';
    return [it.date, it.by ? who(it.by, D) + ' paid' : '', f].filter(Boolean).join(' · ');
  }
  function groups(D) {
    var G = {}, items = (D.items || []).filter(function (it) { return scope === 'all' || it.forr === 'Shared'; });
    items.forEach(function (it, i) {
      var c = it.cat || 'Shopping & Other';
      var g = G[c] || (G[c] = { name: c, list: [], total: 0, notYet: 0, other: 0 });
      var v = local(it, D);
      g.list.push({ it: it, i: (D.items || []).indexOf(it) });
      if (v == null) g.other++; else { g.total += v; if (/^⏳/.test(String(it.status || ''))) g.notYet += v; }
    });
    var list = Object.keys(G).map(function (k) { return G[k]; });
    list.sort(function (a, b) { return b.total - a.total || ORDER.indexOf(a.name) - ORDER.indexOf(b.name); });
    return list;
  }
  function paint(page) {
    var D = X() && X().data(); if (!D) return;
    var ICON = X().ICON || {}, COL = X().COL || {}, G = groups(D), all = G.reduce(function (a, g) { return a + g.total; }, 0);
    var n = G.reduce(function (a, g) { return a + g.list.length; }, 0);
    var h = '<div class="top"><button type="button" class="bk" data-c="back" aria-label="Back to Expenses">‹</button><h2>Where it went</h2></div>' +
      '<div class="scope" role="group" aria-label="Which expenses"><button type="button" data-s="all" aria-pressed="' + (scope === 'all') + '">Everything</button><button type="button" data-s="shared" aria-pressed="' + (scope === 'shared') + '">Shared only</button></div>' +
      '<div class="sum"><div class="tt">' + esc(money(all, D)) + '</div><div class="sb">' + n + ' expense' + (n === 1 ? '' : 's') + (scope === 'shared' ? ', shared ones only' : ', shared and personal') + ' · ' + G.length + ' categor' + (G.length === 1 ? 'y' : 'ies') + '</div>' +
      (all ? '<div class="bar" role="img" aria-label="' + esc(G.map(function (g) { return g.name + ' ' + Math.round(g.total / all * 100) + '%'; }).join(', ')) + '">' +
        G.map(function (g) { return '<i style="width:' + Math.max(1.5, g.total / all * 100) + '%;background:' + (COL[g.name] || '#9AA7B4') + '"></i>'; }).join('') + '</div>' : '') + '</div>';
    if (!G.length) h += '<div class="empty">No expenses here yet.</div>';
    G.forEach(function (g) {
      var c = COL[g.name] || '#9AA7B4', pct = all ? Math.round(g.total / all * 100) : 0, on = !!open[g.name];
      h += '<section class="cat' + (on ? ' on' : '') + '" style="--c:' + c + '">' +
        '<button type="button" class="ch" data-g="' + esc(g.name) + '" aria-expanded="' + on + '">' +
          '<span class="ic" aria-hidden="true">' + (ICON[g.name] || '🧾') + '</span>' +
          '<span style="min-width:0"><span class="cxt">' + esc(g.name) + '</span><span class="cxn" style="display:block">' + g.list.length + ' expense' + (g.list.length === 1 ? '' : 's') + (g.notYet ? ' · ' + esc(money(g.notYet, D)) + ' not paid yet' : '') + '</span>' +
          '<span class="cxm" style="display:block" aria-hidden="true"><i style="width:' + pct + '%"></i></span></span>' +
          '<span class="am">' + esc(money(g.total, D)) + '<small>' + pct + '%<span class="ar" aria-hidden="true">›</span></small></span></button>';
      if (on) h += '<div class="its">' + g.list.map(function (x) {
        var it = x.it, v = local(it, D), two = it.cur !== D.local;
        return '<button type="button" class="it" data-i="' + x.i + '" aria-label="' + esc(it.what + ', ' + orig(it, D) + ', ' + meta(it, D) + '. Tap for details') + '">' +
          '<span style="min-width:0"><span class="w" style="display:block">' + esc(it.what) + '</span><span class="m" style="display:block">' + esc(meta(it, D)) + '</span>' + (/^⏳/.test(String(it.status || '')) ? '<span class="ny">Not paid yet</span>' : '') + '</span>' +
          '<span class="a">' + esc(orig(it, D)) + (two && v != null ? '<small>' + esc(money(v, D)) + '</small>' : '') + '</span></button>';
      }).join('') + '</div>';
      h += '</section>';
    });
    h += '<p class="note">Amounts in ' + esc(D.local) + '. Tap an expense to see it, edit it or delete it.</p>';
    var y = page.scrollTop; page.innerHTML = h; page.scrollTop = y;
  }
  function show() {
    if (!X() || !X().data()) return;
    var page = document.getElementById('ppx-cats');
    if (!page) {
      page = document.createElement('div'); page.id = 'ppx-cats'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'Where it went, by category');
      document.body.appendChild(page);
      page.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.c === 'back') return hide();
        if (b.dataset.s) { scope = b.dataset.s; return paint(page); }
        if (b.dataset.g) { open[b.dataset.g] = !open[b.dataset.g]; return paint(page); }
        if (b.dataset.i) { var it = (X().data().items || [])[+b.dataset.i]; if (it) X().sheet(it); }
      });
    }
    page.hidden = false; paint(page); page.scrollTop = 0;
    var bk = page.querySelector('.bk'); if (bk) bk.focus();
  }
  function hide() { var p = document.getElementById('ppx-cats'); if (p) p.remove(); var c = document.querySelector('#pp-x .ppx-wgo'); if (c) c.focus(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('ppx-cats') && !document.querySelector('.ppx-shade')) hide(); });

  // the Where it went card becomes a button, with a hint under it
  function dress() {
    var c = document.querySelectorAll('#pp-x .ppx-top>.card')[1];
    if (!c || c.classList.contains('ppx-wgo')) return;
    c.classList.add('ppx-wgo'); c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', 'Where it went: see every expense by category');
    var hint = document.createElement('span'); hint.className = 'ppx-catgo'; hint.textContent = 'By category ›'; c.appendChild(hint);
    c.onclick = show; c.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } };
  }
  new MutationObserver(dress).observe(document.body, { childList: true, subtree: true });
  // after an edit or delete the list reloads: the open page follows
  var last = null;
  setInterval(function () { var p = document.getElementById('ppx-cats'), D = X() && X().data(); if (p && D && D !== last) { last = D; paint(p); } }, 700);
  window.ppCats = { open: show };
})();
