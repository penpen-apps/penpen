/* penpen diary, full screen like a real book (Kate, Nov 29):
   1. Opening Diary shows only the closed book. It opens when you tap or swipe the cover.
   2. Page 1 is the contents: "Write a new entry" (✏️ Write or 🎤 Talk) on top, then every day with its page number.
   3. Write / Talk opens a blank page (date, lines, photo, video, talk). Saving adds it to the last page and the contents.
   4. Flip forward with › or a swipe for the days; ✎ Edit on your own entries.
   Group diary and Just me each have their own book (switch at the top).
   Reads penpenDiaryBook(kind, page); edits with penpenDiaryEdit; saving uses index.html's own diary form (penpenDiaryAdd). */
(function () {
  'use strict';
  var pane = document.getElementById('p-diary'); if (!pane) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // view: 'cover' | 'toc' | 'write' | number (a day page, 0-based)
  var B = null, view = 'cover', busy = false, editing = -1, kindNow = '', prevPane = 'p-today', loaded = {};

  var PEN = '<svg viewBox="0 0 100 110" aria-hidden="true"><ellipse cx="50" cy="62" rx="33" ry="41" fill="#13324A"/><ellipse cx="50" cy="71" rx="23" ry="29" fill="#FFF8EE"/>' +
    '<circle cx="39" cy="52" r="6" fill="#13324A"/><circle cx="61" cy="52" r="6" fill="#13324A"/><circle cx="41" cy="50" r="2" fill="#fff"/><circle cx="63" cy="50" r="2" fill="#fff"/>' +
    '<ellipse cx="31" cy="63" rx="6" ry="3.5" fill="#F2A4A0"/><ellipse cx="69" cy="63" rx="6" ry="3.5" fill="#F2A4A0"/><path d="M44 60 L56 60 L50 68 Z" fill="#F4A62A"/>' +
    '<ellipse cx="40" cy="104" rx="9" ry="4.5" fill="#F4A62A"/><ellipse cx="60" cy="104" rx="9" ry="4.5" fill="#F4A62A"/></svg>';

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
  ['d-text', 'd-prev', 'd-vprev', 'd-cap', 'd-save', 'd-ok', 'd-vids', 'd-vlist'].forEach(function (id) { var e = document.getElementById(id); if (e) writer.appendChild(e); });
  var btns = pane.querySelector('.phbtns'); if (btns) writer.insertBefore(btns, writer.children[1] || null);
  [].forEach.call(writer.querySelectorAll('.phbtns label span'), function (x) { if (/Gallery/.test(x.textContent)) x.textContent = '🖼 Photos'; });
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
    '.ppd-sheet.toc{background-image:none;padding-left:20px}' +
    '.ppd-cover{position:absolute;inset:0;z-index:2;border:0;padding:0;cursor:pointer;border-radius:8px 22px 22px 8px;background:#237566;background-image:radial-gradient(circle at 30% 18%,rgba(255,255,255,.16),transparent 55%),repeating-linear-gradient(45deg,rgba(255,255,255,.03) 0 2px,transparent 2px 6px);' +
      'box-shadow:inset 14px 0 0 rgba(0,0,0,.2),0 14px 34px rgba(19,50,74,.35);transform-origin:left center;display:flex;align-items:center;justify-content:center;color:#FFF8EE;font:inherit}' +
    '.ppd-cover.me{background-color:#7C3F58}.ppd-band{position:absolute;right:28px;top:0;bottom:0;width:16px;background:rgba(244,166,42,.85)}' +
    '.ppd-cv{display:flex;flex-direction:column;align-items:center;gap:12px;border:2px dashed rgba(255,248,238,.55);border-radius:18px;padding:28px 26px;margin-right:30px}.ppd-cv svg{width:110px;height:120px}' +
    '.ppd-cvt{font:600 30px Fredoka,Nunito,sans-serif}.ppd-cvs{font:700 14px Nunito,sans-serif;opacity:.85}' +
    '.ppd-hint{position:absolute;bottom:22px;left:0;right:30px;font:800 14px Nunito,sans-serif;opacity:.85;animation:ppdHint 1.6s ease-in-out infinite}@keyframes ppdHint{50%{transform:translateX(6px)}}' +
    '.ppd-cover.open{animation:ppdOpen .8s cubic-bezier(.5,.1,.3,1) forwards;pointer-events:none}@keyframes ppdOpen{to{transform:rotateY(-160deg);opacity:0}}' +
    '.ppd-cover.shut{animation:ppdShut .6s cubic-bezier(.5,.1,.3,1) forwards}@keyframes ppdShut{from{transform:rotateY(-160deg);opacity:0}to{transform:none;opacity:1}}' +
    '.ppd-sheet.out-n{animation:ppdOutN .22s ease-in forwards}.ppd-sheet.in-n{animation:ppdInN .28s ease-out}.ppd-sheet.out-p{animation:ppdOutP .22s ease-in forwards}.ppd-sheet.in-p{animation:ppdInP .28s ease-out}' +
    '@keyframes ppdOutN{to{transform:rotateY(-80deg);opacity:.3}}@keyframes ppdInN{from{transform:rotateY(70deg);opacity:.3}}@keyframes ppdOutP{to{transform:rotateY(80deg);opacity:.3}}@keyframes ppdInP{from{transform:rotateY(-70deg);opacity:.3}}' +
    '.ppd-bot{display:flex;align-items:center;justify-content:space-between;max-width:480px;width:100%;margin:0 auto;min-height:52px}' +
    '.ppd-bot button{width:52px;height:46px;border-radius:16px;border:0;background:rgba(255,253,248,.85);font-size:28px;line-height:1;color:#13324A;box-shadow:0 2px 6px rgba(0,0,0,.08)}.ppd-bot button:disabled{opacity:.3}' +
    '.ppd-at{font:800 14px Nunito,sans-serif;color:#4F6475}body.pp-dark .ppd-at{color:#CFC6B8}' +
    /* contents page */
    '.ppd-h{margin:0 0 4px;font:600 26px Fredoka,Nunito,sans-serif}.ppd-sub{margin:0 0 16px;color:#4F6475;font-weight:700;font-size:14px}' +
    '.ppd-new{background:#237566;color:#fff;border-radius:20px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(35,117,102,.25)}.ppd-new b{display:block;font:600 19px Fredoka,Nunito,sans-serif;margin-bottom:10px}' +
    '.ppd-new div{display:flex;gap:10px}.ppd-new button{flex:1;min-height:54px;border-radius:16px;border:0;background:#fff;color:#13324A;font:800 16px Nunito,sans-serif}' +
    '.ppd-toc{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
    '.ppd-toc button{width:100%;display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:16px;padding:12px;background:#F6EEDF;color:inherit;font:inherit}' +
    '.ppd-toc .no{flex:none;width:40px;height:40px;border-radius:12px;background:#fff;display:grid;place-items:center;font:600 18px Fredoka,Nunito,sans-serif;color:#237566}' +
    '.ppd-toc .tt{flex:1;min-width:0}.ppd-toc .tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ppd-toc .tt small{display:block;color:#4F6475;font-weight:700;font-size:13px;margin-top:2px}' +
    '.ppd-toc .pg{font-weight:800;color:#4F6475;font-size:13px}' +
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
    '.ppd-writer .phbtns>*{display:flex!important;align-items:center;justify-content:center;gap:6px;min-height:48px;border-radius:14px;flex-direction:row;white-space:nowrap;font-size:15px}.ppd-writer .phbtns label span{display:flex;align-items:center;gap:6px}' +
    '.ppd-writer #pp-dhead{background:none;border:0;padding:0;margin:0 0 6px;box-shadow:none}.ppd-writer .dh-d{font:800 12px Nunito,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9A5B10}.ppd-writer .dh-q{font:600 21px Fredoka,Nunito,sans-serif;margin-top:2px}' +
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
  function entryHtml(e, i) {
    var h = '<div class="ppd-e">';
    if (e.who) h += '<div class="ppd-who">' + esc(e.who) + ' · ' + esc(e.time) + (e.mine && editing !== i ? '<button type="button" data-ed="' + i + '" aria-label="Edit your entry from ' + esc(e.time) + '">✎ Edit</button>' : '') + '</div>';
    if (editing === i) h += '<div class="ppd-ed"><label class="sr" for="ppd-ta">Your words</label><textarea id="ppd-ta">' + esc(e.text) + '</textarea><div><button type="button" class="btn p" data-save="' + i + '">Save</button><button type="button" class="btn" data-cancel="1">Cancel</button></div></div>';
    else if (e.text) h += '<p class="ppd-t">' + esc(e.text) + '</p>';
    if (e.photos && e.photos.length) h += '<div class="ppd-ph">' + e.photos.map(function (p) { return '<img alt="' + esc(e.caption || 'Diary photo') + '" src="' + esc(p) + '">'; }).join('') + '</div>';
    if (e.caption) h += '<p class="ppd-cap">' + esc(e.caption) + '</p>';
    (e.videos || []).forEach(function (v) { h += '<a class="ppd-v" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + (v.thumb ? '<img alt="" src="' + esc(v.thumb) + '">' : '') + '<span>' + esc(v.label) + '</span></a>'; });
    return h + '</div>';
  }
  function tocHtml() {
    var days = (B && B.days) || [], k = kind();
    return '<h2 class="ppd-h">Contents</h2><p class="ppd-sub">' + (k === 'me' ? 'Your private diary' : 'Everyone on the trip writes here') + ' · ' + days.length + ' page' + (days.length === 1 ? '' : 's') + '</p>' +
      '<div class="ppd-new"><b>Write a new entry</b><div><button type="button" data-w="write">✏️ Write</button><button type="button" data-w="talk">🎤 Talk</button></div></div>' +
      (days.length ? '<ol class="ppd-toc">' + days.map(function (d, i) {
        var parts = String(d.title || '').split(' · '), who = (d.who || []).join(', ');
        return '<li><button type="button" data-go="' + i + '"><span class="no">' + (i + 1) + '</span><span class="tt"><b>' + esc(parts.slice(1).join(' · ') || parts[0]) + '</b><small>' + esc(parts[0]) +
          ' · ' + d.n + ' entr' + (d.n === 1 ? 'y' : 'ies') + (d.photos ? ' · 📷 ' + d.photos : '') + (who ? ' · ' + esc(who) : '') + '</small></span><span class="pg">p. ' + (i + 2) + '</span></button></li>';
      }).join('') + '</ol>' : '<p class="ppd-empty">No pages yet.<br>Write the first one above.</p>');
  }
  function writeHtml() { return ''; }   // the writer brings its own date and "What made today special?"
  function draw() {
    var days = (B && B.days) || [], n = days.length;
    sheet.classList.toggle('toc', view === 'toc');
    if (view === 'cover') { q('.ppd-at').textContent = ''; q('.ppd-prev').disabled = true; q('.ppd-next').disabled = false; return dress(); }
    if (view === 'toc') sheet.innerHTML = tocHtml();
    else if (view === 'write') { sheet.innerHTML = writeHtml(); sheet.appendChild(writer); }
    else if (B && B.day && B.page === view) sheet.innerHTML = '<h3>' + esc(B.day.title) + '</h3>' + (B.day.entries.length ? B.day.entries.map(entryHtml).join('') : '<p class="ppd-empty">This page is empty.</p>');
    else sheet.innerHTML = '<p class="ppd-empty">Turning the page…</p>';
    q('.ppd-at').textContent = view === 'toc' ? 'Contents' : view === 'write' ? 'New page' : 'Page ' + (view + 2) + ' of ' + (n + 1);
    q('.ppd-prev').disabled = busy;
    q('.ppd-next').disabled = busy || view === 'write' || (view === 'toc' ? !n : view >= n - 1);
    dress();
  }
  function flip(to, dir) {
    if (busy) return; editing = -1;
    var anim = dir && !reduce, from = view;
    if (to === 'cover') return shut();
    var go = function () {
      view = to;
      if (typeof to === 'number' && !(B && B.page === to && B.day)) { draw(); return fetchPage(to, function () { if (view === to) { draw(); sheet.scrollTop = 0; } }); }
      draw(); sheet.scrollTop = 0;
      if (anim) { sheet.className = 'ppd-sheet' + (view === 'toc' ? ' toc' : '') + ' in-' + dir; setTimeout(function () { sheet.classList.remove('in-' + dir); }, 300); }
    };
    if (anim && from !== 'cover') { sheet.classList.add('out-' + dir); setTimeout(function () { sheet.classList.remove('out-' + dir); go(); }, 220); } else go();
  }
  function fetchPage(pg, cb) {
    var k = kind(); busy = true;
    window.ppCall('penpenDiaryBook', [k, pg == null ? -1 : pg]).then(function (r) {
      busy = false; if (kind() !== k) return; B = r; loaded[k] = true; cb && cb();
    }, function (e) {
      busy = false; sheet.innerHTML = '<p class="ppd-empty">⚠️ Couldn’t open the diary just now.' + (e && e.message ? '<br><small>' + esc(e.message) + '</small>' : '') + '</p>';
    });
  }
  function openBook() {
    if (view !== 'cover') return;
    if (!reduce) { cover.classList.remove('shut'); cover.classList.add('open'); } else cover.hidden = true;
    view = 'toc'; draw();
    if (!loaded[kind()]) fetchPage(-1, function () { if (view === 'toc') draw(); });
  }
  function shut() {
    view = 'cover'; editing = -1; cover.hidden = false; cover.classList.remove('open');
    if (!reduce) { cover.classList.add('shut'); setTimeout(function () { cover.classList.remove('shut'); }, 650); }
    draw();
  }
  function startWriting(talk) {
    flip('write', 'n');
    setTimeout(function () { var t = document.getElementById('d-text'); if (t) t.focus(); if (talk) { var m = document.getElementById('d-mic'); if (m) m.click(); } }, reduce ? 50 : 520);
  }

  /* ---------- taps and swipes ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b === cover) return openBook();
    if (b.classList.contains('ppd-x')) return close();
    if (b.dataset.k) { if (b.dataset.k !== kind()) { var s = document.getElementById(b.dataset.k === 'me' ? 'd-me' : 'd-group'); if (s) s.click(); B = null; delete loaded[b.dataset.k]; shut(); } return; }
    if (b.classList.contains('ppd-next')) return next();
    if (b.classList.contains('ppd-prev')) return prev();
    if (b.dataset.w) return startWriting(b.dataset.w === 'talk');
    if (b.dataset.go != null) return flip(+b.dataset.go, 'n');
    if (b.dataset.ed) { editing = +b.dataset.ed; draw(); var ta = document.getElementById('ppd-ta'); if (ta) ta.focus(); return; }
    if (b.dataset.cancel) { editing = -1; draw(); return; }
    if (b.dataset.save) {
      var e1 = B.day.entries[+b.dataset.save], txt = document.getElementById('ppd-ta').value;
      b.disabled = true; b.textContent = 'Saving…';
      window.ppCall('penpenDiaryEdit', [kind(), B.day.title, e1.stamp, txt]).then(function (r) { B = r; editing = -1; draw(); }, function (er) {
        b.disabled = false; b.textContent = 'Save';
        var m = document.createElement('p'); m.className = 'ppd-cap'; m.setAttribute('role', 'status'); m.textContent = '⚠️ ' + ((er && er.message) || 'Couldn’t save. Your words are still here.'); b.parentNode.parentNode.appendChild(m);
      });
    }
  });
  function next() {
    var n = (B && B.days || []).length;
    if (view === 'cover') return openBook();
    if (view === 'toc' && n) return flip(0, 'n');
    if (typeof view === 'number' && view < n - 1) return flip(view + 1, 'n');
  }
  function prev() {
    if (view === 'toc') return shut();
    if (view === 'write') return flip('toc', 'p');
    if (typeof view === 'number') return flip(view === 0 ? 'toc' : view - 1, 'p');
  }
  var sx = null, sy = null;
  root.addEventListener('touchstart', function (e) { if (editing > -1 || view === 'write') return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, {passive: true});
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
    loaded[kind()] = false;
    fetchPage(-1, function () { setTimeout(function () { ok.textContent = ''; ok.style.display = 'none'; }, 1200); flip(B.page, 'n'); });
  }).observe(ok, {childList: true, characterData: true, subtree: true});

  /* ---------- open with the Diary page, close back to where you were ---------- */
  function open() { root.hidden = false; view = 'cover'; cover.hidden = false; cover.classList.remove('open', 'shut'); draw(); if (!loaded[kind()]) fetchPage(-1); }
  function close() {
    root.hidden = true; editing = -1;
    var to = prevPane && prevPane !== 'p-diary' ? prevPane : 'p-today';
    if (window.ppNavGo) window.ppNavGo(to); else { var nb = document.querySelector('nav button[data-p="' + to + '"]'); if (nb) nb.click(); }
  }
  new MutationObserver(function () { if (pane.classList.contains('on')) { if (root.hidden) open(); } else if (!root.hidden) root.hidden = true; })
    .observe(pane, {attributes: true, attributeFilter: ['class']});
  // remember which page you came from
  [].forEach.call(document.querySelectorAll('.pane'), function (p) {
    if (p === pane) return;
    new MutationObserver(function () { if (p.classList.contains('on')) prevPane = p.id; }).observe(p, {attributes: true, attributeFilter: ['class']});
  });
  window.ppDiaryBook = {open: function () { if (window.ppNavGo) window.ppNavGo('p-diary'); }, reload: function () { loaded = {}; fetchPage(-1, draw); }};
})();
