/* penpen diary, full screen like a real book (Kate, Nov 29; changed Nov 30):
   1. Opening Diary shows the closed book, with penpen on the cover. Tap it and it opens straight on today's blank page
      ("What made today special?"): write, add photos or a video, or talk.
   2. Under the blank page, every earlier day follows, newest first, so you can keep scrolling through all of it.
      ‹ › still flip one day at a time.
   3. Your own entries have ✎ Edit and 🗑 Delete, and your videos have Remove. The Doc ↗ button says the Doc can be
      edited too, and new entries are added here.
   4. ✕ on a page closes the book; ✕ on the cover leaves the diary for Home.
   Group diary and Just me each have their own book (switch at the top).
   Reads penpenDiaryBook(kind, page); changes with penpenDiaryEdit / penpenDiaryRemove; saving uses index.html's own diary form (penpenDiaryAdd). */
(function () {
  'use strict';
  var pane = document.getElementById('p-diary'); if (!pane) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // view: 'cover' | 'write' | number (a day page, 0-based). PG[kind][i] = that day's entries once fetched.
  var B = null, view = 'cover', busy = false, editing = '', loaded = {}, PG = { group: {}, me: {} }, asking = '';

  // the real penpen (the same drawing as the middle button), not a flat one
  var PEN = '<svg viewBox="-1 -6 122 122" aria-hidden="true"><ellipse cx="60" cy="112" rx="30" ry="4" fill="#13324A" opacity="0.12"/><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="2.2s" repeatCount="indefinite"/><g><defs><radialGradient id="ppdv1" cx="38%" cy="22%" r="85%"><stop offset="0" stop-color="#626b80"/><stop offset="0.55" stop-color="#1E2B4A"/><stop offset="1" stop-color="#19233d"/></radialGradient><radialGradient id="ppdv2" cx="45%" cy="28%" r="80%"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#EFE2D2"/></radialGradient></defs><ellipse cx="24" cy="75" rx="7.5" ry="18" fill="url(#ppdv1)" transform="rotate(20 24 75)"/><ellipse cx="96" cy="75" rx="7.5" ry="18" fill="url(#ppdv1)" transform="rotate(-20 96 75)"/><ellipse cx="60" cy="66" rx="37" ry="44" fill="url(#ppdv1)"/><ellipse cx="60" cy="86" rx="26" ry="21" fill="url(#ppdv2)"/><circle cx="48.5" cy="48" r="13" fill="#FFF9F2"/><circle cx="71.5" cy="48" r="13" fill="#FFF9F2"/><ellipse cx="60" cy="58" rx="21" ry="11" fill="#FFF9F2"/><ellipse cx="48" cy="107" rx="11" ry="5" fill="#F0953A"/><ellipse cx="72" cy="107" rx="11" ry="5" fill="#F0953A"/><ellipse cx="47" cy="105.4" rx="7" ry="2.2" fill="#F7B26A"/><ellipse cx="71" cy="105.4" rx="7" ry="2.2" fill="#F7B26A"/><ellipse cx="42.5" cy="58.5" rx="5" ry="2.8" fill="#F4A3A0" opacity="0.7"/><ellipse cx="77.5" cy="58.5" rx="5" ry="2.8" fill="#F4A3A0" opacity="0.7"/><circle cx="48.5" cy="50" r="5.8" fill="#16181C"/><circle cx="50.3" cy="48" r="2" fill="#FFFFFF"/><circle cx="46.9" cy="52.4" r="0.8" fill="#FFFFFF" opacity="0.8"/><circle cx="71.5" cy="50" r="5.8" fill="#16181C"/><circle cx="73.3" cy="48" r="2" fill="#FFFFFF"/><circle cx="69.9" cy="52.4" r="0.8" fill="#FFFFFF" opacity="0.8"/><path d="M54.5 57 Q60 53.5 65.5 57 Q64 62 60 63 Q56 62 54.5 57 Z" fill="#F29A3A"/><ellipse cx="60" cy="56.4" rx="3.2" ry="1.1" fill="#F8C27D" opacity="0.8"/></g></g></svg>';

  /* ---------- the full-screen book ---------- */
  var root = document.createElement('div'); root.id = 'ppd'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Diary');
  root.innerHTML =
    '<div class="ppd-top"><button type="button" class="ppd-x" aria-label="Close the diary">✕</button>' +
      '<div class="ppd-kind" role="group" aria-label="Which diary"><button type="button" data-k="group" aria-pressed="true">👥 Group</button><button type="button" data-k="me" aria-pressed="false">🔒 Just me</button></div>' +
      '<a class="ppd-doc" target="_blank" rel="noopener" aria-label="Open in Google Docs" hidden>Doc ↗</a></div>' +
    '<div class="ppd-stage"><div class="ppd-sheet" id="ppd-sheet" aria-live="polite"></div>' +
      '<button type="button" class="ppd-cover" aria-label="Open the diary"><span class="ppd-band"></span><span class="ppd-cv">' + PEN +
        '<b class="ppd-cvt">Our trip diary</b><small class="ppd-cvs"></small></span><span class="ppd-hint">Tap to open</span></button></div>' +
    '<div class="ppd-bot"><button type="button" class="ppd-prev" aria-label="Previous page">‹</button><span class="ppd-at"></span><button type="button" class="ppd-next" aria-label="Next page">›</button></div>';
  document.body.appendChild(root);
  // the writer: index.html's own diary form, moved onto the blank page (it keeps saving the way it always has)
  var writer = document.createElement('div'); writer.className = 'ppd-writer';
  ['d-text', 'd-prev', 'd-vprev', 'd-cap', 'd-save', 'd-ok'].forEach(function (id) { var e = document.getElementById(id); if (e) writer.appendChild(e); });
  var btns = pane.querySelector('.phbtns'); if (btns) writer.insertBefore(btns, writer.children[1] || null);
  [].forEach.call(writer.querySelectorAll('.phbtns label span'), function (x) { if (/Gallery/.test(x.textContent)) x.textContent = '🖼 Photos'; });
  // Kate, Nov 30: no "Remove a video I added…" on the blank page; your videos have Remove on their own entry instead
  ['d-vids', 'd-vlist'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
  var dt = document.getElementById('d-text'); if (dt) dt.placeholder = 'Dear diary… (or tap 🎤 Talk and just say it)';

  var css = document.createElement('style');
  css.textContent =
    '#ppd{position:fixed;inset:0;z-index:99990;background:#E6DAC4;background-image:radial-gradient(circle at 50% 30%,#F1E7D6,#E0D2B8 75%);display:flex;flex-direction:column;color:#13324A;' +
      'padding:calc(8px + env(safe-area-inset-top)) 12px calc(10px + env(safe-area-inset-bottom))}' +
    'body.pp-dark #ppd{background:#26221D;background-image:radial-gradient(circle at 50% 30%,#3A332B,#221E19 75%)}' +
    '.ppd-top{display:flex;align-items:center;gap:10px;min-height:52px}.ppd-x{width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,253,248,.85);font-size:18px;color:#13324A;box-shadow:0 2px 6px rgba(0,0,0,.1)}' +
    '.ppd-kind{flex:1;display:flex;justify-content:center;gap:6px}.ppd-kind button{min-height:40px;border-radius:99px;border:0;padding:0 14px;font:800 14px Nunito,sans-serif;background:rgba(255,253,248,.6);color:#4F6475}.ppd-kind button[aria-pressed="true"]{background:#237566;color:#fff}' +
    '.ppd-doc{min-width:44px;text-align:right;font:800 13px Nunito,sans-serif;color:#1D5E52;text-decoration:none}' +
    '.ppd-stage{position:relative;flex:1;min-height:0;width:100%;max-width:480px;margin:6px auto;perspective:1800px}' +
    '.ppd-sheet{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#FFFDF6;border-radius:6px 20px 20px 6px;padding:20px 18px 24px 46px;' +
      'background-image:linear-gradient(90deg,transparent 30px,rgba(228,111,90,.35) 30px,rgba(228,111,90,.35) 32px,transparent 32px),repeating-linear-gradient(180deg,transparent 0 27px,rgba(35,117,102,.12) 27px 28px);' +
      'box-shadow:inset 16px 0 20px -16px rgba(19,50,74,.5),0 10px 28px rgba(19,50,74,.22);transform-origin:left center}' +
    '.ppd-cover{position:absolute;inset:0;top:0;left:0;width:100%;height:100%;box-sizing:border-box;z-index:2;border:0;padding:0;cursor:pointer;border-radius:8px 22px 22px 8px;background:#237566;background-image:radial-gradient(circle at 30% 18%,rgba(255,255,255,.16),transparent 55%),repeating-linear-gradient(45deg,rgba(255,255,255,.03) 0 2px,transparent 2px 6px);' +
      'box-shadow:inset 14px 0 0 rgba(0,0,0,.2),0 14px 34px rgba(19,50,74,.35);transform-origin:left center;display:flex;align-items:center;justify-content:center;color:#FFF8EE;font:inherit}' +
    '.ppd-cover.me{background-color:#7C3F58}.ppd-band{position:absolute;right:28px;top:0;bottom:0;width:16px;background:rgba(244,166,42,.85)}' +
    '.ppd-cv{display:flex;flex-direction:column;align-items:center;gap:12px;border:2px dashed rgba(255,248,238,.55);border-radius:18px;padding:28px 26px;margin-right:30px}.ppd-cv svg{width:140px;height:140px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.18))}' +
    '.ppd-cvt{font:600 30px Fredoka,Nunito,sans-serif}.ppd-cvs{font:700 14px Nunito,sans-serif;opacity:.85}' +
    '.ppd-hint{position:absolute;bottom:22px;left:0;right:30px;font:800 14px Nunito,sans-serif;opacity:.85;animation:ppdHint 1.6s ease-in-out infinite}@keyframes ppdHint{50%{transform:translateX(6px)}}' +
    '.ppd-cover.open{animation:ppdOpen .8s cubic-bezier(.5,.1,.3,1) forwards;pointer-events:none}@keyframes ppdOpen{to{transform:rotateY(-160deg);opacity:0}}' +
    '.ppd-cover.shut{animation:ppdShut .6s cubic-bezier(.5,.1,.3,1) forwards}@keyframes ppdShut{from{transform:rotateY(-160deg);opacity:0}to{transform:none;opacity:1}}' +
    '.ppd-sheet.out-n{animation:ppdOutN .22s ease-in forwards}.ppd-sheet.in-n{animation:ppdInN .28s ease-out}.ppd-sheet.out-p{animation:ppdOutP .22s ease-in forwards}.ppd-sheet.in-p{animation:ppdInP .28s ease-out}' +
    '@keyframes ppdOutN{to{transform:rotateY(-80deg);opacity:.3}}@keyframes ppdInN{from{transform:rotateY(70deg);opacity:.3}}@keyframes ppdOutP{to{transform:rotateY(80deg);opacity:.3}}@keyframes ppdInP{from{transform:rotateY(-70deg);opacity:.3}}' +
    '.ppd-bot{display:flex;align-items:center;justify-content:space-between;max-width:480px;width:100%;margin:0 auto;min-height:52px}' +
    '.ppd-bot button{width:52px;height:46px;border-radius:16px;border:0;background:rgba(255,253,248,.85);font-size:28px;line-height:1;color:#13324A;box-shadow:0 2px 6px rgba(0,0,0,.08)}.ppd-bot button:disabled{opacity:.3}' +
    '.ppd-at{font:800 14px Nunito,sans-serif;color:#4F6475}body.pp-dark .ppd-at{color:#CFC6B8}' +
    '.ppd-h{margin:0 0 4px;font:600 26px Fredoka,Nunito,sans-serif}.ppd-sub{margin:0 0 16px;color:#4F6475;font-weight:700;font-size:14px}' +
    '.ppd-empty{color:#4F6475;font-weight:700;text-align:center;margin:26px 0}' +
    /* day pages */
    '.ppd-sheet h3{margin:0 0 10px;font:600 21px/1.2 Fredoka,Nunito,sans-serif;color:#1D5E52}' +
    '.ppd-e{margin:0 0 16px}.ppd-who{font-size:13px;font-weight:800;color:#4F6475;display:flex;align-items:center;gap:8px}' +
    '.ppd-who button{margin-left:auto;border:0;background:rgba(35,117,102,.12);color:#1D5E52;font:inherit;font-weight:800;font-size:13px;border-radius:99px;padding:6px 12px;min-height:32px}' +
    '.ppd-t{white-space:pre-wrap;font-size:16px;line-height:28px;margin:2px 0 0}' +
    '.ppd-ph{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 4px}.ppd-ph img{width:calc(50% - 6px);max-width:200px;aspect-ratio:4/3;object-fit:cover;background:#fff;padding:5px 5px 14px;box-shadow:0 2px 6px rgba(0,0,0,.18);border-radius:2px}' +
    '.ppd-ph img:nth-child(odd){transform:rotate(-2deg)}.ppd-ph img:nth-child(even){transform:rotate(1.6deg)}.ppd-ph img:only-child{width:80%}' +
    '.ppd-cap{font-style:italic;color:#4F6475;font-size:14px;margin:4px 0 0}' +
    '.ppd-v{display:flex;align-items:center;gap:10px;margin:8px 0 0;color:#237566;font-weight:800;text-decoration:none}.ppd-v img{width:96px;aspect-ratio:16/9;object-fit:cover;border-radius:8px}' +
    '.ppd-ed textarea{width:100%;box-sizing:border-box;min-height:110px;border:1.5px solid #237566;border-radius:12px;padding:10px;font:inherit;font-size:16px;background:#fff}' +
    '.ppd-ed div{display:flex;gap:8px;margin-top:6px}.ppd-ed button{flex:1;min-height:44px;border-radius:12px;font:inherit;font-weight:800}' +
    /* the blank page */
    '.ppd-writer .ta,.ppd-writer textarea#d-text{width:100%;box-sizing:border-box;min-height:220px;border:0;background:transparent;font:16px/28px Nunito,sans-serif;padding:0;resize:vertical;color:#13324A;outline:none}' +
    '.ppd-writer .phbtns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.ppd-writer #d-save{width:100%;margin-top:6px}' +
    '.ppd-writer .phbtns>*{display:flex!important;align-items:center;justify-content:center;gap:6px;min-height:48px;border-radius:14px;flex-direction:row;white-space:nowrap;font-size:15px;background:#FFFDF8;color:#13324A;border-color:#E8DCC6}.ppd-writer .phbtns label span{display:flex;align-items:center;gap:6px}' +
    '.ppd-writer #pp-dhead{background:none;border:0;padding:0;margin:0 0 6px;box-shadow:none}.ppd-writer .dh-d{font:800 12px Nunito,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9A5B10}.ppd-writer .dh-q{font:600 21px Fredoka,Nunito,sans-serif;margin-top:2px}' +
    '.ppd-who .ppd-del{background:rgba(200,85,61,.12);color:#A8432F;margin-left:0}.ppd-sure{background:#FBEDE8;border-radius:14px;padding:10px 12px;margin:8px 0;font-weight:800;font-size:14px}.ppd-sure div{display:flex;gap:8px;margin-top:8px}.ppd-sure button{flex:1;min-height:42px;border-radius:12px;border:0;font:inherit;font-weight:800}.ppd-sure .yes{background:#C8553D;color:#fff}.ppd-sure .no{background:#fff;color:#13324A}' +
    '.ppd-vrow{display:flex;align-items:center;gap:8px}.ppd-vrow .ppd-v{flex:1;min-width:0}.ppd-vx{border:0;background:rgba(200,85,61,.12);color:#A8432F;border-radius:99px;padding:6px 12px;font:800 13px Nunito,sans-serif;min-height:32px;margin-top:8px}' +
    '.ppd-earlier{margin-top:26px;border-top:2px dashed rgba(35,117,102,.25);padding-top:14px}.ppd-earlier>h4{margin:0 0 12px;font:800 13px Nunito,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#4F6475}.ppd-day{margin:0 0 22px}' +
    '.ppd-docnote{position:absolute;left:12px;right:12px;top:calc(60px + env(safe-area-inset-top));z-index:5;background:#FFFDF6;border-radius:20px;padding:16px;box-shadow:0 14px 34px rgba(19,50,74,.3);font-weight:700;line-height:1.45}.ppd-docnote b{display:block;font:600 19px Fredoka,Nunito,sans-serif;margin-bottom:6px}.ppd-docnote div{display:flex;gap:10px;margin-top:12px}.ppd-docnote a,.ppd-docnote button{flex:1;display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:14px;font:800 15px Nunito,sans-serif;text-decoration:none;border:0}.ppd-docnote a{background:#237566;color:#fff}.ppd-docnote button{background:#F1E7D6;color:#13324A}' +
    '@media (prefers-reduced-motion:reduce){.ppd-cover.open,.ppd-cover.shut{animation:none}.ppd-cover.open{display:none}.ppd-sheet.out-n,.ppd-sheet.out-p,.ppd-sheet.in-n,.ppd-sheet.in-p{animation:none}.ppd-hint{animation:none}}';
  document.head.appendChild(css);

  var q = function (s) { return root.querySelector(s); };
  var sheet = q('#ppd-sheet'), cover = q('.ppd-cover');
  function kind() { var m = document.getElementById('d-me'); return m && m.getAttribute('aria-pressed') === 'true' ? 'me' : 'group'; }
  function trip() { try { var r = JSON.parse(localStorage.getItem('pp_c_penpenProfiles:[]') || 'null'); return (r && r.trip) || {}; } catch (e) { return {}; } }
  function dress() {
    var k = kind(), t = trip();
    [].forEach.call(root.querySelectorAll('.ppd-kind button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); });
    cover.classList.toggle('me', k === 'me');
    q('.ppd-cvt').textContent = k === 'me' ? 'My diary' : 'Our trip diary';
    q('.ppd-cvs').textContent = k === 'me' ? 'Only you can read this one' : [t.name, t.dates].filter(Boolean).join(' · ');
    var d = q('.ppd-doc'); if (B && B.url && B.kind === k) { d.href = B.url; d.hidden = false; } else d.hidden = true;
  }

  /* ---------- pages ---------- */
  function entryHtml(e, d, i) {
    var id = d + ':' + i, h = '<div class="ppd-e">';
    if (e.who) h += '<div class="ppd-who">' + esc(e.who) + ' · ' + esc(e.time) + (e.mine && editing !== id ? '<button type="button" data-ed="' + id + '" aria-label="Edit your entry from ' + esc(e.time) + '">✎ Edit</button><button type="button" class="ppd-del" data-del="' + id + '" aria-label="Delete your entry from ' + esc(e.time) + '">🗑</button>' : '') + '</div>';
    if (asking === 'e' + id) h += '<div class="ppd-sure" role="alert">Delete this entry, with its photos and videos?<div><button type="button" class="yes" data-yes="' + id + '">Yes, delete it</button><button type="button" class="no" data-no="1">Keep it</button></div></div>';
    if (editing === id) h += '<div class="ppd-ed"><label class="sr" for="ppd-ta">Your words</label><textarea id="ppd-ta">' + esc(e.text) + '</textarea><div><button type="button" class="btn p" data-save="' + id + '">Save</button><button type="button" class="btn" data-cancel="1">Cancel</button></div></div>';
    else if (e.text) h += '<p class="ppd-t">' + esc(e.text) + '</p>';
    if (e.photos && e.photos.length) h += '<div class="ppd-ph">' + e.photos.map(function (p) { return '<img alt="' + esc(e.caption || 'Diary photo') + '" src="' + esc(p) + '">'; }).join('') + '</div>';
    if (e.caption) h += '<p class="ppd-cap">' + esc(e.caption) + '</p>';
    (e.videos || []).forEach(function (v, k) {
      var vid = id + ':' + k;
      h += '<div class="ppd-vrow"><a class="ppd-v" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + (v.thumb ? '<img alt="" src="' + esc(v.thumb) + '">' : '') + '<span>' + esc(v.label) + '</span></a>' +
        (e.mine ? '<button type="button" class="ppd-vx" data-vdel="' + vid + '" aria-label="Remove this video from the diary">Remove</button>' : '') + '</div>';
      if (asking === 'v' + vid) h += '<div class="ppd-sure" role="alert">Remove this video from the diary? It stays in your Google Drive.<div><button type="button" class="yes" data-vyes="' + vid + '">Yes, remove</button><button type="button" class="no" data-no="1">Keep it</button></div></div>';
    });
    return h + '</div>';
  }
  function pages() { return PG[kind()]; }
  function dayHtml(d) {
    var D = pages()[d], meta = ((B && B.days) || [])[d] || {};
    if (!D) return '<h3>' + esc(meta.title || '') + '</h3><p class="ppd-empty">Turning the page…</p>';
    return '<h3>' + esc(D.title) + '</h3>' + (D.entries.length ? D.entries.map(function (e, i) { return entryHtml(e, d, i); }).join('') : '<p class="ppd-empty">This page is empty.</p>');
  }
  // the blank page, then every earlier day, newest first; each day loads as you scroll near it
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); want(+x.target.dataset.day); } });
  }, { root: null, rootMargin: '600px 0px' }) : null;
  function earlierHtml() {
    var n = ((B && B.days) || []).length; if (!n) return '';
    var h = '<div class="ppd-earlier"><h4>Earlier pages · keep scrolling</h4>';
    for (var d = n - 1; d >= 0; d--) h += '<section class="ppd-day" data-day="' + d + '">' + dayHtml(d) + '</section>';
    return h + '</div>';
  }
  function drawEarlier() {
    var old = sheet.querySelector('.ppd-earlier'); if (old) old.remove();
    if (view !== 'write') return;
    sheet.insertAdjacentHTML('beforeend', earlierHtml());
    [].forEach.call(sheet.querySelectorAll('.ppd-day'), function (x) { if (!pages()[+x.dataset.day]) { if (io) io.observe(x); else want(+x.dataset.day); } });
  }
  function redrawDay(d) {   // after an edit: only that day changes, so the scroll stays where it is
    if (view === 'write') { var x = sheet.querySelector('.ppd-day[data-day="' + d + '"]'); if (x) x.innerHTML = dayHtml(d); }
    else if (view === d) sheet.innerHTML = dayHtml(d);
  }
  var asked = {};
  function want(d, cb) {
    var k = kind();
    if (PG[k][d]) { if (cb) cb(); return; }
    if (asked[k + d]) return; asked[k + d] = 1;
    window.ppCall('penpenDiaryBook', [k, d]).then(function (r) {
      delete asked[k + d]; if (kind() !== k) return;
      take(r); redrawDay(d); if (cb) cb();
    }, function (e) { delete asked[k + d]; var x = sheet.querySelector('.ppd-day[data-day="' + d + '"]'); if (x) x.innerHTML = '<p class="ppd-empty">⚠️ Couldn’t load this page.' + (e && e.message ? '<br><small>' + esc(e.message) + '</small>' : '') + '</p>'; });
  }
  function take(r) {   // a book answer: the list of days, plus one day's entries
    var k = r.kind || kind(), same = B && B.days && r.days && B.days.length === r.days.length && B.days.every(function (x, i) { return x.title === r.days[i].title; });
    if (!same) PG[k] = {};
    B = r; loaded[k] = true;
    if (r.day && r.page >= 0) PG[k][r.page] = r.day;
    return same;
  }
  function draw() {
    var n = ((B && B.days) || []).length;
    if (view === 'cover') { q('.ppd-at').textContent = ''; q('.ppd-prev').disabled = true; q('.ppd-next').disabled = false; return dress(); }
    if (view === 'write') { sheet.innerHTML = ''; sheet.appendChild(writer); drawEarlier(); }
    else { sheet.innerHTML = dayHtml(view); if (!pages()[view]) want(view); }
    q('.ppd-at').textContent = view === 'write' ? 'Today’s page' : 'Page ' + (view + 1) + ' of ' + n;
    q('.ppd-prev').disabled = busy || (view === 'write' && !n);
    q('.ppd-next').disabled = busy || view === 'write';
    dress();
  }
  function flip(to, dir) {
    if (busy) return; editing = ''; asking = '';
    var anim = dir && !reduce, from = view;
    if (to === 'cover') return shut();
    var go = function () {
      view = to; draw(); sheet.scrollTop = 0;
      if (anim) { sheet.className = 'ppd-sheet in-' + dir; setTimeout(function () { sheet.classList.remove('in-' + dir); }, 300); }
    };
    if (anim && from !== 'cover') { sheet.classList.add('out-' + dir); setTimeout(function () { sheet.classList.remove('out-' + dir); go(); }, 220); } else go();
  }
  function fetchPage(pg, cb) {
    var k = kind(); busy = true;
    window.ppCall('penpenDiaryBook', [k, pg == null ? -1 : pg]).then(function (r) {
      busy = false; if (kind() !== k) return; take(r); cb && cb();
    }, function (e) {
      busy = false; sheet.innerHTML = '<p class="ppd-empty">⚠️ Couldn’t open the diary just now.' + (e && e.message ? '<br><small>' + esc(e.message) + '</small>' : '') + '</p>';
    });
  }
  function openBook() {
    if (view !== 'cover') return;
    if (!reduce) { cover.classList.remove('shut'); cover.classList.add('open'); } else cover.hidden = true;
    view = 'write'; draw();
    if (!loaded[kind()]) fetchPage(-1, function () { if (view === 'write') draw(); });
  }
  function shut() {
    view = 'cover'; editing = ''; asking = ''; cover.hidden = false; cover.classList.remove('open');
    if (!reduce) { cover.classList.add('shut'); setTimeout(function () { cover.classList.remove('shut'); }, 650); }
    draw();
  }
  function entryAt(id) { var p = String(id).split(':'), D = pages()[+p[0]]; return { d: +p[0], D: D, e: D && D.entries[+p[1]], v: p.length > 2 ? +p[2] : -1 }; }
  function fail(b, label, er) {
    b.disabled = false; b.textContent = label;
    var m = document.createElement('p'); m.className = 'ppd-cap'; m.setAttribute('role', 'status'); m.textContent = '⚠️ ' + ((er && er.message) || 'Couldn’t save. Try again.'); b.parentNode.parentNode.appendChild(m);
  }
  function changed(d, r) { editing = ''; asking = ''; if (take(r)) redrawDay(d); else draw(); }

  /* ---------- taps and swipes ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b === cover) return openBook();
    if (b.classList.contains('ppd-x')) return view === 'cover' ? close() : shut();
    if (b.dataset.k) { if (b.dataset.k !== kind()) { var s = document.getElementById(b.dataset.k === 'me' ? 'd-me' : 'd-group'); if (s) s.click(); B = null; delete loaded[b.dataset.k]; PG[b.dataset.k] = {}; shut(); } return; }
    if (b.classList.contains('ppd-next')) return next();
    if (b.classList.contains('ppd-prev')) return prev();
    var x, id;
    if ((id = b.dataset.ed)) { editing = id; asking = ''; redrawDay(entryAt(id).d); var ta = document.getElementById('ppd-ta'); if (ta) ta.focus(); return; }
    if (b.dataset.cancel || b.dataset.no) { x = asking ? asking.slice(1) : editing; editing = ''; asking = ''; redrawDay(+String(x).split(':')[0]); return; }
    if ((id = b.dataset.del)) { editing = ''; asking = 'e' + id; redrawDay(entryAt(id).d); return; }
    if ((id = b.dataset.vdel)) { editing = ''; asking = 'v' + id; redrawDay(entryAt(id).d); return; }
    if ((id = b.dataset.save)) {
      x = entryAt(id); var txt = document.getElementById('ppd-ta').value;
      b.disabled = true; b.textContent = 'Saving…';
      window.ppCall('penpenDiaryEdit', [kind(), x.D.title, x.e.stamp, txt]).then(function (r) { changed(x.d, r); }, function (er) { fail(b, 'Save', er); });
      return;
    }
    if ((id = b.dataset.yes || b.dataset.vyes)) {
      x = entryAt(id); var what = b.dataset.yes ? 'entry' : x.e.videos[x.v].url;
      b.disabled = true; b.textContent = b.dataset.yes ? 'Deleting…' : 'Removing…';
      window.ppCall('penpenDiaryRemove', [kind(), x.D.title, x.e.stamp, what]).then(function (r) { if (typeof view === 'number' && view >= ((r.days || []).length)) view = Math.max(0, r.days.length - 1); changed(x.d, r); },
        function (er) { fail(b, b.dataset.yes ? 'Yes, delete it' : 'Yes, remove', er); });
    }
  });
  function next() {
    var n = (B && B.days || []).length;
    if (view === 'cover') return openBook();
    if (typeof view === 'number') return flip(view < n - 1 ? view + 1 : 'write', 'n');
  }
  function prev() {
    var n = (B && B.days || []).length;
    if (view === 'write') { if (n) flip(n - 1, 'p'); return; }
    if (typeof view === 'number') return flip(view === 0 ? 'cover' : view - 1, 'p');
  }
  // Doc ↗: the Doc can be changed too, and new entries are added here
  q('.ppd-doc').addEventListener('click', function (e) {
    if (q('.ppd-docnote')) return;
    e.preventDefault();
    var n = document.createElement('div'); n.className = 'ppd-docnote'; n.setAttribute('role', 'dialog');
    n.innerHTML = '<b>Your diary in Google Docs</b>You can fix or delete anything right in the Doc. To add a new entry, come back to penpen and tap Diary: it’s quicker here, with photos, videos and talking.' +
      '<div><a target="_blank" rel="noopener" href="' + esc(q('.ppd-doc').href) + '">Open the Doc ↗</a><button type="button">Stay here</button></div>';
    root.appendChild(n);
    n.addEventListener('click', function (ev) { if (ev.target.closest('a,button')) setTimeout(function () { n.remove(); }, 0); });
  });
  var sx = null, sy = null;
  root.addEventListener('touchstart', function (e) { if (editing || view === 'write') return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, {passive: true});
  root.addEventListener('touchend', function (e) {
    if (sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) next(); else prev();
  }, {passive: true});
  document.addEventListener('keydown', function (e) {
    if (root.hidden || e.target.closest && e.target.closest('textarea,input')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev();
  });

  // after the writer saves: the new entry is on the last page, and the contents know about it
  var ok = writer.querySelector('#d-ok');   // the writer isn't on the page until you write, so look inside it
  if (ok) new MutationObserver(function () {
    if (!/^📔/.test(ok.textContent || '')) return;
    loaded[kind()] = false; PG[kind()] = {};
    fetchPage(-1, function () { setTimeout(function () { ok.textContent = ''; ok.style.display = 'none'; }, 2500); if (view === 'write') drawEarlier(); });   // stay on the blank page; the new entry is first under it
  }).observe(ok, {childList: true, characterData: true, subtree: true});

  /* ---------- open with the Diary page, close back to where you were ---------- */
  function open() { root.hidden = false; view = 'cover'; cover.hidden = false; cover.classList.remove('open', 'shut'); draw(); if (!loaded[kind()]) fetchPage(-1); }
  function close() {   // closing the diary goes Home (Kate, Nov 30: not back to whatever page you were on before)
    root.hidden = true; editing = ''; asking = '';
    var to = 'p-today';
    if (window.ppNavGo) window.ppNavGo(to); else { var nb = document.querySelector('nav button[data-p="' + to + '"]'); if (nb) nb.click(); }
  }
  new MutationObserver(function () { if (pane.classList.contains('on')) { if (root.hidden) open(); } else if (!root.hidden) root.hidden = true; })
    .observe(pane, {attributes: true, attributeFilter: ['class']});
  window.ppDiaryBook = {open: function () { if (window.ppNavGo) window.ppNavGo('p-diary'); }, reload: function () { loaded = {}; PG = { group: {}, me: {} }; fetchPage(-1, draw); }};
})();
