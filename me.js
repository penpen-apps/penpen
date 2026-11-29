/* penpen look & feel, My profile and Settings
   - Light / Dark / Match my phone: one place decides, and every screen switches at once
   - My profile: shows what you saved; tap Edit to change it. Settings hold penpen's voice, scene and appearance
   - penpen is always the guide
   - Crew keeps people + safety; hotels, tours & transport move to Plan as "Bookings"
   - The penguins on Today move around on their own */
(function () {
  var LIGHT = '--bg:#F6EEDF;--card:#FFFDF8;--ink:#13324A;--muted:#4F6475;--line:#E8DCC6;--accent:#237566;--accentText:#1D5E52;--accentInk:#FFFFFF;--accentSoft:#E2EFEA;--sun:#F4A62A;--sunInk:#3D2A00;--chip:#EDE2CC;--leaf:#2E8B57;--warn:#A44A00;--warnSoft:#FFE9CC;--danger:#B3261E';
  var DARK = '--bg:#0B1E2D;--card:#13293B;--ink:#EAF4F7;--muted:#A7BCC9;--line:#21405A;--accent:#11606B;--accentText:#5FD8E2;--accentInk:#FFFFFF;--accentSoft:#123C48;--sun:#FFC93C;--sunInk:#3A2700;--chip:#1A3348;--leaf:#5BD39A;--warn:#FFB25C;--warnSoft:#3A2812;--danger:#FF8A80';
  var F = 'Nunito,-apple-system,BlinkMacSystemFont,sans-serif';
  var css =
    '.pp-maplink{display:inline-block;margin-top:6px;padding:6px 12px;border-radius:99px;background:var(--accent,#237566);color:var(--accentText,#fff)!important;font-weight:800;text-decoration:none;font-size:14px}' +
    'html.ppl{' + LIGHT + '}html.ppd{' + DARK + '}html.ppd{color-scheme:dark}html.ppl{color-scheme:light}' +
    /* My profile */
    '#pp-me{position:fixed;inset:0;z-index:99960;background:var(--bg);color:var(--ink);overflow:auto;padding:calc(14px + env(safe-area-inset-top)) 16px calc(30px + env(safe-area-inset-bottom));font:16px/1.4 ' + F + '}' +
    '#pp-me .top{display:flex;align-items:center;gap:10px;max-width:560px;margin:0 auto 6px}#pp-me .top h2{flex:1;margin:0;font:900 24px ' + F + '}' +
    '#pp-me .back{border:0;background:var(--card);color:var(--ink);border-radius:50%;width:40px;height:40px;font-size:24px;line-height:1;padding:0 0 3px;display:grid;place-items:center;cursor:pointer}' +
    '#pp-me .wrapme{max-width:560px;margin:0 auto}' +
    '#pp-me .mecard{display:flex;align-items:center;gap:14px;background:var(--card);border-radius:20px;padding:16px;margin-top:12px}' +
    '#pp-me .mecard .av{width:72px;height:72px;flex:0 0 72px;display:grid;place-items:center}#pp-me .mecard .av svg{width:72px;height:72px}' +
    '#pp-me .mecard .nm{font:900 22px ' + F + ';color:var(--ink)}#pp-me .mecard .ph{color:var(--muted);font-size:15px;margin-top:2px}' +
    '#pp-me .mecard .ed{margin-left:auto;border:1.5px solid var(--accent);background:none;color:var(--accentText);border-radius:14px;padding:9px 14px;font:800 15px ' + F + ';cursor:pointer}' +
    '#pp-me .edit{background:var(--card);border-radius:20px;padding:16px;margin-top:10px}' +
    '#pp-me .edit label{display:block;font:800 13px ' + F + ';color:var(--muted);margin:0 2px 6px}' +
    '#pp-me .edit input{width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:14px;padding:12px;font:17px ' + F + ';background:var(--bg);color:var(--ink)}' +
    '#pp-me .edit .btns{display:flex;gap:10px;margin-top:12px}#pp-me .edit .btns button{flex:1;min-height:50px;border-radius:14px;font:800 16px ' + F + ';cursor:pointer;border:1.5px solid var(--accent);background:none;color:var(--accentText)}' +
    '#pp-me .edit .btns .save{background:var(--accent);color:#fff;border-color:var(--accent)}#pp-me .edit .msg{text-align:center;color:var(--muted);font-size:14px;margin-top:8px;min-height:18px}' +
    '#pp-me details.nick{margin-top:10px}#pp-me .nk{margin-top:0;border-radius:0;border-top:1px solid var(--line)}#pp-me .nk input{margin-bottom:12px}#pp-me .nk .hint{color:var(--muted);font-size:14px;margin:0 2px 10px;line-height:1.45}#pp-me .nk .hint b{color:var(--ink,#13324A)}' +
    '#pp-me h3{font:900 13px ' + F + ';letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:22px 4px 8px}' +
    '#pp-me .rows{background:var(--card);border-radius:20px;overflow:hidden}' +
    '#pp-me details.grp{background:var(--card);border-radius:20px;margin-bottom:10px;overflow:hidden}#pp-me details.grp summary{display:flex;align-items:center;gap:12px;padding:15px 16px;cursor:pointer;list-style:none;font:800 16px ' + F + ';color:var(--ink)}#pp-me details.grp summary::-webkit-details-marker{display:none}' +
    '#pp-me details.grp summary small{display:block;color:var(--muted);font-weight:700;font-size:12.5px;margin:2px 0 0}#pp-me details.grp summary i{font-style:normal;font-size:22px;width:28px;text-align:center}#pp-me details.grp summary .chev{margin-left:auto;color:var(--muted);transition:transform .2s}#pp-me details.grp[open] summary .chev{transform:rotate(180deg)}' +
    '#pp-me details.grp .rows{border-radius:0;border-top:1px solid var(--line)}#pp-me details.grp .rows > div > span{font-size:15px;line-height:1.35}#pp-me .rows.solo{margin-top:4px}' +
    '#pp-me .rows > button,#pp-me .rows > div{display:flex;width:100%;align-items:center;gap:12px;border:0;background:none;font:16px ' + F + ';color:var(--ink);padding:15px 16px;border-top:1px solid var(--line);text-align:left;box-sizing:border-box}' +
    '#pp-me .rows > :first-child{border-top:0}#pp-me .rows i{font-style:normal;font-size:20px;width:26px;text-align:center}#pp-me .rows .chev{margin-left:auto;color:var(--muted)}' +
    '#pp-me .rows > div{flex-wrap:wrap}#pp-me .rows > div > span{flex:1 0 auto}' +
    '#pp-me .chips{display:flex;flex-wrap:wrap;gap:8px;width:100%;padding-left:38px;box-sizing:border-box}' +
    '#pp-me .chips button{border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:99px;padding:9px 14px;font:800 15px ' + F + ';cursor:pointer}' +
    '#pp-me .chips button.on{background:var(--accent);border-color:var(--accent);color:#fff}' +
    '#pp-me .gcar{display:flex;gap:4px;overflow-x:auto;width:100%;padding:6px 0 4px;scroll-snap-type:x mandatory}' +
    '#pp-me .gw{flex:0 0 84px;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:2px;font:800 12px ' + F + ';cursor:pointer;scroll-snap-align:start;padding:4px 0;border-radius:16px}' +
    '#pp-me .gw svg{animation:ppgb 1.4s ease-in-out infinite alternate;transform-origin:50% 90%;border-radius:50%;padding:2px}#pp-me .gw svg{transition:transform .25s}#pp-me .gw:not(.on){opacity:.75}#pp-me .gw.on svg{transform:scale(1.3);animation:none}#pp-me .gw.on span{color:var(--accentText);font-weight:900;margin-top:10px}' +
    '#pp-me .gpick{flex-basis:100%;margin:10px 0 2px;min-height:48px;border:0;border-radius:16px;background:#237566;color:#fff;font:800 16px '+F+';cursor:pointer}#pp-me .gpick[hidden]{display:none}#pp-me .gw.pv svg{outline:3px dashed #237566;outline-offset:2px;border-radius:50%}' +
    '#pp-me .gdesc{flex-basis:100%;margin:6px 0 0;color:var(--muted);font:700 14px/1.35 ' + F + ';text-align:center}#pp-me .swrow{flex-wrap:nowrap!important;gap:12px;cursor:pointer}#pp-me .swrow>span{flex:1 1 0%!important;min-width:0!important;white-space:normal!important}#pp-me .swrow small{display:block;margin:3px 0 0!important;line-height:1.35;white-space:normal!important}' +
    '#pp-me .sw{flex:none;width:54px;height:32px;border-radius:99px;border:0;background:#C9C2B6;position:relative;cursor:pointer;padding:0;transition:background .2s}#pp-me .sw i{position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .2s}#pp-me .sw.on{background:#237566}#pp-me .sw.on i{left:25px}' +
    '#pp-me .gw span{text-align:center;line-height:1.15}@keyframes ppgb{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-5px) rotate(4deg)}}' +
    '#pp-me .rows > a{display:flex;align-items:center;gap:12px;padding:15px 16px;border-top:1px solid var(--line);color:var(--ink);text-decoration:none;font:16px ' + F + '}' +
    '#pp-me .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#pp-me .stats.two{grid-template-columns:repeat(2,1fr);margin-top:8px}' +
    '#pp-me .stats > div{background:var(--card);border-radius:18px;padding:14px 8px;text-align:center}#pp-me .stats b{display:block;font:900 26px ' + F + ';color:var(--ink)}#pp-me .stats span{color:var(--muted);font-size:13px;font-weight:700}' +
    '#pp-me .buds{display:flex;gap:10px;overflow-x:auto}#pp-me .buds .bd{flex:0 0 100px;background:var(--card);border-radius:18px;padding:10px;text-align:center}#pp-me .buds svg{width:64px;height:64px}#pp-me .buds b{display:block}#pp-me .buds small{color:var(--muted);font-size:12px}' +
    '#pp-me .album{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}' +
    '#pp-me .pol{border:0;background:#fff;color:#13324A;border-radius:6px;padding:8px 8px 12px;box-shadow:0 4px 14px rgba(0,0,0,.12);text-align:left;font:inherit;cursor:pointer;transform:rotate(-1.5deg)}#pp-me .pol:nth-child(even){transform:rotate(1.5deg)}' +
    '#pp-me .pol .ph{height:110px;border-radius:3px;background:linear-gradient(160deg,var(--accentSoft),var(--chip));display:grid;place-items:center;overflow:hidden;margin-bottom:8px}' +
    '#pp-me .pol .cr{display:flex;align-items:flex-end;justify-content:center}#pp-me .pol .cr svg{width:54px;height:54px;margin:0 -6px}#pp-me .pol .big{font-size:40px}' +
    '#pp-me .pol b{display:block;font:800 14px ' + F + '}#pp-me .pol small{display:block;color:#4F6475;font-size:12px;margin-top:2px}#pp-me .pol.here .ph{box-shadow:inset 0 0 0 3px var(--accent)}#pp-me .pol.add{background:var(--card);color:var(--ink)}' +
    '#pp-me .stats.one{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr;gap:0;background:var(--card);border-radius:20px;overflow:hidden}#pp-me .stats.one > div{border-radius:0;border-left:1px solid var(--line);background:none;padding:16px 6px}#pp-me .stats.one > div:first-child{border-left:0}' +
    '#pp-me .rows details.howto{border-top:1px solid var(--line);padding:0 16px}#pp-me .rows details.howto summary{display:flex;align-items:center;gap:12px;padding:15px 0;cursor:pointer;list-style:none;font:16px ' + F + '}#pp-me .rows details.howto summary::-webkit-details-marker{display:none}#pp-me details.howto[open] .chev{transform:rotate(180deg)}#pp-me .rows details.howto .hw{padding-bottom:12px}#pp-me .rows > button small{display:block;color:var(--muted);font-size:13px}' +
    '#pp-me .who{color:var(--muted);font-size:14px;text-align:center;margin:16px 0 4px}' +
    /* the profile card on Crew: flight, guide, scene and appearance now live elsewhere */
    '.pp-hidex{display:none!important}' +
    'header #voice{display:none!important}' +
    '#pp-me .look{display:inline-flex;align-items:center;gap:6px;margin-top:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:99px;padding:8px 14px;font:800 14px ' + F + ';cursor:pointer}' +
    '#pp-me .sethd{display:flex;width:100%;align-items:center;gap:12px;margin-top:16px;border:0;background:var(--card);color:var(--ink);border-radius:20px;padding:15px 16px;font:800 16px ' + F + ';cursor:pointer;text-align:left}' +
    '#pp-me .sethd i{font-style:normal;font-size:20px}#pp-me .sethd .chev{margin-left:auto;color:var(--muted)}#pp-me .sethd + .rows{margin-top:8px}' +
    '#pp-me .rows small{color:var(--muted);font-weight:600;font-size:12.5px;margin-left:4px}' +
    '.pp-acc{position:absolute;transform:translate(-50%,-50%);line-height:1;pointer-events:none;z-index:2;filter:drop-shadow(0 1px 1px rgba(0,0,0,.2));background:none!important;padding:0!important;box-shadow:none!important;border:0!important;margin:0!important}' +
    /* tap a penguin: a little speech bubble pops over its head */
    '.pp-tb{position:fixed;z-index:99950;max-width:230px;background:var(--card);color:var(--ink);font:700 14.5px/1.3 ' + F + ';padding:9px 12px;border-radius:16px;box-shadow:0 6px 20px rgba(19,50,74,.22);transform:translate(-50%,-100%);animation:ppTb .22s ease-out;pointer-events:none}' +
    '.pp-tb:after{content:"";position:absolute;left:50%;bottom:-7px;width:14px;height:14px;background:var(--card);transform:translateX(-50%) rotate(45deg);border-radius:2px}' +
    '@keyframes ppTb{from{opacity:0;transform:translate(-50%,-88%) scale(.85)}to{opacity:1;transform:translate(-50%,-100%)}}' +
    /* little penpen that hangs around each page */
    '.pp-budrow{position:relative;height:62px;margin:2px 0 4px;overflow:visible}' +
    '.pp-buddy{position:absolute;left:0;top:2px;width:58px;height:58px;border:0;background:none;padding:0;cursor:pointer;animation:ppStroll 16s ease-in-out infinite}' +
    '.pp-buddy .bd{position:relative;width:46px;height:46px;animation:ppWad 1.8s ease-in-out infinite}.pp-buddy svg{width:46px;height:46px}' +
    '.pp-buddy .prop{position:absolute;right:-2px;bottom:6px;font-size:20px;animation:ppProp 1.2s ease-in-out infinite}' +
    '@keyframes ppStroll{0%,8%{left:0}45%,55%{left:calc(100% - 60px)}92%,100%{left:0}}' +
    '@keyframes ppProp{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) translateY(-2px)}}' +
    /* penpen on the map */
    '.pp-mapen{background:none;border:0}.pp-mapen .mp{position:relative;width:40px;height:40px;animation:ppWad 1.4s ease-in-out infinite;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}.pp-mapen svg{width:40px;height:40px}' +
    /* penguins with a mind of their own */
    '#pp-scene .pp-who > svg,#pp-scene .pp-guide > svg{transform-origin:50% 92%;transform-box:fill-box}' +
    '.pp-a-hop{animation:ppHop .8s ease}.pp-a-wig{animation:ppWig2 .9s ease}.pp-a-wad{animation:ppWad 1.8s ease}.pp-a-dance{animation:ppDance 1.4s ease}' +
    '@keyframes ppHop{0%,100%{transform:translateY(0)}25%{transform:translateY(-20px) scale(1.03,.97)}50%{transform:translateY(0) scale(1.06,.92)}70%{transform:translateY(-7px)}}' +
    '@keyframes ppWig2{0%,100%{transform:rotate(0)}20%{transform:rotate(-9deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}80%{transform:rotate(4deg)}}' +
    '@keyframes ppLook{0%,100%{transform:scaleX(1)}20%,45%{transform:scaleX(-1)}55%,85%{transform:scaleX(1) rotate(4deg)}}' +
    '@keyframes ppWad{0%,100%{transform:translateX(0) rotate(0)}15%{transform:translateX(-6px) rotate(-6deg)}35%{transform:translateX(-12px) rotate(6deg)}55%{transform:translateX(-6px) rotate(-6deg)}75%{transform:translateX(0) rotate(5deg)}}' +
    '@keyframes ppSpin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}' +
    '@keyframes ppDance{0%,100%{transform:rotate(0) translateY(0)}20%{transform:rotate(-10deg) translateY(-6px)}40%{transform:rotate(10deg) translateY(0)}60%{transform:rotate(-10deg) translateY(-6px)}80%{transform:rotate(10deg) translateY(0)}}' +
    '.pp-emo{position:absolute;font-size:20px;pointer-events:none;animation:ppEmo 1.6s ease-out forwards;z-index:3}' +
    '@keyframes ppEmo{0%{opacity:0;transform:translateY(6px) scale(.6)}20%{opacity:1;transform:translateY(-4px) scale(1)}100%{opacity:0;transform:translateY(-34px) scale(1)}}' +
    '@media (prefers-reduced-motion:reduce){[class*=pp-a-],.pp-emo{animation:none!important}}';

  function prefs() { try { return JSON.parse(localStorage.getItem('pp_prefs') || '{}'); } catch (e) { return {}; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function navBtn(label) {
    if (label === 'Crew' || label === 'More') { var nb = document.querySelector('nav button[data-p="p-safety"]'); return nb && { click: function () { if (window.ppNavGo) window.ppNavGo('p-safety'); else nb.click(); } }; }
    return [].slice.call(document.querySelectorAll('button')).filter(function (b) { return b.textContent.trim() === label && b.className !== 'back'; })[0]; }

  /* ---------- light / dark ---------- */
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function mode() { return prefs().mode || 'auto'; }
  function theme() {
    var m = mode(), d = m === 'dark' || (m !== 'light' && mq.matches), h = document.documentElement;
    h.classList.toggle('ppd', d); h.classList.toggle('ppl', !d);
    if (document.body) document.body.classList.toggle('pp-dark', d);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', d ? '#0B1E2D' : '#F6EEDF');
  }
  try { mq.addEventListener('change', theme); } catch (e) { mq.addListener(theme); }
  window.ppTheme = theme;

  /* the app's own settings buttons only work inside Crew, so we press them there */
  function pref(v) {
    var host = document.getElementById('crew'); if (!host) return false;
    var b = document.createElement('button'); b.type = 'button'; b.dataset.pref = v; b.style.display = 'none';
    host.appendChild(b); b.click(); b.remove(); setTimeout(theme, 30); return true;
  }

  /* ---------- me ---------- */
  function meData() {
    var r = null; try { r = JSON.parse(localStorage.getItem('pp_c_penpenProfiles:[]') || 'null'); } catch (e) {}
    var p = r && (r.people || []).filter(function (x) { return x.isMe; })[0];
    var tok = {}; try { tok = JSON.parse(localStorage.getItem('pp_tok') || '{}') || {}; } catch (e) {}
    return { name: (p && p.name) || tok.name || 'Me', phone: (p && p.phone) || '', email: tok.email || '' };
  }
  function avatar() {
    var s = document.querySelector('#pp-scene .pp-me > svg');
    if (s) { try { localStorage.setItem('pp_me_av', s.outerHTML); } catch (e) {} return s.outerHTML; }
    return localStorage.getItem('pp_me_av') || '<span style="font-size:40px">🐧</span>';
  }
  /* the original profile card lives on Crew: open it out of sight, use it, come back */
  function withProf(fn, stay) {
    var cur = document.querySelector('button[aria-current="page"]'), back = cur && cur.textContent.trim();
    var c = navBtn('Crew'); if (c) c.click();
    var tries = 0, tapped = false;
    (function wait() {
      var p = document.querySelector('#crew .pp-prof.pp-mine');
      if (p) { fn(p); if (!stay && back && back !== 'Crew') setTimeout(function () { var b = navBtn(back); if (b) b.click(); }, 400); return; }
      var mine = [].slice.call(document.querySelectorAll('#crew .pp-list button')).filter(function (b) { return /· you/.test(b.textContent); })[0];
      if (mine && !tapped) { tapped = true; mine.click(); }
      if (++tries < 40) setTimeout(wait, 150); else fn(null);
    })();
  }

  var SCENES = [['auto', 'Auto'], ['beach', 'Beach'], ['mountain', 'Mountain'], ['city', 'City'], ['desert', 'Desert'], ['snow', 'Snow']];
  var MODES = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match my phone']];
  /* ---------- guides: one penpen, many personalities (voice + a little signature look) ---------- */
  var ACC = { bubbly: '', sweet: '🎀', hyper: '⚡', buddy: '🧢', sunny: '🌻', coolcat: '🕶️', goofydad: '🥸', trailer: '🎬', surfer: '🌺', grandma: '👓' };
  var EYES = { coolcat: 1, goofydad: 1, grandma: 1 };
  function guide() { return window.ppGuideNow ? window.ppGuideNow() : 'bubbly'; }
  function guideChips() {
    var g = guide();
    return (window.ppGuides || [{ id: 'bubbly', label: 'penpen' }]).map(function (v, n) {
      var L = window.ppLook, inner = L && L.svg(v.id), nav = document.querySelector('#navpen svg');
      if (!inner && nav) inner = nav.getAttribute('data-orig') || nav.innerHTML;
      return '<button type="button" data-k="guide" data-v="' + v.id + '" class="gw' + (v.id === g ? ' on' : '') + '" aria-label="' + esc(L ? L.name(v.id) : v.label) + '">' +
        '<svg viewBox="-7 -14 134 134" width="64" height="64" aria-hidden="true" style="animation-delay:-' + (n * 0.37).toFixed(2) + 's">' + (inner || '') + '</svg><span>' + esc(L ? L.name(v.id) : v.label) + '</span></button>';
    }).join('');
  }
  // every penpen on screen wears the chosen guide's own look (and name tag)
  function dress() {
    var g = guide(), L = window.ppLook, inner = L && L.svg(g);
    [].slice.call(document.querySelectorAll('#pp-scene .pp-guide, #navpen, #pp-talk .orb, .pp-buddy .bd, .pp-mapen .mp')).forEach(function (host) {
      var a = host.querySelector(':scope > .pp-acc'); if (a) a.remove();
      var svg = host.querySelector('svg'); if (!svg) return;
      if (inner) { if (svg.getAttribute('data-g') !== g) { if (!svg.getAttribute('data-g')) svg.setAttribute('data-orig', svg.innerHTML); svg.innerHTML = inner; svg.setAttribute('data-g', g); } }
      else if (svg.getAttribute('data-g')) { svg.innerHTML = svg.getAttribute('data-orig') || svg.innerHTML; svg.removeAttribute('data-g'); }
    });
    var tag = document.querySelector('#pp-scene .pp-guide'), nm = L ? L.name(g) : 'penpen';
    if (tag) [].slice.call(tag.querySelectorAll('*')).forEach(function (e) {
      if (e.closest('svg') || e.children.length) return;
      var t = e.textContent.trim(); if (t && t !== nm && L && L.list().some(function (x) { return x.name === t; })) e.textContent = nm;
    });
  }
  window.addEventListener('pp-guide', function () { setTimeout(dress, 30); });
  function chips(list, cur, kind) { return list.map(function (x) { return '<button type="button" data-k="' + kind + '" data-v="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + x[1] + '</button>'; }).join(''); }

  var SHEET_HOME = '18G3VsiWgZBsLceIXun9507UXe9prThqQHIe1iFufEro';
  function fmtD(d) { return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; }
  function isoD(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function cache(k) { try { return JSON.parse(localStorage.getItem('pp_c_' + k + ':[]') || 'null'); } catch (e) { return null; } }
  function tripFacts() {
    var P = cache('penpenPlan'), days = (P && P.days) || [], places = {};
    days.forEach(function (d) { (d.stops || []).forEach(function (st) { var c = String(st.place || '').split(',').pop().trim(); if (c && !/airport|terminal/i.test(c)) places[c] = 1; }); });
    return { start: days.length ? isoD(days[0].day) : null, end: days.length ? isoD(days[days.length - 1].day) : null, places: Object.keys(places) };
  }
  // "now" while a trip is on, "in 46 days" before it starts, nothing after it
  function when(t) {
    if (!t.s) return '';
    var d = new Date(), today = new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.round((t.s - today) / 864e5);
    if (n > 0) return ' · ' + new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(n, 'day');
    return today <= (t.e || t.s) ? ' · now' : '';
  }
  // My profile: a little travel album
  function summary() {
    var T = cache('penpenToday') || {}, f = tripFacts(), yr = new Date().getFullYear();
    var list = []; try { list = JSON.parse(localStorage.getItem('pp_trips_list') || '[]'); } catch (e) {}
    var cur = localStorage.getItem('pp_trip_id') || '';
    if (!list.length) list = [{ id: cur, name: localStorage.getItem('pp_trip_name') || (T.hello && T.hello.trip) || 'This trip' }];
    var trips = list.map(function (t) {
      var here = (t.id || '') === cur, s = isoD(t.start) || (here ? f.start : null), e = isoD(t.end) || (here ? f.end : null);
      return { id: t.id || '', name: t.name, s: s, e: e, here: here, where: t.where || '' };
    });
    var open = trips.filter(function (t) { return t.here && t.s; })[0]; if (open) yr = open.s.getFullYear();
    var thisYear = trips.filter(function (t) { return t.s ? t.s.getFullYear() === yr : t.here; });   // a trip with no dates yet only counts if it's the open one
    var days = thisYear.reduce(function (n, t) { return n + (t.s && t.e ? Math.round((t.e - t.s) / 864e5) + 1 : 0); }, 0);
    var places = {}; f.places.forEach(function (p) { places[p] = 1; }); trips.forEach(function (t) { if (!t.here && t.where) t.where.split(/[-–,·]/).forEach(function (p) { if (p.trim()) places[p.trim()] = 1; }); });
    var mine = T.budget && T.budget.mine ? Math.round(T.budget.mine.spent || 0) : 0;
    var X = null; try { X = JSON.parse(localStorage.getItem('pp_trip') || 'null'); } catch (e) {}
    var nExp = X && X.tabs && X.tabs.Expenses ? X.tabs.Expenses.rows.slice(1).filter(function (r) { return r[1]; }).length : null;
    var whos = [].slice.call(document.querySelectorAll('#pp-scene .pp-who:not(.pp-me)'));
    var buddies = whos.map(function (w) { var sv = w.querySelector('svg'), nm = (w.textContent || '').trim(); return sv ? '<div class="bd">' + sv.outerHTML + '<b>' + esc(nm) + '</b><small>1 trip together</small></div>' : ''; }).join('');
    var crew = whos.concat([document.querySelector('#pp-scene .pp-me')]).filter(Boolean).map(function (w) { var sv = w.querySelector('svg'); return sv ? sv.outerHTML : ''; }).join('');
    var stat = function (n, l) { return n == null ? '' : '<div><b>' + n + '</b><span>' + l + '</span></div>'; };
    return '<h3>' + yr + ' in travel</h3><div class="stats one">' + stat(thisYear.length, thisYear.length === 1 ? 'Trip' : 'Trips') + stat(Object.keys(places).length, Object.keys(places).length === 1 ? 'Place' : 'Places') + stat(nExp, 'Expenses') + '</div>' +
      (buddies ? '<h3>Travel buddies</h3><div class="buds">' + buddies + '</div>' : '') +
      '<h3>My trips</h3><div class="album">' + trips.map(function (t) {
        return '<button type="button" class="pol' + (t.here ? ' here' : '') + '" data-trip="' + esc(t.id) + '" data-name="' + esc(t.name) + '"><div class="ph">' + (t.here && crew ? '<div class="cr">' + crew + '</div>' : '<span class="big">🧳</span>') + '</div>' +
          '<b>' + esc(t.name) + '</b><small>' + (t.s ? fmtD(t.s) + (t.e ? ' – ' + fmtD(t.e) : '') + ', ' + t.s.getFullYear() : (t.where || '')) + when(t) + '</small></button>';
      }).join('') + '<button type="button" class="pol add" data-a="newtrip"><div class="ph"><span class="big">＋</span></div><b>New trip</b><small>start planning</small></button></div>';
  }
  /* My nicknames: what people call YOU ("Babylove Brad"), so when someone logs an expense by voice, penpen knows it's you.
     Saved to the trip's Nicknames column; everyone sees them in Travel buddies. */
  function nickBlock(msg, open) {
    var r = null; try { r = JSON.parse(localStorage.getItem('pp_c_penpenProfiles:[]') || 'null'); } catch (e) {}
    if (!r || !r.me || !r.people) return '';
    var mine = r.people.filter(function (p) { return p.isMe; })[0] || {};
    return '<details class="grp nick"' + (open ? ' open' : '') + '><summary><i>🏷️</i><span>My nicknames <small>' + (mine.nicks ? esc(mine.nicks) : 'so penpen knows when someone means you') + '</small></span><span class="chev">▾</span></summary>' +
      '<div class="edit nk"><p class="hint"><b>What do your travel buddies call you?</b> Add your nicknames, like “babe” or “Babylove ' + esc(r.me) + '”. ' +
      'Then when someone logs an expense by talking or typing, like “I paid for babe’s lunch”, penpen knows it was for you.</p>' +
      '<label for="pp-nk">Nicknames, separated by commas</label><input id="pp-nk" autocomplete="off" value="' + esc(mine.nicks || '') + '" placeholder="e.g. babe, Babylove ' + esc(r.me) + '">' +
      '<p class="hint">Everyone on the trip can see these in Travel buddies.</p>' +
      '<div class="btns"><button type="button" class="save" data-a="nicks">Save</button></div><div class="msg" role="status">' + (msg || '') + '</div></div></details>';
  }
  /* ---- switching guide: "Are you sure?", then the new guide pops up big with confetti and says hello ---- */
  function gName(id) { return window.ppLook && window.ppLook.name ? window.ppLook.name(id) : id; }
  function gSvg(id, cls) { var s = window.ppLook && window.ppLook.svg ? window.ppLook.svg(id) : ''; if (!s && window.ppFrontPen) s = window.ppFrontPen(); return '<svg class="' + cls + '" viewBox="-1 -6 122 122" aria-hidden="true">' + s + '</svg>'; }
  function gStyle() {
    if (document.getElementById('pp-gsw-css')) return;
    var st = document.createElement('style'); st.id = 'pp-gsw-css';
    st.textContent = '.pp-gsw{position:fixed;inset:0;z-index:99997;background:rgba(19,50,74,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}' +
      '.pp-gsw .c{width:100%;max-width:420px;background:var(--card,#FFFDF8);color:var(--ink,#13324A);border-radius:26px;padding:20px 18px calc(18px + env(safe-area-inset-bottom));text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.2)}' +
      '.pp-gsw .pair{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:6px}.pp-gsw .pair svg{width:84px;height:84px}.pp-gsw .pair .old{opacity:.5;width:60px;height:60px}.pp-gsw .pair b{font-size:26px;color:#237566}' +
      '.pp-gsw h3{margin:4px 0 4px;font:600 22px Fredoka,Nunito,sans-serif}.pp-gsw p{margin:0 0 16px;color:var(--muted,#4F6475);font-weight:700}' +
      '.pp-gsw .r{display:flex;gap:10px}.pp-gsw .r button{flex:1;min-height:52px;border-radius:16px;font:800 16px Nunito,sans-serif;border:1.5px solid #237566;background:transparent;color:#237566}.pp-gsw .r button.y{background:#237566;color:#fff}' +
      '.pp-wel{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 40%,#FFF8EE,#F6EEDF 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;overflow:hidden;color:#13324A}' +
      '.pp-wel .bub{position:relative;max-width:320px;background:#fff;border-radius:22px;padding:14px 18px;font:700 18px/1.35 Nunito,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.1);opacity:0;animation:ppBub .4s .55s ease-out forwards}' +
      '.pp-wel .bub:after{content:"";position:absolute;left:50%;bottom:-10px;margin-left:-10px;border:10px solid transparent;border-bottom:0;border-top-color:#fff}' +
      '.pp-wel .big{width:min(62vw,260px);height:min(62vw,260px);animation:ppPop .7s cubic-bezier(.2,1.6,.4,1) both}' +
      '.pp-wel h2{margin:0;font:600 30px Fredoka,Nunito,sans-serif}.pp-wel small{font-weight:800;color:#4F6475}' +
      '.pp-wel button{margin-top:8px;min-width:220px;min-height:56px;border:0;border-radius:18px;background:#237566;color:#fff;font:800 18px Nunito,sans-serif}' +
      '.pp-wel i{position:absolute;top:-20px;width:10px;height:16px;border-radius:3px;animation:ppConf 2.4s linear forwards}' +
      '@keyframes ppPop{0%{transform:scale(.2) translateY(120px);opacity:0}100%{transform:none;opacity:1}}@keyframes ppBub{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      '@keyframes ppConf{to{transform:translateY(110vh) rotate(720deg)}}' +
      '@media (prefers-reduced-motion:reduce){.pp-wel .big,.pp-wel .bub{animation:none;opacity:1}.pp-wel i{display:none}}';
    document.head.appendChild(st);
  }
  // is penpen reading replies out loud? The 🔊 button in the header knows (it starts on before anything is saved)
  function voiceOn() { var vb = document.getElementById('voice'); return vb ? vb.getAttribute('aria-pressed') === 'true' : localStorage.getItem('pp_voice') === 'on'; }
  function askSwitch(from, to, yes) {
    gStyle();
    var o = document.createElement('div'); o.className = 'pp-gsw'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Switch guide?');
    o.innerHTML = '<div class="c"><div class="pair">' + (from ? gSvg(from, 'old') + '<b aria-hidden="true">→</b>' : '') + gSvg(to, 'new') + '</div>' +
      '<h3>Switch to ' + esc(gName(to)) + '?</h3><p>' + esc(window.ppLook && window.ppLook.tag ? window.ppLook.tag(to) : '') + (from ? ' · ' + esc(gName(from)) + ' will take a break.' : '') + '</p>' +
      '<div class="r"><button type="button" data-n="1">Keep ' + esc(from ? gName(from) : 'mine') + '</button><button type="button" class="y" data-y="1">Yes, switch</button></div></div>';
    document.body.appendChild(o);
    o.onclick = function (e) { var t = e.target.closest('button'); if (e.target === o || (t && t.dataset.n)) return o.remove(); if (t && t.dataset.y) { o.remove(); yes(); } };
    o.querySelector('[data-y]').focus();
  }
  function welcome(id) {
    gStyle();
    var o = document.createElement('div'); o.className = 'pp-wel'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', gName(id) + ' says hi');
    var conf = '', COL = ['#F4A62A', '#E46F5A', '#237566', '#7C6BB8', '#D6457A', '#5BC8C0'];
    for (var i = 0; i < 26; i++) conf += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + COL[i % COL.length] + ';animation-delay:' + (Math.random() * .6).toFixed(2) + 's"></i>';
    o.innerHTML = conf + '<div class="bub">' + esc(window.ppGuideLine ? window.ppGuideLine(id) : 'Hi! I’m your new guide.') + '</div>' + gSvg(id, 'big') +
      '<h2>' + esc(gName(id)) + '</h2><small>is your guide now</small><button type="button">Let’s go!</button>';
    document.body.appendChild(o);
    o.querySelector('button').onclick = function () { o.remove(); };
    o.querySelector('button').focus();
  }
  function openMe(mode) {
    if (document.getElementById('pp-me')) return;
    var S = mode === 'settings';
    var cur = document.querySelector('button[aria-current="page"]'), back = cur && cur.textContent.trim();
    var w = document.createElement('div'); w.id = 'pp-me'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', S ? 'Settings' : 'My profile');
    if (S) w.className = 'pp-set';
    document.body.appendChild(w);
    if (!S && window.ppTrips) window.ppTrips.list().then(function (l) {
      try { localStorage.setItem('pp_trips_list', JSON.stringify(l.map(function (t) { return { id: t.id, name: t.name, start: t.start, end: t.end, where: t.where }; }))); } catch (e) {}
      var a = w.querySelector('.sum'); if (a && document.body.contains(w)) a.innerHTML = summary();
    }, function () {});
    var nickMsg = '';
    function paint(editing, msg) {
      var m = meData(), P = prefs(), sheet = 'https://docs.google.com/spreadsheets/d/' + (localStorage.getItem('pp_trip_id') || SHEET_HOME) + '/edit';
      w.innerHTML = '<div class="top"><button class="back" aria-label="Back">‹</button><h2>' + (S ? 'Settings' : 'My profile') + '</h2></div><div class="wrapme">' +
        (S ? '<details class="grp"><summary><i>💬</i><span>Help and support <small>Quick tour · Privacy · About</small></span><span class="chev">▾</span></summary><div class="rows">' +
          '<button type="button" data-x="tour"><span>Quick tour <small>penpen shows you around</small></span><span class="chev">›</span></button>' +
          '<button type="button" data-x="priv"><span>Privacy and account <small>Location · Your data · Clear this phone</small></span><span class="chev">›</span></button>' +
          '<button type="button" data-x="about"><span>About penpen <small>What penpen is · Built with Gemini</small></span><span class="chev">›</span></button></div></details>' +
          '<details class="grp"><summary><i>🧳</i><span>Trips <small>My trips · Trip sheet</small></span><span class="chev">▾</span></summary><div class="rows">' +
          '<button type="button" data-a="newtrip"><span>My trips <small>switch trips or start a new one</small></span><span class="chev">›</span></button>' +
          '<a href="' + sheet + '" target="_blank" rel="noopener">Open this trip’s Google Sheet<span class="chev">↗</span></a></div></details>' +
          '<details class="grp"><summary><i>🐧</i><span>Choose your guide <small>Who shows you around · Read replies out loud</small></span><span class="chev">▾</span></summary><div class="rows">' +
          '<div><span>Your guide <small>tap one to hear them</small></span><div class="gcar">' + guideChips() + '</div><p class="gdesc" id="pp-gdesc">' + esc(window.ppLook && window.ppLook.tag ? window.ppLook.name(guide()) + ' · ' + window.ppLook.tag(guide()) : '') + '</p><button type="button" class="gpick" id="pp-gpick" hidden>Make my guide</button></div>' +
          '<div class="swrow"><span>Read replies out loud <small>When it’s on, penpen says his chat replies out loud. Talk and Translate always speak.</small></span>' + (function () { var on = voiceOn(); return '<button type="button" data-k="aloud" data-v="' + (on ? 'off' : 'on') + '" class="sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Read replies out loud"><i></i></button>'; })() + '</div></div></details>' +
          '<details class="grp"><summary><i>🎨</i><span>Look <small>Scene · Light or dark</small></span><span class="chev">▾</span></summary><div class="rows">' +
          '<div><span>Scene <small>colours the whole app</small></span><div class="chips">' + chips(SCENES, P.scene || 'auto', 'scene') + '</div></div>' +
          '<div><span>Appearance</span><div class="chips">' + chips(MODES, P.mode || 'auto', 'mode') + '</div></div></div></details>' +
          '<div class="rows solo"><button type="button" data-a="install"><i>📲</i>Add penpen to my phone<span class="chev">›</span></button>' +
          '<button type="button" data-a="out"><i>↩︎</i>Sign out</button></div>'
        : '<div class="mecard"><div class="av">' + avatar() + '</div><div><div class="nm">' + esc(m.name) + '</div><div class="ph">' + (m.phone ? '📞 ' + esc(m.phone) : 'No phone number yet') + '</div></div>' +
          (editing ? '' : '<button type="button" class="ed" data-a="edit">✏️ Edit</button>') + '</div>' +
          (editing ? '<div class="edit"><label for="pp-me-ph">My phone</label><input id="pp-me-ph" type="tel" inputmode="tel" placeholder="e.g. 0917 123 4567" value="' + esc(m.phone) + '">' +
            '<div class="btns"><button type="button" data-a="cancel">Cancel</button><button type="button" class="save" data-a="save">Save</button></div>' +
            '<button type="button" class="look" data-a="penguin">🎨 Edit my look</button><div class="msg">' + (msg || '') + '</div></div>' : '') +
          nickBlock(nickMsg, !!nickMsg) + '<div class="sum">' + summary() + '</div>') +
        '<div class="who">' + esc(m.email) + '</div></div>';
      if (editing) setTimeout(function () { var i = document.getElementById('pp-me-ph'); if (i) i.focus(); }, 50);
    }
    paint(false);
    function close() { w.remove(); if (back && back !== 'Crew' && !document.querySelector('button[aria-current="page"]')) { var b = navBtn(back); if (b) b.click(); } }
    w.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) { var row = e.target.closest('.swrow'); if (row && row.querySelector('.sw')) row.querySelector('.sw').click(); return; }   // the whole row is the switch
      if (b.classList.contains('back')) return close();
      if (b.dataset.gp) {   // "Make Sunny my guide": are you sure?, then the welcome
        var gnow = window.ppGuideNow ? window.ppGuideNow() : '', gid = b.dataset.gp, chip = w.querySelector('.gw[data-v="' + gid + '"]');
        return askSwitch(gnow, gid, function () {
          [].slice.call(w.querySelectorAll('.gw')).forEach(function (x) { x.classList.toggle('on', x.dataset.v === gid); x.classList.remove('pv'); });
          welcome(gid);
          if (window.ppPickGuide) window.ppPickGuide(gid); dress();
          var gpb = document.getElementById('pp-gpick'); if (gpb) gpb.hidden = true;
          if (chip) chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      }
      if (b.dataset.k === 'guide') {
        // Kate, Nov 30: a tap lets you HEAR the guide first; switching is its own button (then "are you sure?" and the welcome)
        var now = window.ppGuideNow ? window.ppGuideNow() : '';
        [].slice.call(b.parentNode.children).forEach(function (x) { x.classList.toggle('pv', x === b && b.dataset.v !== now); });
        if (window.ppHearGuide) window.ppHearGuide(b.dataset.v);
        var gp = document.getElementById('pp-gpick');
        if (gp) { gp.hidden = b.dataset.v === now; gp.dataset.gp = b.dataset.v; gp.textContent = 'Make ' + gName(b.dataset.v) + ' my guide'; }
        var gd = document.getElementById('pp-gdesc'); if (gd && window.ppLook && window.ppLook.tag) gd.textContent = window.ppLook.name(b.dataset.v) + ' · ' + window.ppLook.tag(b.dataset.v);
        b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); return;
      }
      if (b.dataset.k === 'aloud') {
        var on = voiceOn(), want = b.dataset.v === 'on', vb = document.getElementById('voice');
        if (on !== want && vb) vb.click(); else if (on !== want) localStorage.setItem('pp_voice', want ? 'on' : 'off');
        if (b.classList.contains('sw')) { b.classList.toggle('on', want); b.dataset.v = want ? 'off' : 'on'; b.setAttribute('aria-checked', String(want)); return; }
        [].slice.call(b.parentNode.children).forEach(function (x) { x.classList.toggle('on', x === b); }); return;
      }
      if (b.dataset.k) {
        if (pref(b.dataset.k + ':' + b.dataset.v)) { [].slice.call(b.parentNode.children).forEach(function (x) { x.classList.toggle('on', x === b); }); }
        return;
      }
      var a = b.dataset.a;
      if (b.dataset.trip !== undefined) { if (b.classList.contains('here')) return close(); w.remove(); if (window.ppTrips) window.ppTrips.open(b.dataset.trip, b.dataset.name); return; }
      if (a === 'newtrip') { w.remove(); if (window.ppOpenTrips) window.ppOpenTrips(); return; }
      if (a === 'edit') return paint(true);
      if (a === 'nicks') {
        var nk = (w.querySelector('#pp-nk') || {}).value || '';
        b.disabled = true; b.textContent = 'Saving…';
        var nm = w.querySelector('.nk .msg'); if (nm) nm.textContent = '';
        window.ppCall('penpenSaveProfile', [{ nicks: nk.trim() }]).then(function (r) {
          try { if (r && r.people) localStorage.setItem('pp_c_penpenProfiles:[]', JSON.stringify(r)); } catch (e) {}
          if (window.ppCrewStale) window.ppCrewStale();
          nickMsg = 'Saved ✓ penpen will know these mean you.'; paint(false); nickMsg = '';
        }, function (er) {
          b.disabled = false; b.textContent = 'Save';
          if (nm) nm.textContent = (er && er.message) || 'Couldn\u2019t save. Check your connection and try again.';
        });
        return;
      }
      if (a === 'cancel') return paint(false);
      if (a === 'save') {
        var v = document.getElementById('pp-me-ph').value.trim();
        b.disabled = true; b.textContent = 'Saving…';
        withProf(function (p) {
          var ins = p ? p.querySelectorAll('input') : [], ph = ins[ins.length - 1], sv = p && p.querySelector('[data-pfsave]');
          if (!ph || !sv) return paint(true, "Couldn't save — try again.");
          ph.value = v; ph.dispatchEvent(new Event('input', { bubbles: true })); sv.click();
          setTimeout(function () {
            var done = function () { paint(false); };
            if (window.ppCall) window.ppCall('penpenProfiles', []).then(done, done); else done();
          }, 1200);
        });
        return;
      }
      if (a === 'penguin') { w.remove(); withProf(function (p) { var ed = p && p.querySelector('[data-edit]'); if (ed) ed.click(); }, true); return; }
      if (a === 'voice' && window.ppVoicePicker) window.ppVoicePicker();
      if (a === 'install' && window.ppInstall) window.ppInstall();
      if (a === 'out' && window.ppSignOut) window.ppSignOut();
    };
  }
  window.ppOpenMe = function () { openMe(); };
  window.ppOpenSettings = function () { openMe('settings'); };

  /* ---------- Crew & Plan tidy-up ---------- */
  // penpen's place tips: turn the Maps address into a tappable button
  function mapLinks() {
    document.querySelectorAll('.msg:not([data-lk])').forEach(function (m) {
      m.setAttribute('data-lk', '1');
      var t = m.textContent, i = t.indexOf('https://www.google.com/maps/'), tel = t.indexOf('tel:');
      if (i < 0 && tel < 0) return;
      var at = i >= 0 ? i : tel, url = t.slice(at).split(/\s/)[0], name = t.slice(0, at).trim();
      m.textContent = name + ' ';
      var a = document.createElement('a'); a.href = url; a.rel = 'noopener'; a.className = 'pp-maplink';
      if (tel >= 0 && i < 0) a.textContent = 'Call now';
      else { a.target = '_blank'; a.textContent = /\/maps\/dir\//.test(url) ? 'Open the route in Google Maps ›' : 'Open in Google Maps ›'; }
      m.appendChild(a);
    });
  }
  function tidy() {
    mapLinks();
    // penpen is always the guide
    if (prefs().guide && prefs().guide !== 'penpen') pref('guide:penpen');
    // profile card on Crew: hide flight + the settings that moved to My profile
    var p = document.querySelector('#crew .pp-prof');
    if (p && !p.dataset.tidy) {
      p.dataset.tidy = '1';
      [].slice.call(p.children).forEach(function (k, i, all) {
        var t = (k.textContent || '').trim().toUpperCase();
        if (/^MY FLIGHT$/.test(t)) { k.classList.add('pp-hidex'); if (all[i + 1] && all[i + 1].tagName === 'INPUT') all[i + 1].classList.add('pp-hidex'); }
        if (/^(WHO GUIDES YOU|SCENE|APPEARANCE)$/.test(t)) { k.classList.add('pp-hidex'); if (all[i + 1]) all[i + 1].classList.add('pp-hidex'); }
        if (k.matches && k.matches('[data-tour]')) k.classList.add('pp-hidex');
      });
    }
    // hotels, tours & transport live on their own Bookings page (not in the itinerary)
    var tc = document.getElementById('trip-ct'), sp = document.querySelector('#p-safety .scroll');
    if (tc && sp && !sp.contains(tc)) sp.appendChild(tc);
    // "Whole trip" first in the Plan day picker
    var days = document.getElementById('days');
    if (days) { var w = [].slice.call(days.querySelectorAll('button')).filter(function (b) { return /whole trip/i.test(b.textContent); })[0];
      if (w && w.parentNode.firstElementChild !== w) w.parentNode.insertBefore(w, w.parentNode.firstElementChild);
      var live = days.querySelector('button[data-live]');
      if ((live || w) && !tidy.whole && days.offsetParent) { tidy.whole = 1; (live || w).click(); } }   // open the Plan on Today during the trip, else on the whole trip
    buddies(); dress();
    var fr = document.querySelector('#p-safety .fred');
    if (fr && /Travel buddies & contacts/.test(fr.textContent)) fr.childNodes.forEach(function (n) { if (n.nodeType === 3 && /Travel buddies & contacts/.test(n.textContent)) n.textContent = n.textContent.replace('Travel buddies & contacts', 'Travel buddies & safety'); });
    if (fr && fr.firstElementChild && /Travel buddies & contacts/.test(fr.firstElementChild.textContent) && !fr.firstElementChild.children.length) fr.firstElementChild.textContent = 'Travel buddies & safety';
  }

  /* ---------- penguins with a mind of their own ---------- */
  var MOVES = ['pp-a-hop', 'pp-a-wig', 'pp-a-wad', 'pp-a-dance'];
  var EMO = ['♪', '❤️', '✨', '😆', '🐟', '💦', '❗', '😴'];
  function wiggle() {
    setTimeout(wiggle, 2200 + Math.random() * 2600);
    if (document.hidden) return;
    var sc = document.getElementById('pp-scene'); if (!sc || !sc.offsetParent) return;
    var ps = sc.querySelectorAll('.pp-who > svg, .pp-guide > svg'); if (!ps.length) return;
    var s = ps[Math.floor(Math.random() * ps.length)], mv = MOVES[Math.floor(Math.random() * MOVES.length)];
    MOVES.forEach(function (x) { s.classList.remove(x); }); void s.getBoundingClientRect(); s.classList.add(mv);
    setTimeout(function () { s.classList.remove(mv); }, 2000);
    if (Math.random() < 0.35) {
      var e = document.createElement('span'); e.className = 'pp-emo'; e.textContent = EMO[Math.floor(Math.random() * EMO.length)];
      var r = s.getBoundingClientRect(), R = sc.getBoundingClientRect();
      if (getComputedStyle(sc).position === 'static') sc.style.position = 'relative';
      e.style.left = (r.left - R.left + r.width * 0.62) + 'px'; e.style.top = (r.top - R.top - 6) + 'px';
      sc.appendChild(e); setTimeout(function () { e.remove(); }, 1700);
    }
  }


  /* ---------- tap a penguin: speech bubble over its head ---------- */
  var PEN = '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="112" rx="30" ry="5" fill="#000" opacity=".08"/><path d="M60 14c-26 0-40 22-40 50 0 26 16 44 40 44s40-18 40-44c0-28-14-50-40-50z" fill="#2E3A4A"/><ellipse cx="60" cy="76" rx="25" ry="28" fill="#FFF8EE"/><circle cx="48.5" cy="50" r="13" fill="#FFF8EE"/><circle cx="71.5" cy="50" r="13" fill="#FFF8EE"/><circle cx="48.5" cy="51" r="5.2" fill="#1E1E1E"/><circle cx="71.5" cy="51" r="5.2" fill="#1E1E1E"/><circle cx="50.3" cy="49" r="1.8" fill="#fff"/><circle cx="73.3" cy="49" r="1.8" fill="#fff"/><path d="M54 60q6 7 12 0q-6 4-12 0z" fill="#F4A62A"/><ellipse cx="40" cy="62" rx="5" ry="3" fill="#F7A9A0" opacity=".6"/><ellipse cx="80" cy="62" rx="5" ry="3" fill="#F7A9A0" opacity=".6"/><ellipse cx="48" cy="106" rx="9" ry="4" fill="#F4A62A"/><ellipse cx="72" cy="106" rx="9" ry="4" fill="#F4A62A"/></svg>';
  function penSvg() { var g = document.querySelector('#pp-scene .pp-guide > svg'); return g ? g.outerHTML.replace(/ class="[^"]*"/, '') : PEN; }
  var ME_LINES = ['Is it beach time yet? 🏖️', 'I packed snacks. For emergencies. 🍫', 'Did everyone bring sunscreen? ☀️', 'Take my photo here! 📸', 'Mango shake later? 🥭', 'I\'m ready for an adventure! 🧭', 'Window seat is mine 😎'];
  var THEY_LINES = ['Who\'s hungry? 🍜', (window.ppPlace().cc === 'PH' ? 'Lechon, anyone? 🍖' : 'Street food, anyone? 🍢'), 'Let\'s not miss the boat! ⛴️', 'I\'ll carry the bags! 💪', 'Sunset photos later? 🌅', 'Practising my snorkel face 🤿', 'Did someone say ice cream? 🍦'];
  var lastLine = {};
  function pickLine(list, key) { var i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === lastLine[key]); lastLine[key] = i; return list[i]; }
  function bubble(el, text, ms) {
    [].slice.call(document.querySelectorAll('.pp-tb')).forEach(function (x) { x.remove(); });
    var r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'pp-tb'; b.textContent = text;
    b.style.left = Math.max(120, Math.min(window.innerWidth - 120, r.left + r.width / 2)) + 'px'; b.style.top = (r.top - 6) + 'px';
    document.body.appendChild(b);
    var kill = function () { b.remove(); window.removeEventListener('scroll', kill, true); };
    window.addEventListener('scroll', kill, true); setTimeout(kill, ms || 4200);
  }
  function hop(el) { if (!el) return; MOVES.forEach(function (x) { el.classList.remove(x); }); void el.getBoundingClientRect(); el.classList.add('pp-a-hop'); setTimeout(function () { el.classList.remove('pp-a-hop'); }, 900); }
  function say(text) { try { window.speechSynthesis.speak(new SpeechSynthesisUtterance(text)); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('#pp-scene .pp-who, #pp-scene .pp-guide');
    if (!p) return;
    e.stopPropagation(); e.preventDefault();
    var svg = p.querySelector('svg') || p, guideTap = p.classList.contains('pp-guide');
    var text = guideTap ? (window.ppCheer ? window.ppCheer() : 'Hi! I\'m penpen 🐧') : pickLine(p.classList.contains('pp-me') ? ME_LINES : THEY_LINES, p.textContent);
    if (p.classList.contains('pp-me') && window.ppMove) window.ppMove(svg); else hop(svg);
    bubble(svg, text);
    if (guideTap && localStorage.getItem('pp_voice') === 'on') say(text);
  }, true);

  /* ---------- a little penpen on each page ---------- */
  var BUD = {
  };
  function buddies() {
    Object.keys(BUD).forEach(function (id) {
      var pane = document.getElementById(id); if (!pane) return;
      var host = pane.querySelector('.scroll') || pane;
      if (host.querySelector(':scope > .pp-budrow')) return;
      var row = document.createElement('div'); row.className = 'pp-budrow';
      row.innerHTML = '<button type="button" class="pp-buddy" aria-label="penpen"><div class="bd">' + penSvg() + '</div><span class="prop">' + BUD[id][0] + '</span></button>';
      host.insertBefore(row, host.firstChild);
      var btn = row.querySelector('.pp-buddy');
      btn.style.animationDelay = (-Math.random() * 16) + 's';
      btn.onclick = function (e) { e.stopPropagation(); var t = pickLine(BUD[id][1], id); hop(btn.querySelector('.bd')); bubble(btn, t); };
    });
  }

  /* ---------- penpen on the map: walks the route (real time during the trip) ---------- */
  (function hookLeaflet() {
    function addHook(Lf) { if (!Lf || Lf.__pp || !Lf.Map) return; Lf.__pp = 1; Lf.Map.addInitHook(function () { var m = this; window.ppMap = m; setTimeout(function () { mapPen(m); }, 700); }); }
    if (window.L) return addHook(window.L);
    var real;
    try { Object.defineProperty(window, 'L', { configurable: true, get: function () { return real; }, set: function (v) { real = v; try { addHook(v); } catch (e) {} } }); } catch (e) {}
  })();
  var mapTok = 0;
  function at(day, time, k) {
    var m = String(time || '').match(/(\d{1,2}):(\d{2})\s*([AP]M)/i), d = new Date(day + 'T00:00:00');
    if (m) d.setHours((+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0), +m[2]); else d.setHours(9 + 2 * k);
    return d.getTime();
  }
  function mapPen(map) {
    var Lf = window.L, P = null; try { P = JSON.parse(localStorage.getItem('pp_c_penpenPlan:[]') || 'null'); } catch (e) {}
    if (!Lf || !map || !P || !P.days) return;
    var st = [];
    P.days.forEach(function (d) { (d.stops || []).forEach(function (s, k) { if (s.lat && s.lng) st.push({ ll: [s.lat, s.lng], t: at(d.day, s.time, k), what: s.what }); }); });
    if (!st.length) return;
    var my = ++mapTok;
    var icon = Lf.divIcon({ className: 'pp-mapen', html: '<div class="mp">' + penSvg() + '</div>', iconSize: [40, 40], iconAnchor: [20, 36] });
    var mk = Lf.marker(st[0].ll, { icon: icon, zIndexOffset: 1000, keyboard: false }).addTo(map);
    var next = st[0].what, live = false;
    mk.on('click', function () { var el = mk.getElement(); if (el) bubble(el, Date.now() < st[0].t ? 'Waiting here for you! We start with: ' + st[0].what + ' 🗺️' : 'On my way to: ' + next + ' 🐧'); });
    setTimeout(dress, 50);
    var lerp = function (a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    var now = Date.now(), last = st[st.length - 1];
    if (now >= st[0].t) {
      // during the trip: where penpen should be right now, between the last stop and the next one
      var place = function () {
        if (my !== mapTok || live) return;
        var t = Date.now(), i = 0;
        while (i < st.length - 1 && st[i + 1].t <= t) i++;
        if (t >= last.t || i >= st.length - 1) { mk.setLatLng(last.ll); next = last.what; return; }
        var a = st[i], b = st[i + 1], f = Math.max(0, Math.min(1, (t - a.t) / Math.max(1, b.t - a.t)));
        next = b.what; mk.setLatLng(lerp(a.ll, b.ll, f));
        setTimeout(place, 30000);
      };
      // if the phone shares its location, penpen follows you for real
      if (navigator.geolocation) navigator.geolocation.watchPosition(function (p) {
        if (my !== mapTok) return; live = true; mk.setLatLng([p.coords.latitude, p.coords.longitude]);
      }, function () {}, { enableHighAccuracy: true, maximumAge: 30000 });
      return place();
    }
    // before the trip: penpen waits at the first stop; he only moves when you do
    mk.setLatLng(st[0].ll);
    (function wait() { if (my !== mapTok) return; if (Date.now() >= st[0].t) { map.removeLayer(mk); return mapPen(map); } setTimeout(wait, 60000); })();
  }

  function start() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    theme();
    new MutationObserver(theme).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setInterval(theme, 1500);
    var busy = false;
    new MutationObserver(function () {
      if (busy) return; busy = true;
      requestAnimationFrame(function () { try { tidy(); } catch (e) {} busy = false; });
    }).observe(document.body, { childList: true, subtree: true });
    tidy();
    setTimeout(wiggle, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
