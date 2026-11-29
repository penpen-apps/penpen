/* penpen diary as a book (Nov 29 call): the cover opens, one page per day, flip back with ‹ › or a swipe,
   ＋ opens the writer (words, 🎤 talk, photo, video), and your own entries have ✎ Edit.
   Reads penpenDiaryBook(kind, page); edits with penpenDiaryEdit(kind, dayTitle, stamp, text).
   The writer is index.html's own diary form, moved into a panel; this file doesn't change how it saves. */
(function () {
  'use strict';
  var pane = document.getElementById('p-diary'); if (!pane) return;
  var scroll = pane.querySelector('.scroll'); if (!scroll) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var B = null, busy = false, opened = false, editing = -1, kindNow = '';

  /* ---- layout: title, Group/Just me, the book, then the writer (hidden until ＋) ---- */
  var title = scroll.querySelector('.fred'), seg = scroll.querySelector('.seg');
  var write = document.createElement('div'); write.id = 'ppd-write'; write.hidden = true;
  var wtop = document.createElement('div'); wtop.className = 'ppd-wtop';
  wtop.innerHTML = '<b>New page</b><button type="button" class="ppd-close" aria-label="Close the writer">✕</button>';
  write.appendChild(wtop);
  [].slice.call(scroll.children).forEach(function (c) { if (c !== title && c !== seg) write.appendChild(c); });
  var book = document.createElement('div'); book.id = 'ppd';
  book.innerHTML =
    '<div class="ppd-book">' +
      '<div class="ppd-page" id="ppd-page" aria-live="polite"><p class="ppd-msg">Opening the diary…</p></div>' +
      '<div class="ppd-cover" aria-hidden="true"><div class="ppd-cv"><span class="ppd-cvt">Our trip diary</span>' +
        '<svg viewBox="0 0 100 110" width="86" height="94"><ellipse cx="50" cy="62" rx="33" ry="41" fill="#13324A"/><ellipse cx="50" cy="71" rx="23" ry="29" fill="#FFF8EE"/>' +
        '<circle cx="39" cy="52" r="6" fill="#13324A"/><circle cx="61" cy="52" r="6" fill="#13324A"/><circle cx="41" cy="50" r="2" fill="#fff"/><circle cx="63" cy="50" r="2" fill="#fff"/>' +
        '<ellipse cx="31" cy="63" rx="6" ry="3.5" fill="#F2A4A0"/><ellipse cx="69" cy="63" rx="6" ry="3.5" fill="#F2A4A0"/><path d="M44 60 L56 60 L50 68 Z" fill="#F4A62A"/></svg></div></div>' +
    '</div>' +
    '<div class="ppd-nav"><button type="button" class="ppd-prev" aria-label="Previous page">‹</button><span class="ppd-count"></span><button type="button" class="ppd-next" aria-label="Next page">›</button></div>' +
    '<div class="ppd-acts"><button type="button" class="btn p ppd-add">＋ Write a page</button><a class="ppd-doc" target="_blank" rel="noopener" hidden>Open in Google Docs ↗</a></div>';
  scroll.appendChild(book); scroll.appendChild(write);

  var css = document.createElement('style');
  css.textContent =
    '#ppd{margin:6px 0 14px}' +
    '.ppd-book{position:relative;perspective:1400px;min-height:300px}' +
    '.ppd-page{position:relative;background:#FFFDF6;background-image:linear-gradient(90deg,transparent 30px,rgba(228,111,90,.35) 30px,rgba(228,111,90,.35) 32px,transparent 32px),repeating-linear-gradient(180deg,transparent 0 27px,rgba(35,117,102,.12) 27px 28px);' +
      'border-radius:6px 18px 18px 6px;box-shadow:inset 14px 0 18px -14px rgba(19,50,74,.45),0 6px 18px rgba(19,50,74,.14);padding:18px 16px 18px 44px;min-height:300px;color:#12324A;transform-origin:left center;transform-style:preserve-3d}' +
    '.ppd-page h3{margin:0 0 10px;font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:21px;line-height:1.2;color:#1D5E52}' +
    '.ppd-e{margin:0 0 16px}.ppd-who{font-size:13px;font-weight:800;color:#4F6475;display:flex;align-items:center;gap:8px}' +
    '.ppd-who button{margin-left:auto;border:0;background:rgba(35,117,102,.12);color:#1D5E52;font:inherit;font-weight:800;font-size:13px;border-radius:99px;padding:6px 12px;min-height:32px}' +
    '.ppd-t{white-space:pre-wrap;font-size:16px;line-height:28px;margin:2px 0 0}' +
    '.ppd-ph{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 4px}' +
    '.ppd-ph img{width:calc(50% - 6px);max-width:200px;aspect-ratio:4/3;object-fit:cover;background:#fff;padding:5px 5px 14px;box-shadow:0 2px 6px rgba(0,0,0,.18);border-radius:2px}' +
    '.ppd-ph img:nth-child(odd){transform:rotate(-2deg)}.ppd-ph img:nth-child(even){transform:rotate(1.6deg)}' +
    '.ppd-ph img:only-child{width:80%}' +
    '.ppd-cap{font-style:italic;color:#4F6475;font-size:14px;margin:4px 0 0}' +
    '.ppd-v{display:flex;align-items:center;gap:10px;margin:8px 0 0;color:#237566;font-weight:800;text-decoration:none}.ppd-v img{width:96px;aspect-ratio:16/9;object-fit:cover;border-radius:8px}' +
    '.ppd-ed textarea{width:100%;box-sizing:border-box;min-height:110px;border:1.5px solid #237566;border-radius:12px;padding:10px;font:inherit;font-size:16px;background:#fff}' +
    '.ppd-ed div{display:flex;gap:8px;margin-top:6px}.ppd-ed button{flex:1;min-height:44px;border-radius:12px;font:inherit;font-weight:800}' +
    '.ppd-msg{color:#4F6475;font-weight:700;margin:40px 0;text-align:center}' +
    '.ppd-cover{position:absolute;inset:0;z-index:2;border-radius:6px 18px 18px 6px;background:#237566;background-image:radial-gradient(circle at 30% 20%,rgba(255,255,255,.12),transparent 60%);' +
      'box-shadow:inset 10px 0 0 rgba(0,0,0,.18),0 6px 18px rgba(19,50,74,.25);transform-origin:left center;backface-visibility:hidden;display:flex;align-items:center;justify-content:center}' +
    '.ppd-cv{display:flex;flex-direction:column;align-items:center;gap:12px;border:2px dashed rgba(255,248,238,.6);border-radius:14px;padding:22px 26px}' +
    '.ppd-cvt{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:24px;color:#FFF8EE}' +
    '.ppd-cover.open{animation:ppdOpen .9s cubic-bezier(.5,.1,.3,1) forwards}@keyframes ppdOpen{to{transform:rotateY(-170deg);visibility:hidden}}' +
    '.ppd-cover.gone{display:none}' +
    '.ppd-page.out-n{animation:ppdOutN .22s ease-in forwards}.ppd-page.in-n{animation:ppdInN .26s ease-out}' +
    '.ppd-page.out-p{animation:ppdOutP .22s ease-in forwards}.ppd-page.in-p{animation:ppdInP .26s ease-out}' +
    '@keyframes ppdOutN{to{transform:rotateY(-80deg);opacity:.4}}@keyframes ppdInN{from{transform:rotateY(80deg);opacity:.4}}' +
    '@keyframes ppdOutP{to{transform:rotateY(80deg);opacity:.4}}@keyframes ppdInP{from{transform:rotateY(-80deg);opacity:.4}}' +
    '.ppd-nav{display:flex;align-items:center;justify-content:space-between;margin:10px 0 8px}.ppd-count{font-weight:800;color:#4F6475;font-size:14px}' +
    '.ppd-nav button{width:48px;height:44px;border-radius:14px;border:1.5px solid var(--line,#E8DCC6);background:var(--card,#FFFDF8);font-size:26px;line-height:1;color:inherit}.ppd-nav button:disabled{opacity:.35}' +
    '.ppd-acts{display:flex;align-items:center;gap:12px}.ppd-acts .ppd-add{flex:1}.ppd-doc{font-weight:800;font-size:14px;color:#237566;text-decoration:none}' +
    '#ppd-write{border:1.5px solid var(--line,#E8DCC6);border-radius:18px;padding:12px;margin:0 0 14px;background:var(--card,#FFFDF8)}' +
    '.ppd-wtop{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:17px}.ppd-close{width:44px;height:44px;border:0;background:none;font-size:20px;color:inherit}' +
    '@media (prefers-reduced-motion:reduce){.ppd-cover.open{animation:none;display:none}.ppd-page.out-n,.ppd-page.out-p,.ppd-page.in-n,.ppd-page.in-p{animation:none}}';
  document.head.appendChild(css);

  var $ = function (s) { return book.querySelector(s); };
  var page = $('#ppd-page'), cover = $('.ppd-cover');
  function kind() { var m = document.getElementById('d-me'); return m && m.getAttribute('aria-pressed') === 'true' ? 'me' : 'group'; }

  function entryHtml(e, i) {
    var h = '<div class="ppd-e">';
    if (e.who) h += '<div class="ppd-who">' + esc(e.who) + ' · ' + esc(e.time) + (e.mine && editing !== i ? '<button type="button" data-ed="' + i + '" aria-label="Edit your entry from ' + esc(e.time) + '">✎ Edit</button>' : '') + '</div>';
    if (editing === i) {
      h += '<div class="ppd-ed"><label class="sr" for="ppd-ta">Your words</label><textarea id="ppd-ta">' + esc(e.text) + '</textarea>' +
        '<div><button type="button" class="btn p" data-save="' + i + '">Save</button><button type="button" class="btn" data-cancel="1">Cancel</button></div></div>';
    } else if (e.text) h += '<p class="ppd-t">' + esc(e.text) + '</p>';
    if (e.photos && e.photos.length) h += '<div class="ppd-ph">' + e.photos.map(function (p) { return '<img alt="' + esc(e.caption || 'Diary photo') + '" src="' + esc(p) + '">'; }).join('') + '</div>';
    if (e.caption) h += '<p class="ppd-cap">' + esc(e.caption) + '</p>';
    (e.videos || []).forEach(function (v) { h += '<a class="ppd-v" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + (v.thumb ? '<img alt="" src="' + esc(v.thumb) + '">' : '') + '<span>' + esc(v.label) + '</span></a>'; });
    return h + '</div>';
  }
  function draw() {
    var n = B && B.days ? B.days.length : 0;
    $('.ppd-count').textContent = n ? 'Page ' + (B.page + 1) + ' of ' + n : '';
    $('.ppd-prev').disabled = !n || B.page <= 0 || busy; $('.ppd-next').disabled = !n || B.page >= n - 1 || busy;
    var d = $('.ppd-doc'); if (B && B.url) { d.href = B.url; d.hidden = false; } else d.hidden = true;
    if (!B) return;
    if (!n || !B.day) { page.innerHTML = '<p class="ppd-msg">No pages yet.<br>Tap ＋ Write a page to start the diary.</p>'; return; }
    page.innerHTML = '<h3>' + esc(B.day.title) + '</h3>' + (B.day.entries.length ? B.day.entries.map(entryHtml).join('') : '<p class="ppd-msg">This page is empty.</p>');
  }
  function load(pg, dir) {
    if (busy) return; busy = true; editing = -1; draw();
    var k = kind(); kindNow = k;
    var out = dir && !reduce ? new Promise(function (ok) { page.className = 'ppd-page out-' + dir; setTimeout(ok, 220); }) : Promise.resolve();
    var got = window.ppCall('penpenDiaryBook', [k, pg == null ? -1 : pg]);
    Promise.all([got, out]).then(function (r) {
      if (kindNow !== k) return;
      B = r[0]; busy = false; draw();
      if (dir && !reduce) { page.className = 'ppd-page in-' + dir; setTimeout(function () { page.className = 'ppd-page'; }, 280); } else page.className = 'ppd-page';
      if (!B.days.length) write.hidden = false;
    }, function (e) {
      busy = false; page.className = 'ppd-page';
      page.innerHTML = '<p class="ppd-msg">⚠️ Couldn’t open the diary just now.' + (e && e.message ? '<br><small>' + esc(e.message) + '</small>' : '') + '</p>'; draw();
    });
  }
  function openCover() {
    if (opened) return; opened = true;
    if (reduce) { cover.classList.add('gone'); return; }
    setTimeout(function () { cover.classList.add('open'); setTimeout(function () { cover.classList.add('gone'); }, 950); }, 250);
  }

  book.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ppd-prev') && B && B.page > 0) return load(B.page - 1, 'p');
    if (b.classList.contains('ppd-next') && B && B.page < B.days.length - 1) return load(B.page + 1, 'n');
    if (b.classList.contains('ppd-add')) { write.hidden = false; var t = document.getElementById('d-text'); if (t) { write.scrollIntoView({block: 'start', behavior: reduce ? 'auto' : 'smooth'}); t.focus(); } return; }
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
  // swipe left/right on the page to flip
  var sx = null, sy = null;
  page.addEventListener('touchstart', function (e) { if (editing > -1) return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, {passive: true});
  page.addEventListener('touchend', function (e) {
    if (sx == null || !B) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0 && B.page < B.days.length - 1) load(B.page + 1, 'n'); else if (dx > 0 && B.page > 0) load(B.page - 1, 'p');
  }, {passive: true});
  wtop.querySelector('.ppd-close').onclick = function () { write.hidden = true; };
  // Group diary / Just me: show that book
  if (seg) seg.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(function () { B = null; load(-1); }, 0); });
  // after the writer saves, jump to the newest page and fold the writer away
  var ok = document.getElementById('d-ok');
  if (ok) new MutationObserver(function () { if (/^📔/.test(ok.textContent || '')) { load(-1); setTimeout(function () { write.hidden = true; }, 1800); } }).observe(ok, {childList: true, characterData: true, subtree: true});
  // open the book each time the Diary page is shown
  new MutationObserver(function () {
    if (pane.classList.contains('on')) { openCover(); if (!busy && (!B || kindNow !== kind())) load(-1); }
    else { opened = false; cover.classList.remove('open', 'gone'); write.hidden = true; editing = -1; }
  }).observe(pane, {attributes: true, attributeFilter: ['class']});
  window.ppDiaryBook = {reload: function () { load(B ? B.page : -1); }};
})();
