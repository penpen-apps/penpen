/* penpen Expenses screen (Kate's Claude, Nov 29 call):
   - the latest expenses come first, newest at the top
   - Total spent and Where the money went sit small, side by side
   - Check the numbers and Group receipt are right there, not hidden under Details
   - tap an expense for its details; swipe it left for Edit and Delete (both still ask "Are you sure?" first)
   - who owes who moves off this page: what you owe is on your Profile, the full breakdown is in the Group receipt
   The old Money page stays underneath, hidden, and comes back by itself if the new list can't load. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var D = null, F = null, SHOW = 30, busy = false, tried = 0, waiting = null;
  var ICON = { 'Accommodation': '🏨', 'Food & Drinks': '🍜', 'Transportation': '🚌', 'Activities & Tours': '🎟️', 'Shopping & Other': '🛍️' };
  var COL = { 'Accommodation': '#237566', 'Activities & Tours': '#F4A62A', 'Transportation': '#2E6F84', 'Food & Drinks': '#E46F5A', 'Shopping & Other': '#8A79C2' };
  var PAID = ['Paid', 'Not yet', 'Paid back'];

  /* ---------- look ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#p-money.ppx-on #money,#p-money.ppx-on .moneybtns,#p-money.ppx-on #pp-mtip,#p-money.ppx-on #pp-morebtn,#p-money.ppx-on #to-add{display:none!important}' +
    '#pp-x{padding-bottom:12px}' +
    '#pp-x .ppx-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:10px;margin-bottom:10px}' +
    '#pp-x .ppx-top>.card{margin:0;padding:12px 14px;min-width:0}' +
    '#pp-x .k{font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}' +
    '#pp-x .ppx-swap{float:right;margin:-6px -6px 0 0;min-width:44px;min-height:32px;border:0;border-radius:99px;background:rgba(35,117,102,.12);color:#1D5E52;font:800 12px Nunito,sans-serif}#pp-x .ppx-v{font-family:Fredoka,Nunito,sans-serif;font-weight:500;font-size:26px;line-height:1.15;margin:4px 0 0;white-space:nowrap;overflow:hidden;clear:both}' +
    '#pp-x .ppx-sub{font-size:13px;color:var(--muted)}' +
    '#pp-x .ppx-mini{margin-top:8px;font-size:12px;color:var(--muted);line-height:1.5}' +
    '#pp-x .ppx-mini b{color:var(--ink);font-weight:700}' +
    '#pp-x .ppx-bar{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--chip);margin:8px 0 8px}' +
    '#pp-x .ppx-bar i{display:block;height:100%}' +
    '#pp-x .ppx-leg{display:flex;flex-direction:column;gap:3px;font-size:12px}' +
    '#pp-x .ppx-leg span{display:flex;align-items:center;gap:6px;min-width:0}' +
    '#pp-x .ppx-leg em{font-style:normal;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#pp-x .ppx-leg b{font-weight:700}' +
    '#pp-x .ppx-dot{width:8px;height:8px;border-radius:50%;flex:none}' +
    '#pp-x .ppx-acts{display:flex;gap:8px;overflow-x:auto;margin:0 -2px 14px;padding:2px;scrollbar-width:none}' +
    '#pp-x .ppx-acts::-webkit-scrollbar{display:none}' +
    '#pp-x .ppx-acts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;overflow:visible}#pp-x .ppx-acts button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:46px;padding:0 8px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;font-size:14px;white-space:nowrap}' +
    '#pp-x .ppx-add{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:var(--accent);color:var(--accentInk);font-weight:700;font-size:15px}' +
    '#pp-x .ppx-acts button.p{background:var(--accent);border-color:var(--accent);color:var(--accentInk)}' +
    '#pp-x .ppx-badge{background:var(--sun);color:var(--sunInk);border-radius:10px;padding:1px 7px;font-size:12px}' +
    '#pp-x .ppx-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 2px 8px 4px}#pp-x .ppx-h small{display:block}' +
    '#pp-x .ppx-h h3{margin:0;font-family:Fredoka,Nunito,sans-serif;font-weight:500;font-size:20px}' +
    '#pp-x .ppx-h small{color:var(--muted);font-size:12px}' +
    '#pp-x .ppx-list{background:var(--card);border-radius:20px;overflow:hidden}' +
    '#pp-x .ppx-row{position:relative;border-bottom:1px solid var(--line);overflow:hidden}' +
    '#pp-x .ppx-row:last-child{border-bottom:0}' +
    '#pp-x .ppx-row .ppx-sw{position:absolute;top:0;right:0;bottom:0;display:flex}' +
    '#pp-x .ppx-row .ppx-sw button{width:72px;border:0;font-weight:700;font-size:13px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}' +
    '#pp-x .ppx-row .ppx-sw .e{background:#2E6F84}#pp-x .ppx-row .ppx-sw .d{background:#C2453A}' +
    '#pp-x .ppx-it{position:relative;z-index:1;display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;min-height:64px;padding:10px 14px;border:0;background:var(--card);text-align:left;touch-action:pan-y;transition:transform .2s}' +
    '#pp-x .ppx-row.drag .ppx-it{transition:none}' +
    '#pp-x .ppx-ic{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px}' +
    '#pp-x .ppx-w{font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#pp-x .ppx-m{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#pp-x .ppx-a{text-align:right;font-weight:700;font-size:15px;white-space:nowrap}' +
    '#pp-x .ppx-chip{display:inline-block;margin-top:3px;font-size:11px;font-weight:700;border-radius:8px;padding:1px 7px;background:var(--chip);color:var(--muted)}' +
    '#pp-x .ppx-chip.w{background:var(--warnSoft);color:var(--warn)}' +
    '#pp-x .ppx-more{display:block;width:100%;min-height:48px;border:0;background:none;color:var(--accentText);font-weight:700;font-size:14px}' +
    '#pp-x .ppx-empty{padding:22px 18px;text-align:center;color:var(--muted)}' +
    '#pp-x .ppx-tip{margin:10px 4px 0;font-size:13px;color:var(--muted);text-align:center}' +
    'body.pp-viewer #pp-x .ppx-sw,body.pp-viewer #pp-x [data-a="add"],body.pp-viewer .ppx-sheet .ppx-btns{display:none!important}' +
    /* the details sheet */
    '.ppx-shade{position:fixed;inset:0;z-index:99000;background:rgba(10,25,38,.45);display:flex;align-items:flex-end;justify-content:center}' +
    '.ppx-sheet{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--bg);color:var(--ink);border-radius:24px 24px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom))}' +
    '.ppx-sheet .grab{width:44px;height:5px;border-radius:3px;background:var(--line);margin:0 auto 12px}' +
    '.ppx-sheet .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}' +
    '.ppx-sheet .hd .ppx-ic{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none}' +
    '.ppx-sheet h2{margin:0;font-family:Fredoka,Nunito,sans-serif;font-weight:500;font-size:22px;line-height:1.2;overflow-wrap:anywhere}' +
    '.ppx-sheet .amt{font-family:Fredoka,Nunito,sans-serif;font-size:30px;margin:2px 0 12px}' +
    '.ppx-sheet dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;margin:0 0 14px;background:var(--card);border-radius:18px;padding:14px 16px}' +
    '.ppx-sheet dt{color:var(--muted);font-size:14px}.ppx-sheet dd{margin:0;font-weight:600;overflow-wrap:anywhere}' +
    '.ppx-sheet .ppx-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.ppx-sheet button.b{min-height:50px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;font-size:16px}' +
    '.ppx-sheet button.b.p{background:var(--accent);border-color:var(--accent);color:var(--accentInk)}' +
    '.ppx-sheet button.b.d{background:#C2453A;border-color:#C2453A;color:#fff}' +
    '.ppx-sheet button.b.full{grid-column:1/-1}' +
    '.ppx-sheet label{display:block;font-size:12px;font-weight:700;letter-spacing:.05em;color:var(--muted);margin:12px 0 5px;text-transform:uppercase}' +
    '.ppx-sheet input,.ppx-sheet select,.ppx-sheet textarea{width:100%;min-height:48px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);padding:10px 12px;font-size:16px}' +
    '.ppx-sheet .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.ppx-sheet .two>div{min-width:0;overflow:hidden;padding:3px;margin:-3px}.ppx-sheet .ppx-date{position:relative;display:flex;align-items:center;gap:6px;min-height:48px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);padding:10px 12px;font-size:16px;overflow:hidden}.ppx-sheet .ppx-date span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ppx-sheet .ppx-date i{font-style:normal;font-size:15px}.ppx-sheet .ppx-date:focus-within{border-color:var(--accent)}.ppx-sheet .ppx-date input{position:absolute;top:0;left:0;width:100%;height:100%;min-height:0;opacity:0;border:0;padding:0;margin:0;cursor:pointer}' +
    '.ppx-sheet .ask{background:var(--card);border:3px solid var(--sun);border-radius:18px;padding:14px;margin:6px 0 12px}' +
    '.ppx-sheet .ask .kk{font-size:12px;font-weight:700;letter-spacing:.06em;color:var(--muted)}' +
    '.ppx-sheet .ask .tt{font-weight:700;margin:4px 0 6px}' +
    '.ppx-sheet .ask .ln{font-size:14px;margin:3px 0}.ppx-sheet .ask .ln s{color:var(--muted)}' +
    '.ppx-sheet .msg{min-height:20px;margin:8px 0 0;font-size:14px;color:var(--warn)}' +
    /* Profile: what you owe */
    '#pp-me .ppx-owe{background:var(--card);border-radius:18px;padding:14px 16px;margin:12px 0}' +
    '#pp-me .ppx-owe .ln{font-weight:700;font-size:16px;margin:4px 0}' +
    '#pp-me .ppx-owe button{margin-top:8px;border:0;background:none;padding:0;color:var(--accentText);font-weight:700;font-size:14px}' +
    '@media (max-width:360px){#pp-x .ppx-acts button{white-space:normal;line-height:1.15;font-size:13px;padding:4px 6px;text-align:center}}' +
    '@media (prefers-reduced-motion:reduce){#pp-x .ppx-it{transition:none}}';
  document.head.appendChild(css);

  /* ---------- helpers ---------- */
  function sym(cur) { return D && cur === D.home ? D.hsym : D ? D.sym : ''; }
  function amt(n, cur) { return sym(cur) + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function tint(cat) { return (COL[cat] || '#9AA7B4') + '22'; }
  function chip(it) {
    var s = String(it.status || '');
    if (/^⏳/.test(s)) return '<span class="ppx-chip w">Not paid yet</span>';
    if (/^⚠/.test(s)) return '<span class="ppx-chip w">Needs a look</span>';
    if (/^🔁/.test(s)) return '<span class="ppx-chip">Covered</span>';
    if (/^👛/.test(s)) return '<span class="ppx-chip">Pocket money</span>';
    if (/^👤/.test(s)) return '<span class="ppx-chip">Personal</span>';
    return '';
  }
  function who(n) { return D && D.me && n === D.me ? 'You' : n; }
  function meta(it) {
    var by = it.by ? who(it.by) + ' paid' : 'Not sure who paid';
    var f = it.forr === 'Shared' ? 'shared' : it.forr ? 'for ' + (D && it.forr === D.me ? 'you' : it.forr) : '';
    return [it.date, by, f].filter(Boolean).join(' · ');
  }
  function toast(t) {
    var d = document.createElement('div'); d.className = 'pp-ptoast'; d.setAttribute('role', 'status'); d.style.zIndex = '99001'; d.textContent = t;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4200);
  }
  function call(fn, args) { return window.ppCall ? window.ppCall(fn, args || []) : Promise.reject(new Error('penpen is still starting')); }

  /* ---------- the page ---------- */
  // which currency the Total spent card shows big: the trip's local one (default) or your home one; this phone remembers
  function homeBig() { try { return localStorage.getItem('pp_x_big') === 'home' && !!(D && D.totalSub); } catch (e) { return false; } }
  function draw() {
    var pane = $('p-money'), sc = pane && pane.querySelector('.scroll'); if (!sc || !D) return;
    var box = $('pp-x'); if (!box) { box = document.createElement('div'); box.id = 'pp-x'; sc.insertBefore(box, sc.firstChild); }
    var cats = D.cats || [], tot = cats.reduce(function (a, c) { return a + c.amt; }, 0);
    var leg = cats.slice(0, 3).map(function (c) {
      return '<span><i class="ppx-dot" style="background:' + (COL[c.name] || '#9AA7B4') + '"></i><em>' + esc(c.name) + '</em><b>' + Math.round(c.amt / tot * 100) + '%</b></span>';
    }).join('') + (cats.length > 3 ? '<span class="ppx-sub">+' + (cats.length - 3) + ' more</span>' : '');
    var mini = [];
    // what's still to pay, as an amount ("+ ₱17,096 still to pay"); the Sheet sends it in notYet or notYetSub, the other may be a count ("3 entries")
    var owe = [D.notYet, D.notYetSub].map(function (s) { return String(s || '').trim(); }).filter(function (s) { return /^[^\d\s]+\s?[\d,.]*[1-9][\d,.]*$/.test(s); })[0];
    if (owe) mini.push('+ <b>' + esc(owe) + '</b> still to pay');
    if (D.hasPocket && D.pocket) mini.push('👛 Pocket left <b>' + esc(D.pocket) + '</b>');
    var items = D.items || [];
    box.innerHTML =
      '<div class="ppx-top">' +
        '<div class="card"><div class="k">Total spent' + (D.totalSub ? '<button type="button" class="ppx-swap" data-a="swap" aria-label="Show ' + esc(homeBig() ? D.local : D.home) + ' bigger">⇄ ' + esc(homeBig() ? D.sym : D.hsym) + '</button>' : '') + '</div>' +
          '<div class="ppx-v">' + esc((homeBig() ? D.totalSub : D.total) || '—') + '</div>' + (D.totalSub ? '<div class="ppx-sub">' + esc(homeBig() ? D.total : D.totalSub) + '</div>' : '') +
          (mini.length ? '<div class="ppx-mini">' + mini.join('<br>') + '</div>' : '') + '</div>' +
        '<div class="card"><div class="k">Where it went</div>' + (tot ? '<div class="ppx-bar" role="img" aria-label="' + esc(cats.map(function (c) { return c.name + ' ' + Math.round(c.amt / tot * 100) + '%'; }).join(', ')) + '">' +
          cats.map(function (c) { return '<i style="width:' + Math.max(2, c.amt / tot * 100) + '%;background:' + (COL[c.name] || '#9AA7B4') + '"></i>'; }).join('') + '</div><div class="ppx-leg">' + leg + '</div>'
          : '<div class="ppx-sub" style="margin-top:8px">Nothing shared spent yet.</div>') + '</div>' +
      '</div>' +
      '<div class="ppx-acts" role="group" aria-label="Check the money">' +
        '<button type="button" data-a="audit">🧾 Check the numbers' + (D.needs ? ' <span class="ppx-badge">' + D.needs + '</span>' : '') + '</button>' +
        '<button type="button" data-a="rcpt">🖨 Group receipt</button>' +
      '</div>' +
      '<div class="ppx-h"><div><h3>Latest expenses</h3><small>' + (items.length ? items.length + ' · tap for details, swipe left to edit' : '') + '</small></div>' +
        '<button type="button" class="ppx-add" data-a="add" aria-label="Add an expense">➕ Add</button></div>' +
      '<div class="ppx-list">' + (items.length ? items.slice(0, SHOW).map(row).join('') +
        (items.length > SHOW ? '<button type="button" class="ppx-more" data-a="more">Show all ' + items.length + ' ›</button>' : '')
        : '<div class="ppx-empty">No expenses yet.<br>Tap ➕ Add, or tell penpen “Lunch 450, I paid.”</div>') + '</div>' +
      '<p class="ppx-tip">Or just tell penpen: “Lunch 450, I paid.”</p>';
    pane.classList.add('ppx-on');
    fitTotal();
  }
  // Total spent always fits on one line (Kate, Nov 30: ₱17,178.17 broke in two): the number shrinks until it fits
  var fitRO = window.ResizeObserver ? new ResizeObserver(function () { fitTotal(); }) : null;
  function fitTotal() {
    var v = document.querySelector('#pp-x .ppx-v'); if (!v) return;
    if (fitRO && !v.ppFit) { v.ppFit = 1; fitRO.observe(v); }
    if (!v.clientWidth) return;   // the page is hidden: fits when it shows
    var f = 26; v.style.fontSize = f + 'px';
    while (v.scrollWidth > v.clientWidth + 1 && f > 13) v.style.fontSize = (--f) + 'px';
  }
  function row(it, i) {
    return '<div class="ppx-row" data-i="' + i + '"><div class="ppx-sw" aria-hidden="true"><button type="button" class="e" data-a="edit" tabindex="-1">✏️<span>Edit</span></button><button type="button" class="d" data-a="del" tabindex="-1">🗑<span>Delete</span></button></div>' +
      '<button type="button" class="ppx-it" data-a="open" aria-label="' + esc(it.what + ', ' + amt(it.amt, it.cur) + ', ' + meta(it) + '. Tap for details') + '">' +
      '<span class="ppx-ic" style="background:' + tint(it.cat) + '">' + (ICON[it.cat] || '🧾') + '</span>' +
      '<span style="min-width:0"><span class="ppx-w" style="display:block">' + esc(it.what) + '</span><span class="ppx-m" style="display:block">' + esc(meta(it)) + '</span></span>' +
      '<span class="ppx-a">' + esc(amt(it.amt, it.cur)) + '<br>' + chip(it) + '</span></button></div>';
  }

  function load() {
    if (busy) return; busy = true;
    if (!(window.google && google.script && google.script.run)) { busy = false; return; }
    google.script.run.withSuccessHandler(function (d) {
      busy = false;
      if (!d || !Array.isArray(d.items)) return;   // an older server: keep the old Money page
      D = d; draw();
      if (waiting) { var w = waiting; waiting = null; w(); }
    }).withFailureHandler(function () { busy = false; /* keep whatever is showing; the old page is still underneath */ }).penpenExpenseList();
  }
  // the old page reloads after every change (chat, voice, forms): reload the list with it
  var t0 = null;
  function watch() {
    var m = $('money'); if (!m) return setTimeout(watch, 300);
    new MutationObserver(function () {
      if (!m.querySelector('.card,.stats')) return;   // "Loading…" or an error: wait for the real page
      clearTimeout(t0); t0 = setTimeout(load, 60);
    }).observe(m, { childList: true });
    if (m.querySelector('.card,.stats')) load();
  }
  watch();

  /* ---------- taps and swipes on the page ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#pp-x [data-a]'); if (!b) return;
    var a = b.dataset.a, r = b.closest('.ppx-row'), it = r && D ? D.items[+r.dataset.i] : null;
    if (r && r.classList.contains('open') && a === 'open') { shut(r); return; }
    if (a === 'add') { var ta = $('to-add'); if (ta && ta.onclick) ta.onclick(); return; }
    if (a === 'swap') { try { localStorage.setItem('pp_x_big', homeBig() ? 'local' : 'home'); } catch (e) {} draw(); return; }
    if (a === 'audit') { var au = $('to-audit'); if (au) au.click(); return; }
    if (a === 'rcpt') { var rc = $('to-rcpt'); if (rc) rc.click(); return; }
    if (a === 'more') { SHOW = 1e9; draw(); return; }
    if (!it) return;
    if (a === 'open') sheet(it, 'view');
    if (a === 'edit') { shut(r); sheet(it, 'edit'); }
    if (a === 'del') { shut(r); sheet(it, 'del'); }
  });
  function shut(r) { r.classList.remove('open'); var it = r.querySelector('.ppx-it'); if (it) it.style.transform = ''; }
  var sw = null;
  document.addEventListener('pointerdown', function (e) {
    var it = e.target.closest && e.target.closest('#pp-x .ppx-it'); if (!it || document.body.classList.contains('pp-viewer')) return;
    var r = it.parentNode;
    [].forEach.call(document.querySelectorAll('#pp-x .ppx-row.open'), function (o) { if (o !== r) shut(o); });
    sw = { r: r, it: it, x: e.clientX, y: e.clientY, base: r.classList.contains('open') ? -144 : 0, on: false };
  });
  document.addEventListener('pointermove', function (e) {
    if (!sw) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 8) return; sw.on = true; sw.r.classList.add('drag'); }
    sw.it.style.transform = 'translateX(' + Math.min(0, Math.max(-160, sw.base + dx)) + 'px)';
  });
  function up(e) {
    if (!sw) return;
    var s = sw; sw = null; s.r.classList.remove('drag');
    if (!s.on) return;
    var dx = (e && e.clientX != null ? e.clientX : s.x) - s.x, open = s.base + dx < -60;
    s.r.classList.toggle('open', open); s.it.style.transform = open ? 'translateX(-144px)' : '';
    // a swipe isn't a tap: don't also open the details
    var stop = function (ev) { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', stop, true); };
    document.addEventListener('click', stop, true); setTimeout(function () { document.removeEventListener('click', stop, true); }, 350);
  }
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', function () { if (sw) { sw.r.classList.remove('drag'); shut(sw.r); sw = null; } });

  /* ---------- the details sheet: see, edit, delete ---------- */
  function sheet(it, mode) {
    var old = document.querySelector('.ppx-shade'); if (old) old.remove();
    var shade = document.createElement('div'); shade.className = 'ppx-shade';
    var w = document.createElement('div'); w.className = 'ppx-sheet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', it.what);
    shade.appendChild(w); document.body.appendChild(shade);
    var back = document.activeElement;
    function close() { shade.remove(); document.removeEventListener('keydown', key); if (back && back.focus) try { back.focus(); } catch (x) {} }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    shade.addEventListener('click', function (e) { if (e.target === shade) close(); });
    var head = '<div class="grab"></div><div class="hd"><span class="ppx-ic" style="background:' + tint(it.cat) + '">' + (ICON[it.cat] || '🧾') + '</span><h2>' + esc(it.what) + '</h2></div>';

    function view() {
      var f = [['Date', it.date], ['Category', it.cat], ['Paid by', it.by ? who(it.by) : 'Not sure yet'], ['For', it.forr === 'Shared' ? 'Shared by everyone' : who(it.forr)],
        ['Paid?', it.paid], ['Status', String(it.status || '').replace(/^\W+/, '') + (it.entry ? ' · ' + it.entry : '')], ['Notes', it.notes], ['Added by', it.addedBy]];
      if (it.cur !== D.local && it.local != null) f.splice(1, 0, ['In ' + D.local, amt(it.local, D.local)]);
      w.innerHTML = head + '<div class="amt">' + esc(amt(it.amt, it.cur)) + '</div><dl>' +
        f.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' +
        '<div class="ppx-btns"><button type="button" class="b" data-x="edit">✏️ Edit</button><button type="button" class="b" data-x="del">🗑 Delete</button>' +
        '<button type="button" class="b full" data-x="close">Close</button></div>';
      w.querySelector('[data-x="close"]').focus();
    }
    function form() {
      w.innerHTML = head + '<div class="ppx-sub" style="color:var(--muted)">Loading…</div>';
      (F ? Promise.resolve(F) : call('penpenFormData')).then(function (fd) {
        F = fd;
        var curs = (fd.curs || [D.local, D.home]).filter(Boolean), cats = fd.cats || Object.keys(ICON), ppl = fd.people || D.people || [];
        // a value the lists don't know (an old category, a name spelled differently) stays as it is instead of silently changing
        function opt(list, v) { if (v != null && v !== '' && !list.some(function (o) { return String(Array.isArray(o) ? o[0] : o) === String(v); })) list = [v].concat(list); return list.map(function (o) { var val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join(''); }
        var day = /^\d{4}-\d{2}-\d{2}$/.test(it.key) ? it.key : '';
        // the date shows in our own box; the phone's date picker sits invisibly on top (iPhone date boxes won't shrink to fit)
        function dayText(d) { if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return 'Pick a date'; return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
        w.innerHTML = head +
          '<label for="ppx-w">What / place</label><input id="ppx-w" value="' + esc(it.what) + '">' +
          '<div class="two"><div><label for="ppx-a">Amount</label><input id="ppx-a" type="number" inputmode="decimal" step="0.01" min="0" value="' + esc(it.amt) + '"></div>' +
          '<div><label for="ppx-c">Currency</label><select id="ppx-c">' + opt(curs, it.cur) + '</select></div></div>' +
          '<div class="two"><div><label for="ppx-d">Date</label><div class="ppx-date"><span id="ppx-dt">' + esc(dayText(day)) + '</span><i aria-hidden="true">📅</i><input id="ppx-d" type="date" value="' + esc(day) + '"></div></div>' +
          '<div><label for="ppx-p">Paid?</label><select id="ppx-p">' + opt(PAID, it.paid) + '</select></div></div>' +
          '<label for="ppx-k">Category</label><select id="ppx-k">' + opt(cats, it.cat) + '</select>' +
          '<div class="two"><div><label for="ppx-b">Paid by</label><select id="ppx-b">' + opt([['', 'Not sure yet']].concat(ppl).concat(['Pocket money']), it.by) + '</select></div>' +
          '<div><label for="ppx-f">For</label><select id="ppx-f">' + opt(['Shared'].concat(ppl), it.forr) + '</select></div></div>' +
          '<label for="ppx-n">Notes</label><input id="ppx-n" value="' + esc(it.notes) + '">' +
          '<div class="msg" role="alert"></div>' +
          '<div class="ppx-btns" style="margin-top:12px"><button type="button" class="b" data-x="view">Cancel</button><button type="button" class="b p" data-x="save">Check changes</button></div>';
        $('ppx-d').addEventListener('change', function () { $('ppx-dt').textContent = dayText(this.value); });
        $('ppx-d').addEventListener('input', function () { $('ppx-dt').textContent = dayText(this.value); });
        $('ppx-w').focus();
      }, function (e) { w.innerHTML = head + '<div class="msg">⚠️ ' + esc(e.message) + '</div><div class="ppx-btns"><button type="button" class="b full" data-x="view">Back</button></div>'; });
    }
    function changes() {
      var c = {}, v;
      v = $('ppx-w').value.trim(); if (v && v !== it.what) c.what = v;
      v = $('ppx-a').value; if (Number(v) > 0 && Number(v) !== Number(it.amt)) c.amount = v;
      v = $('ppx-c').value; if (v && v !== it.cur) c.currency = v;
      v = $('ppx-d').value; if (v && v !== it.key) c.date = v;
      v = $('ppx-p').value; if (v && v !== it.paid) c.paid = v;
      v = $('ppx-k').value; if (v && v !== it.cat) c.category = v;
      v = $('ppx-b').value; if (v !== it.by) c.paid_by = v;
      v = $('ppx-f').value; if (v && v !== it.forr) c['for'] = v;
      v = $('ppx-n').value.trim(); if (v !== it.notes) c.notes = v;
      return c;
    }
    function ask(kind, ch) {
      var msg = w.querySelector('.msg'), btn = w.querySelector('[data-x="save"],[data-x="delnow"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; }
      call('penpenExpenseAsk', [kind, it.row, it.what, ch || {}]).then(function (r) {
        if (!r || !r.confirm) {   // nothing to change, or a plain answer
          if (msg) msg.textContent = (r && r.replies && r.replies[0]) || 'Nothing to change.';
          if (btn) { btn.disabled = false; btn.textContent = kind === 'edit' ? 'Check changes' : 'Delete'; }
          return;
        }
        var c = r.confirm;
        w.innerHTML = head + '<div class="ask" role="group" aria-label="' + esc(c.kicker) + '"><div class="kk">' + esc(c.kicker) + '</div><div class="tt">' + esc(c.title) + '</div>' +
          (c.lines || []).map(function (l) { return '<div class="ln">' + (l.label ? esc(l.label) + ': ' : '') + (l.from ? '<s>' + esc(l.from) + '</s> → ' : '') + esc(l.to) + '</div>'; }).join('') + '</div>' +
          '<div class="msg" role="alert"></div>' +
          '<div class="ppx-btns"><button type="button" class="b" data-x="no">' + esc(c.no || 'No') + '</button><button type="button" class="b ' + (c.danger ? 'd' : 'p') + '" data-x="yes">' + esc(c.yes || 'Yes') + '</button></div>';
        w.querySelector('[data-x="no"]').focus();
        w.dataset.id = c.id;
      }, function (e) {
        if (msg) msg.textContent = '⚠️ ' + e.message;
        if (btn) { btn.disabled = false; btn.textContent = kind === 'edit' ? 'Check changes' : 'Delete'; }
      });
    }
    function answer(ok) {
      var id = w.dataset.id; if (!id) return close();
      [].forEach.call(w.querySelectorAll('button'), function (b) { b.disabled = true; });
      var yb = w.querySelector('[data-x="yes"]'); if (ok && yb) yb.textContent = 'Saving…';
      call('penpenConfirm', [id, ok]).then(function (r) {
        var t = (r && r.replies && r.replies[0]) || (ok ? 'Done.' : 'Okay, I left it as it was.');
        close(); toast((ok ? '✅ ' : '') + t.replace(/\s*Say “undo” if that was a mistake\.?/, ''));
        if (r && r.changed && window.ppChanged) window.ppChanged();
      }, function (e) {
        [].forEach.call(w.querySelectorAll('button'), function (b) { b.disabled = false; });
        if (yb) yb.textContent = 'Try again';
        var m = w.querySelector('.msg'); if (m) m.textContent = '⚠️ ' + e.message;
      });
    }
    function del() {
      w.innerHTML = head + '<div class="amt">' + esc(amt(it.amt, it.cur)) + '</div><p style="margin:0 0 14px">' + esc(meta(it)) + '</p><div class="msg" role="alert"></div>' +
        '<div class="ppx-btns"><button type="button" class="b" data-x="view">Cancel</button><button type="button" class="b d" data-x="delnow">Delete</button></div>';
      ask('delete');
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-x]'); if (!b || b.disabled) return;
      var x = b.dataset.x;
      if (x === 'close') close();
      else if (x === 'view') view();
      else if (x === 'edit') form();
      else if (x === 'del') del();
      else if (x === 'delnow') ask('delete');
      else if (x === 'save') { var ch = changes(); if (!Object.keys(ch).length) { w.querySelector('.msg').textContent = 'Nothing changed yet.'; return; } ask('edit', ch); }
      else if (x === 'yes') answer(true);
      else if (x === 'no') answer(false);
    });
    if (mode === 'edit') form(); else if (mode === 'del') del(); else view();
  }

  /* ---------- Profile: what you owe (moved off the Expenses page) ---------- */
  function oweCard(box) {
    if (!D || !D.me || box.querySelector('.ppx-owe')) return;
    var mine = (D.owe || []).filter(function (o) { return o.from === D.me || o.to === D.me; });
    var c = document.createElement('div'); c.className = 'ppx-owe';
    c.innerHTML = '<div class="k" style="font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--muted)">WHAT YOU OWE</div>' +
      (mine.length ? mine.map(function (o) { return '<div class="ln">' + (o.from === D.me ? 'You pay ' + esc(o.to) : esc(o.from) + ' pays you') + ' ' + esc(o.amt) + '</div>'; }).join('')
        : '<div class="ln">You’re all square 🎉</div>') +
      '<button type="button" data-ppx="rcpt">See everyone in the Group receipt ›</button>';
    c.querySelector('button').onclick = function () { var bk = document.querySelector('#pp-me .back'); if (bk) bk.click(); var rc = $('to-rcpt'); if (rc) setTimeout(function () { rc.click(); }, 50); };
    var mc = box.querySelector('.mecard'); if (mc && mc.parentNode) mc.parentNode.insertBefore(c, mc.nextSibling);
  }
  new MutationObserver(function () {
    var me = $('pp-me'); if (!me || me.classList.contains('pp-set') || !me.querySelector('.mecard')) return;
    if (D) oweCard(me); else if (Date.now() - tried > 15000) { tried = Date.now(); load(); }
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Check the numbers: plain words, and every item opens its expense (Settle up simple) ---------- */
  function withD(cb) { if (D) cb(); else { waiting = cb; busy = false; load(); } }
  function openRow(row) { withD(function () { var it = (D.items || []).filter(function (x) { return x.row === row; })[0]; if (it) sheet(it, 'view'); else toast('That expense isn’t there any more.'); }); }
  function openWhat(what) { withD(function () { var it = (D.items || []).filter(function (x) { return x.what === what; })[0]; if (it) sheet(it, 'view'); }); }
  var acss = document.createElement('style');
  acss.textContent =
    '#audit.ppx-a>.verdict,#audit.ppx-a>.card{display:none!important}' +
    '#ppx-aud .card{padding:16px}' +
    '#ppx-aud .vd{display:flex;align-items:center;gap:12px}' +
    '#ppx-aud .vd .ic{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;flex:none;background:#DDF3E4;color:#1E7A45}' +
    '#ppx-aud .vd.no .ic{background:var(--warnSoft);color:var(--warn)}' +
    '#ppx-aud .vd b{display:block;font-family:Fredoka,Nunito,sans-serif;font-weight:500;font-size:20px;line-height:1.2}' +
    '#ppx-aud .sm{font-size:13px;color:var(--muted)}' +
    '#ppx-aud .tg{margin-top:10px;border:0;background:none;padding:6px 0;min-height:36px;color:var(--accentText);font-weight:700;font-size:14px}' +
    '#ppx-aud .chks{margin-top:6px}#ppx-aud .chks div{font-size:14px;margin:6px 0}#ppx-aud .chks small{display:block;color:var(--muted);font-size:12.5px}' +
    '#ppx-aud .pay{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0}' +
    '#ppx-aud .pay b{font-size:17px}#ppx-aud .pay .amt{margin-left:auto;font-family:Fredoka,Nunito,sans-serif;font-size:24px}' +
    '#ppx-aud .why div{font-size:14px;margin:8px 0;line-height:1.45}' +
    '#ppx-aud .row{display:grid;grid-template-columns:36px minmax(0,1fr) 16px;gap:10px;align-items:center;width:100%;min-height:58px;padding:8px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;color:var(--ink)}' +
    '#ppx-aud .row:first-of-type{border-top:0}' +
    '#ppx-aud .row .i{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:var(--warnSoft);color:var(--warn)}' +
    '#ppx-aud .row .t{font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#ppx-aud .row .d{font-size:13px;color:var(--muted)}' +
    '#ppx-aud .row .go{color:var(--muted);font-size:20px}' +
    '#ppx-aud .row.off{cursor:default}#ppx-aud .row.off .go{visibility:hidden}' +
    '#ppx-aud .lg .i{background:var(--chip);color:var(--muted)}';
  document.head.appendChild(acss);
  var ICK = { dup: '2×', big: '!', notyet: '⏳', covered: '↺', fix: '?' };
  function plainIssue(x) {
    if (x.kind === 'dup') return 'Looks like a double entry. Tap to check, and delete one if so.';
    if (x.kind === 'notyet') return String(x.detail || '').replace(/ · ([^·]+) will pay$/, ' · $1 will pay');
    if (x.kind === 'big') return 'Much bigger than the others. Tap to check the amount.';
    if (x.kind === 'covered') return x.detail;
    return x.detail || 'Needs a look';
  }
  window.ppAuditDrawn = function (a, box) {
    var old = $('ppx-aud'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'ppx-aud';
    var bad = (a.checks || []).filter(function (c) { return !c.ok; });
    var h = '<div class="card"><div class="vd' + (a.ok ? '' : ' no') + '"><span class="ic" aria-hidden="true">' + (a.ok ? '✓' : '!') + '</span><div><b>' +
      (a.ok ? 'The math is right' : bad.length + (bad.length === 1 ? ' thing doesn’t' : ' things don’t') + ' add up') + '</b><span class="sm">' +
      (a.checks || []).length + ' checks · ' + esc(a.stamp) + '</span></div></div>' +
      '<button type="button" class="tg" data-t="chks" aria-expanded="' + (a.ok ? 'false' : 'true') + '">' + (a.ok ? 'See the checks ›' : 'Hide the checks ‹') + '</button>' +
      '<div class="chks" id="ppx-chks"' + (a.ok ? ' hidden' : '') + '>' + (a.checks || []).map(function (c) { return '<div>' + (c.ok ? '✅ ' : '⚠️ ') + esc(c.name) + '<small>' + esc(c.detail) + '</small></div>'; }).join('') + '</div></div>';
    h += '<div class="card"><div class="kick">WHO PAYS WHOM</div>' + ((a.settle || []).length
      ? a.settle.map(function (x) { return '<div class="pay"><b>' + esc(x.from) + '</b><span>pays</span><b>' + esc(x.to) + '</b><span class="amt">' + esc(x.amt) + '</span></div>'; }).join('') +
        '<div class="sm">' + (a.settle.length === 1 ? 'That one payment makes everyone even.' : 'These ' + a.settle.length + ' payments make everyone even.') + '</div>'
      : '<div class="pay"><b>✅ Everyone is even.</b></div>') +
      '<button type="button" class="tg" data-t="why" aria-expanded="false">How we worked it out ›</button><div class="why" id="ppx-why" hidden>' +
      (a.people || []).map(function (p) {
        var b = Number(p.bal) || 0, mag = String(p.balance).replace(/^[-+−]/, '');
        return '<div><b>' + esc(p.name) + '</b> paid ' + esc(p.paid) + '. Their share of the group costs is ' + esc(p.share) + ', so ' +
          (Math.abs(b) < 0.01 ? 'they’re even.' : b > 0 ? 'they get back ' + esc(mag) + '.' : 'they owe ' + esc(mag) + '.') + '</div>';
      }).join('') + '</div></div>';
    var is = a.issues || [];
    h += '<div class="card"><div class="kick">WORTH A LOOK (' + is.length + ')</div>' + (is.length ? is.map(function (x, i) {
      return '<button type="button" class="row" data-row="' + x.row + '" aria-label="' + esc(x.what + ', ' + x.date + '. ' + plainIssue(x) + ' Open it') + '"><span class="i">' + (ICK[x.kind] || '?') + '</span>' +
        '<span style="min-width:0"><span class="t" style="display:block">' + esc(x.what) + ' · ' + esc(x.date) + '</span><span class="d" style="display:block">' + esc(plainIssue(x)) + '</span></span><span class="go" aria-hidden="true">›</span></button>';
    }).join('') : '<div>🎉 Nothing odd found.</div>') + '</div>';
    var lg = a.log || [];
    var VERB = { added: 'added', deleted: 'deleted', edited: 'changed', changed: 'changed', undo: 'undid', undone: 'undid' };
    h += '<div class="card lg"><div class="kick">RECENT CHANGES</div>' + (lg.length ? lg.map(function (x) {
      var act = String(x.action || '').toLowerCase(), gone = /delet/.test(act), v = VERB[act] || act;
      return '<button type="button" class="row' + (gone ? ' off' : '') + '"' + (gone ? ' tabindex="-1" aria-disabled="true"' : ' data-what="' + esc(x.entry) + '"') + '>' +
        '<span class="i" aria-hidden="true">' + (gone ? '🗑' : act === 'added' ? '+' : '✎') + '</span>' +
        '<span style="min-width:0"><span class="t" style="display:block">' + esc(x.who) + ' ' + esc(v) + ' ' + esc(x.entry) + '</span><span class="d" style="display:block">' + esc([x.when, x.details].filter(Boolean).join(' · ')) + '</span></span>' +
        '<span class="go" aria-hidden="true">›</span></button>';
    }).join('') : '<div class="sm">No changes yet. Every add, change, delete and undo shows up here.</div>') + '</div>';
    w.innerHTML = h;
    box.appendChild(w); box.classList.add('ppx-a');
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#ppx-aud [data-t], #ppx-aud [data-row], #ppx-aud [data-what]'); if (!t) return;
    if (t.dataset.t) {
      var p = $(t.dataset.t === 'chks' ? 'ppx-chks' : 'ppx-why'), open = p.hidden; p.hidden = !open; t.setAttribute('aria-expanded', String(open));
      t.textContent = t.dataset.t === 'chks' ? (open ? 'Hide the checks ‹' : 'See the checks ›') : (open ? 'Hide how we worked it out ‹' : 'How we worked it out ›');
      return;
    }
    if (t.dataset.row) openRow(+t.dataset.row); else if (t.dataset.what) openWhat(t.dataset.what);
  });

  // cats.js (Where it went, by category) reads the same list and opens the same details sheet
  window.ppExpenses = { reload: load, open: openRow, data: function () { return D; }, sheet: function (it) { sheet(it, 'view'); }, ICON: ICON, COL: COL };
})();
