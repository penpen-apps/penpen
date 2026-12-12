/* penpen Talk space: a real-time voice conversation (Gemini Live), like ChatGPT's voice mode.
   - Tap the mic: a calm full screen opens, you just talk, penpen answers right away in your chosen voice
   - You can interrupt penpen any time; it stops and listens
   - "Log lunch 450, I paid" etc. go to penpen's money brain, so numbers stay exact
   - When you close it, the conversation appears as text in the chat */
(function () {
  var MODELS = ['models/gemini-3.8-live', 'models/gemini-2.5-flash-native-audio-latest', 'models/gemini-3.1-flash-live-preview'];
  var WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=';
  var S = null; // current session

  function persona() {
    try { var p = JSON.parse(localStorage.getItem('pp_voice_pick') || 'null'); } catch (e) { p = null; }
    return p || 'bubbly';
  }

  /* ---------- screen ---------- */
  var css = '#pp-talk{position:fixed;inset:0;z-index:99995;background:linear-gradient(180deg,#DCEDE7,#F6EEDF);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(28px + env(safe-area-inset-top)) 20px calc(34px + env(safe-area-inset-bottom));font:17px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#2B2A28}' +
    'body.pp-dark #pp-talk{background:linear-gradient(180deg,#1E2422,#2A3330);color:#F1ECE2}' +
    '#pp-talk .st{font:800 19px/1.3 Nunito,-apple-system,sans-serif;color:#13324A;background:rgba(255,255,255,.8);border-radius:99px;padding:10px 20px;min-height:24px;text-align:center;max-width:92%}' +
    'body.pp-dark #pp-talk .st{background:rgba(0,0,0,.28);color:#F1ECE2}#pp-talk.holding .st{background:#C8553D;color:#fff}' +
    '#pp-talk .orb{position:relative;width:220px;height:220px;display:grid;place-items:center}' +
    '#pp-talk .ring{position:absolute;inset:0;border-radius:50%;background:#237566;opacity:.12;transform:scale(var(--lvl,1));transition:transform .08s}' +
    '#pp-talk .ring.b{inset:22px;opacity:.18}' +
    '#pp-talk .pen{position:relative;width:150px;height:150px}' +
    '#pp-talk.speaking .pen{animation:ppbob .5s ease-in-out infinite}' +
    '@keyframes ppbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@media (prefers-reduced-motion:reduce){#pp-talk.speaking .pen{animation:none}}' +
    '#pp-talk .cap{max-width:420px;text-align:center;font-size:19px;min-height:54px;opacity:.85}' +
    '#pp-talk .cap .alt{display:block;margin-top:6px;font-size:16px;opacity:.8}' +
    '#pp-talk .bar{display:flex;gap:28px}' +
    '#pp-talk .bar button{width:68px;height:68px;border-radius:50%;border:0;display:grid;place-items:center;font-size:26px;box-shadow:0 4px 14px rgba(0,0,0,.12)}' +
    '#pp-talk .mute{background:#fff;color:#2B2A28}#pp-talk .mute.on{background:#2B2A28;color:#fff}' +
    '#pp-talk .end{background:#C8553D;color:#fff}' +
    '#pp-talk .ptt{display:flex;gap:12px;width:100%;max-width:440px}#pp-talk .ptt button{flex:1;min-height:96px;border-radius:24px;border:0;font:800 17px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#13324A;box-shadow:0 4px 14px rgba(0,0,0,.1);touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
    '#pp-talk .st:empty{display:none}' +
    /* Translate, like Google Translate's Live translate: hands-free, a running record of both sides, tap one to show it big */
    '#pp-talk.tr{justify-content:flex-start;gap:10px}#pp-talk.tr .orb{width:110px;height:110px;flex:none}#pp-talk.tr .pen{width:84px;height:84px}#pp-talk.tr .cap{min-height:0;font-size:16px}' +
    '#pp-talk .tlog{flex:1;min-height:80px;width:100%;max-width:460px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:2px 2px 6px}' +
    '#pp-talk .tb{max-width:86%;border:0;text-align:left;border-radius:18px;padding:10px 14px;background:#fff;color:#13324A;box-shadow:0 2px 8px rgba(0,0,0,.08);font:inherit}' +
    '#pp-talk .tb.me{align-self:flex-end;background:#237566;color:#fff}#pp-talk .tb small{display:block;font-size:14px;opacity:.78;font-weight:700;margin-bottom:3px}' +
    '#pp-talk .tb b{display:block;font-size:19px;line-height:1.3}#pp-talk .tb i{display:block;font-style:normal;font-size:15px;opacity:.85;margin-top:3px}#pp-talk .tb u{display:block;text-decoration:none;font-size:12px;opacity:.7;margin-top:4px;font-weight:800}' +
    '#pp-talk .hf{width:100%;max-width:440px;display:flex;flex-direction:column;gap:8px;align-items:center}' +
    '#pp-talk .hf .go{width:100%;min-height:76px;border-radius:24px;border:0;font:800 19px Nunito,-apple-system,sans-serif;background:#fff;color:#13324A;box-shadow:0 4px 14px rgba(0,0,0,.12)}#pp-talk .hf .go.on{background:#237566;color:#fff}' +
    '#pp-talk .hf .go small{display:block;font-size:13px;font-weight:700;opacity:.8;margin-top:3px}#pp-talk .sw{display:block;margin:0 auto;text-align:center;border:0;background:none;color:#237566;font:800 15px Nunito,-apple-system,sans-serif;text-decoration:underline;min-height:40px}body.pp-dark #pp-talk .sw{color:#8FD3C3}' +
    '#pp-big{position:fixed;inset:0;z-index:99996;background:#FFFDF8;color:#13324A;display:flex;flex-direction:column;padding:calc(20px + env(safe-area-inset-top)) 22px calc(20px + env(safe-area-inset-bottom))}' +
    '#pp-big .tx{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px;transition:transform .3s}#pp-big.flip .tx{transform:rotate(180deg)}#pp-big .tx b{font:800 clamp(30px,9vw,52px)/1.2 Nunito,-apple-system,sans-serif}#pp-big .tx i{font-style:normal;font-size:22px;opacity:.75}' +
    '#pp-big .r{display:flex;gap:10px}#pp-big .r button{flex:1;min-height:56px;border-radius:18px;border:1.5px solid #237566;background:#fff;color:#237566;font:800 17px Nunito,-apple-system,sans-serif}#pp-big .r button.p{background:#237566;color:#fff}' +
    '@media (prefers-reduced-motion:reduce){#pp-big .tx{transition:none}}' +
    '#pp-talk .ask{width:100%;max-width:440px;background:#fff;color:#13324A;border-radius:20px;padding:14px 16px;box-shadow:0 4px 14px rgba(0,0,0,.12);margin-bottom:12px}#pp-talk .ask b{display:block;font-size:12px;letter-spacing:.06em;opacity:.75}#pp-talk .ask p{margin:4px 0 10px;font-size:17px;font-weight:700;white-space:pre-line}' +
    '#pp-talk .ask .r{display:flex;gap:10px}#pp-talk .ask button{flex:1;min-height:52px;border-radius:16px;border:1.5px solid #237566;background:#fff;color:#237566;font:800 16px -apple-system,BlinkMacSystemFont,sans-serif}#pp-talk .ask button.y{background:#237566;color:#fff}#pp-talk .ask button.y.d{background:#C8553D;border-color:#C8553D}' +
    '#pp-talk .did{font-weight:800;text-align:center;max-width:420px;min-height:0}#pp-talk .did:empty{display:none}' +
    '#pp-talk .langs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin-bottom:12px;max-width:440px}#pp-talk .langs span{font-weight:800;opacity:.7;font-size:15px}' +
    '#pp-talk .langs button{border:1.5px solid #237566;background:rgba(255,255,255,.7);color:#13324A;border-radius:99px;padding:7px 13px;font:800 14px Nunito,-apple-system,sans-serif}#pp-talk .langs button.on{background:#237566;color:#fff}#pp-talk .langs button.me{background:#13324A;color:#fff;border-color:#13324A}#pp-talk .langs button.swap{width:38px;height:38px;padding:0;font-size:18px;transition:transform .3s}#pp-talk .langs button.swap.spin{transform:rotate(180deg)}#pp-talk .ptt.swapped{flex-direction:row-reverse}' +
    '#pp-talk .ptt button.solo{min-height:120px;font-size:21px}#pp-talk .ptt button.on{background:#C8553D;color:#fff;transform:scale(.97)}#pp-talk .ptt small{display:block;font-weight:700;font-size:13px;opacity:.75;margin-top:4px}' +
    /* Kate, Dec 5: Talk works like Claude's voice mode. It listens the moment it opens, answers when you pause,
       and stops when you talk over it. The big penpen acts it out: a hop and a hello, leaning in while you talk,
       looking up while he thinks, bobbing while he talks, and at the till while he saves an expense. */
    '#pp-talk .pen{transform-origin:50% 92%;transition:transform .25s}' +
    '#pp-talk.st-hello .pen{animation:ppHop .9s cubic-bezier(.3,1.5,.5,1) 2}' +
    '@keyframes ppHop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(2px) scale(1.06,.92)}50%{transform:translateY(-22px) scale(.95,1.06) rotate(-5deg)}75%{transform:translateY(0) scale(1.04,.96) rotate(3deg)}}' +
    '#pp-talk .wave{position:absolute;left:64%;top:18%;font-size:40px;opacity:0;transform-origin:70% 90%;pointer-events:none}#pp-talk.st-hello .wave{animation:ppWave 1.8s ease-in-out}' +
    '@keyframes ppWave{0%{opacity:0;transform:scale(.4)}15%{opacity:1;transform:scale(1) rotate(0)}30%{transform:rotate(22deg)}45%{transform:rotate(-12deg)}60%{transform:rotate(22deg)}75%{opacity:1;transform:rotate(-8deg)}100%{opacity:0;transform:rotate(0)}}' +
    '#pp-talk.st-listen .pen{animation:ppLean 2.4s ease-in-out infinite}' +
    '@keyframes ppLean{0%,100%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(4deg) translateY(-3px)}}' +
    '#pp-talk.st-heard .pen{transform:rotate(-7deg) scale(1.04)}' +
    '#pp-talk.st-think .pen{animation:ppThink 1.2s ease-in-out infinite}' +
    '@keyframes ppThink{0%,100%{transform:rotate(-6deg) translateY(-4px)}50%{transform:rotate(6deg) translateY(-4px)}}' +
    '#pp-talk .dots{position:absolute;top:-6px;left:50%;transform:translateX(-50%);display:none;gap:6px;background:#fff;border-radius:99px;padding:8px 12px;box-shadow:0 4px 12px rgba(0,0,0,.1)}#pp-talk.st-think .dots{display:flex}' +
    '#pp-talk .dots i{width:8px;height:8px;border-radius:50%;background:#237566;animation:ppDot 1s infinite}#pp-talk .dots i:nth-child(2){animation-delay:.15s}#pp-talk .dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes ppDot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}' +
    '#pp-talk .tillin{position:absolute;inset:-8px;display:none;place-items:center}#pp-talk .tillin .ppc{background:none;box-shadow:none;padding:0}#pp-talk .tillin .ppc svg{width:230px}#pp-talk .tillin .ppc p{display:none}' +
    '#pp-talk.st-till .tillin{display:grid}#pp-talk.st-till .pen,#pp-talk.st-till .ring{visibility:hidden}' +
    '#pp-talk .tools{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}#pp-talk .tools button{min-height:48px;border-radius:99px;border:0;padding:0 18px;font:800 15px Nunito,-apple-system,sans-serif;background:rgba(255,255,255,.85);color:#13324A;box-shadow:0 2px 8px rgba(0,0,0,.08)}#pp-talk .tools button.on{background:#13324A;color:#fff}' +
    '#pp-talk .tools .tap{background:none;box-shadow:none;color:#237566;text-decoration:underline;min-height:40px}' +
    '@media (prefers-reduced-motion:reduce){#pp-talk .pen,#pp-talk .wave,#pp-talk .dots i{animation:none!important}}' +
    '@media (max-height:720px){#pp-talk{padding-top:calc(16px + env(safe-area-inset-top));padding-bottom:calc(18px + env(safe-area-inset-bottom))}#pp-talk .orb{width:170px;height:170px}#pp-talk .pen{width:118px;height:118px}#pp-talk .cap{font-size:17px}}';
  var PEN = '<svg class="pen" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="112" rx="30" ry="5" fill="#000" opacity=".08"/><path d="M60 14c-26 0-40 22-40 50 0 26 16 44 40 44s40-18 40-44c0-28-14-50-40-50z" fill="#2E3A4A"/><ellipse cx="60" cy="76" rx="25" ry="28" fill="#FFF8EE"/><circle cx="48.5" cy="50" r="13" fill="#FFF8EE"/><circle cx="71.5" cy="50" r="13" fill="#FFF8EE"/><circle cx="48.5" cy="51" r="5.2" fill="#1E1E1E"/><circle cx="71.5" cy="51" r="5.2" fill="#1E1E1E"/><circle cx="50.3" cy="49" r="1.8" fill="#fff"/><circle cx="73.3" cy="49" r="1.8" fill="#fff"/><path d="M54 60q6 7 12 0q-6 4-12 0z" fill="#F4A62A"/><ellipse cx="40" cy="62" rx="5" ry="3" fill="#F7A9A0" opacity=".6"/><ellipse cx="80" cy="62" rx="5" ry="3" fill="#F7A9A0" opacity=".6"/><ellipse cx="48" cy="106" rx="9" ry="4" fill="#F4A62A"/><ellipse cx="72" cy="106" rx="9" ry="4" fill="#F4A62A"/></svg>';

  function myPenguin() {
    // the guide's front-facing penguin (not a copy of the middle button, which may be mid-animation)
    var g = window.ppGuideNow ? window.ppGuideNow() : 'bubbly', inner = (window.ppLook && window.ppLook.svg(g)) || (window.ppFrontPen && window.ppFrontPen());
    if (inner) return '<svg class="pen" viewBox="-1 -6 122 122" aria-hidden="true">' + inner + '</svg>';
    var nav = document.querySelector('#navpen svg');
    if (!nav) return PEN;
    var c = nav.cloneNode(true); c.setAttribute('class', 'pen'); c.removeAttribute('width'); c.removeAttribute('height');
    return c.outerHTML;
  }

  var LANGS = ['Bisaya (Cebuano)', 'Tagalog', 'Thai', 'Vietnamese', 'Mandarin', 'Cantonese', 'Japanese', 'Korean', 'Bahasa Indonesia', 'Malay', 'Hindi', 'Arabic', 'Spanish', 'French', 'Italian', 'German', 'Portuguese', 'Turkish'];
  // languages of where the trip goes (falls back to the phone's time zone)
  function myLang() { return localStorage.getItem('pp_tr_me') || 'English'; }
  function short(l) { return String(l).replace(/ \(.*\)/, ''); }
  function suggested() { return window.ppPlace().langs.slice(); }   // place.js works out the trip's country
  function open(opts) {
    opts = opts || {};
    if (S) return;
    if (!document.getElementById('pp-talk-css')) { var st = document.createElement('style'); st.id = 'pp-talk-css'; st.textContent = css; document.head.appendChild(st); }
    var w = document.createElement('div'); w.id = 'pp-talk'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Talking with penpen');
    w.innerHTML = '<div class="st" id="pp-t-st">Connecting…</div>' +
      '<div class="orb"><div class="ring"></div><div class="ring b"></div>' + myPenguin() + '<span class="wave" aria-hidden="true">👋</span><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><div class="tillin"></div></div>' +
      '<div class="cap" id="pp-t-cap"></div><div class="did" role="status"></div>' +
      '<div class="bar"><button class="end" id="pp-t-end" aria-label="End">✕</button></div>';
    document.body.appendChild(w);
    S = { el: w, turns: [], inT: '', outT: '', muted: false, model: Math.min(+localStorage.getItem('pp_live_m') || 0, MODELS.length - 1), nextAt: 0, sources: [], mode: opts.mode || 'talk', lang: opts.lang || '', log: [] };
    if (S.mode === 'talk') S.auto = localStorage.getItem('pp_talk_tap') !== '1';   // hands-free unless they chose tap to talk
    // tap the big penpen while he talks: he stops and listens
    w.querySelector('.orb').addEventListener('click', function () { if (S && S.sources.length) cutIn(); });
    if (S.mode === 'translate') {
      S.auto = false;   // Me / Them tap buttons (Kate: hands-free was confusing); the hands-free code stays for later
      w.classList.add('tr');
      var tl = document.createElement('div'); tl.className = 'tlog'; tl.setAttribute('aria-live', 'polite'); tl.setAttribute('aria-label', 'Conversation');
      w.insertBefore(tl, w.querySelector('.did'));
      tl.onclick = function (e) { var b = e.target.closest('button[data-i]'); if (b) big(S.log[+b.dataset.i]); };
    }
    document.getElementById('pp-t-end').onclick = close;
    try { S.ctx = new (window.AudioContext || window.webkitAudioContext)(); S.ctx.resume(); } catch (e) {}
    if (S.mode === 'translate' && !S.lang) S.lang = (Date.now() - (+localStorage.getItem('pp_tr_lang_t') || 0) < 6 * 36e5 && localStorage.getItem('pp_tr_lang')) || suggested()[0] || '';
    if (S.mode === 'translate' && !S.lang) return pickLang();   // no local language we know of (e.g. an English-speaking country): let them choose
    begin();
  }
  function pickLang(forMe) {
    status(forMe ? 'Which language do you speak?' : '');
    var last = localStorage.getItem('pp_tr_lang') || '', here = forMe ? [] : suggested();
    var order = forMe ? ['English'] : here.concat(last && here.indexOf(last) < 0 ? [last] : []);
    LANGS.forEach(function (l) { if (order.indexOf(l) < 0) order.push(l); });
    if (forMe) here = [];
    var cap = document.getElementById('pp-t-cap');
    var chip = function (l, top) { return '<button type="button" data-l="' + l + '" style="font:inherit;font-size:16px;border-radius:14px;padding:10px 14px;border:1.5px solid #237566;background:' + (top ? '#237566;color:#fff' : 'rgba(255,255,255,.7);color:#13324A') + '">' + (here.indexOf(l) >= 0 ? '📍 ' : '') + l + '</button>'; };
    cap.innerHTML = '<div style="max-height:46vh;overflow:auto;display:flex;flex-wrap:wrap;gap:8px;justify-content:center">' +
      order.map(function (l, i) { return chip(l, forMe ? l === myLang() : i < Math.max(1, here.length)); }).join('') +
      '<button type="button" data-other="1" style="font:inherit;font-size:16px;border-radius:14px;padding:10px 14px;border:1.5px dashed #237566;background:none;color:#237566">Other…</button></div>';
    cap.onclick = function (e) {
      if (!S) return;
      if (e.target.closest('button[data-other]')) {
        cap.innerHTML = '<div style="display:flex;gap:8px;justify-content:center"><input id="pp-t-ol" placeholder="Type a language" style="font:inherit;font-size:17px;padding:10px 12px;border-radius:14px;border:1.5px solid #237566;min-width:0;flex:1;max-width:240px"><button type="button" data-go="1" style="font:inherit;border:0;border-radius:14px;padding:10px 16px;background:#237566;color:#fff">Start</button></div>';
        var inp = document.getElementById('pp-t-ol'); inp.focus(); return;
      }
      var go = e.target.closest('button[data-go]'), b = e.target.closest('button[data-l]');
      var l = go ? (document.getElementById('pp-t-ol').value || '').trim() : b && b.dataset.l;
      if (!l) return;
      cap.onclick = null; cap.textContent = '';
      if (forMe) { localStorage.setItem('pp_tr_me', l); if (l === S.lang) S.lang = l === 'English' ? (suggested()[0] || localStorage.getItem('pp_tr_lang') || 'Spanish') : 'English'; switchLang(S.lang, true); }
      else if (l === myLang()) { pickLang(); status('Pick the language of the person you\'re talking to.'); }   // switching to your own language would do nothing
      else switchLang(l);
    };
  }
  // speed: ask the server for the voice key while the mic starts (not one after the other), and use a key fetched
  // ahead of time when the penpen screen opened, so Talk connects without waiting on the server at all
  function liveArgs() { var me = myLang(); return [persona(), S.mode, S.mode === 'translate' && S.lang === 'English' ? me : S.lang]; }
  // Measured Nov 30: the server takes 3 to 5 seconds to hand over a voice key, then Google takes about 2 more to say hello.
  // So a key is fetched ahead (when penpen opens, when you come back to it, on the penpen screen) and kept 9 minutes
  // (the server makes it last 10). It's thrown away after any change on the trip, so penpen never talks from old numbers.
  var KEEP = 9 * 60000;
  var warm = null;
  function fresh(w) { return w && Date.now() - w.at < KEEP && !((window.ppWroteAt || 0) > w.at) && w.who === persona(); }
  window.ppTalkWarm = function () {
    if (S || !window.ppCall || !navigator.onLine || document.hidden || fresh(warm)) return;
    var w = { at: Date.now(), who: persona(), p: window.ppCall('penpenLiveStart', [persona(), 'talk', '']) };
    w.p.catch(function () { if (warm === w) warm = null; }); warm = w;
  };
  function takeWarm() {
    var w = warm; warm = null;
    return S.mode === 'talk' && !S.lang && fresh(w) ? w.p : null;
  }
  setTimeout(window.ppTalkWarm, 2500);
  setInterval(function () { var c = document.getElementById('p-chat'); if (c && c.offsetParent) window.ppTalkWarm(); }, 15000);   // on the penpen screen: a new key soon after a change   // after the opening screen, so it doesn't slow the start
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(window.ppTalkWarm, 800); });
  function begin() {
    if (S.mode === 'translate') status('Connecting…');
    S.t0 = Date.now();
    var ask = function () { return window.ppCall('penpenLiveStart', liveArgs()); }, w = takeWarm();
    S.warmKey = S.warmUsed = !!w;
    var pre = w ? w.catch(ask) : ask();   // the early key didn't come: ask again
    pre.catch(function () {});
    connect(pre);   // the mic and the connection start together, not one after the other
    startMic().catch(function (e) {
      if (!S) return;
      S.closing = true; var ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (x) {}
      status(e && e.name === 'NotAllowedError' ? 'Allow the microphone for penpen, then try again.' : "Couldn't start — try again.");
    });
  }
  function status(t) { var s = document.getElementById('pp-t-st'); if (s) s.textContent = t; }
  // hands-free has no Me/Them taps: the side whose words look like your language is you
  var EN_WORDS = /\b(the|a|an|is|are|was|were|i|i'm|you|we|it|it's|this|that|how|what|where|when|why|much|many|please|thank|thanks|can|could|do|does|to|of|and|for|my|your|have|has|want|need|just|only|very|yes|no|okay|ok|here|there|go|going|three|hundred|thousand|pesos|be|will|would|with|on|in|at|from|not|don't)\b/gi;
  // everyday words of the languages people meet on a Philippines trip (Bisaya, Tagalog, Spanish-ish numbers)
  var LOCAL_WORDS = /\b(ang|sa|ng|mga|lang|ba|kay|ko|mo|ka|na|siya|ni|man|unsa|pila|asa|diin|salamat|po|opo|ito|iyan|kayo|ako|ikaw|ta|kita|wala|naa|dili|oo|hindi|magkano|saan|kanino|tres|dos|uno|kwatro|singko|siyentos|gatos|libo|pesos|manong|ate|kuya|daghang|maayo|amping|sige)\b/gi;
  function score(t) { var n = Math.max(1, t.split(/\s+/).length); return ((t.match(EN_WORDS) || []).length - (t.match(LOCAL_WORDS) || []).length) / n; }
  function guessMine(src, out) {
    src = src || ''; out = out || '';
    if (NON_LATIN.test(S.lang)) return !/[^\u0000-\u024F\u1E00-\u1EFF\s\d.,!?¡¿'"()\-–—…:;₱$%]/.test(src);
    var srcMoreEnglish = score(src) >= score(out);   // the more-English side of the pair
    return myLang() === 'English' ? srcMoreEnglish : !srcMoreEnglish;
  }
  function drawLog() {
    var tl = S && S.el.querySelector('.tlog'); if (!tl) return;
    var e = function (t) { return String(t || '').replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
    tl.innerHTML = S.log.slice(-30).map(function (x, k) {
      var i = S.log.length - Math.min(30, S.log.length) + k;
      return '<button type="button" class="tb' + (x.me ? ' me' : '') + '" data-i="' + i + '" aria-label="' + e(x.out) + '. Tap to show it big.">' +
        (x.src ? '<small>' + (x.me ? '🙋 ' : '🧑 ') + e(x.src) + '</small>' : '') + '<b>' + e(x.out) + '</b>' + (x.alt ? '<i>' + e(x.alt) + '</i>' : '') + '<u>Tap to show big</u></button>';
    }).join('');
    tl.scrollTop = tl.scrollHeight;
  }
  // show one translation full screen in big letters; ⟲ turns it upside down for the person across the table
  function big(x) {
    if (!x || !x.out) return;
    var o = document.createElement('div'); o.id = 'pp-big'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Translation, big');
    var tx = document.createElement('div'); tx.className = 'tx';
    var b = document.createElement('b'); b.textContent = x.out; tx.appendChild(b);
    if (x.alt) { var a = document.createElement('i'); a.textContent = x.alt; tx.appendChild(a); }
    o.appendChild(tx);
    var r = document.createElement('div'); r.className = 'r'; r.innerHTML = '<button type="button" data-f="1">⟲ Flip for them</button><button type="button" class="p" data-c="1">Done</button>';
    o.appendChild(r); document.body.appendChild(o);
    r.onclick = function (e) { var t = e.target.closest('button'); if (!t) return; if (t.dataset.f) o.classList.toggle('flip'); else o.remove(); };
    r.querySelector('[data-c]').focus();
  }
  function caption(t) { var c = document.getElementById('pp-t-cap'); if (c) c.textContent = t; }
  // languages not written in English letters: their captions get a second line in the other writing
  var NON_LATIN = /japanese|korean|mandarin|cantonese|chinese|thai|khmer|lao|burmese|hindi|nepali|arabic|greek|russian|hebrew/i;
  function twin(turn, lang, entry) {
    if (!turn || !window.ppCall) return;
    window.ppCall('penpenScript', [turn.t, lang]).then(function (r) {
      if (!r) return;
      var latin = !/[^\u0000-\u024F\u1E00-\u1EFF\s\d.,!?¡¿'"()\-–—…:;]/.test(turn.t);   // the caption is already in English letters?
      var alt = latin ? r.script : r.roman;
      if (!alt || alt === turn.t) return;
      turn.alt = alt; if (entry) { entry.alt = alt; drawLog(); }
      var c = document.getElementById('pp-t-cap');   // still showing this sentence: add the twin under it
      if (c && c.textContent.trim() === turn.t) { var d = document.createElement('span'); d.className = 'alt'; d.textContent = alt; c.appendChild(d); }
    }, function () {});   // no twin is fine: the translation itself already worked
  }


  /* ---------- tap to talk: tap once to start, tap again when done (Talk has one button, Translate has Me / Them) ---------- */
  function idle() {
    if (S && S.mode === 'talk' && S.auto) { look('listen'); return S.muted ? '🔇 Mic off · tap Unmute' : '🎧 I\u2019m listening… just talk'; }
    return S && S.mode === 'translate' ? (S.auto ? (S.paused ? '⏸ Paused' : '🎧 Listening… just talk') : '') : '🎙️ Tap the button and talk';
  }
  // which act the big penpen is doing: hello, listen, heard, think, till (talking is the old .speaking bob)
  function look(k) {
    if (!S) return;
    ['st-hello', 'st-listen', 'st-heard', 'st-think', 'st-till'].forEach(function (c) { if (c !== 'st-' + k) S.el.classList.remove(c); });
    if (k) S.el.classList.add('st-' + k);
  }
  function cutIn() {   // you talked over penpen (or tapped him): he stops at once and listens
    if (!S) return;
    stopAudio(); S.el.classList.remove('speaking'); S.quiet = 0; S.outT = ''; status(idle());
  }
  // change language without leaving: reconnect with the new language
  function switchLang(l, force) {
    if (!S || !l) return;
    if (l === myLang() && !force) return;
    S.lang = l; localStorage.setItem('pp_tr_lang', l); localStorage.setItem('pp_tr_lang_t', String(Date.now()));
    var old = S.ws; S.ws = null; S.ready = false; S.model = 0; try { old && old.close(); } catch (e) {}
    var box = S.el.querySelector('.ptt'); if (box) box.remove();
    [].slice.call(S.el.querySelectorAll('.hf,.sw')).forEach(function (x) { x.remove(); });
    var lg = S.el.querySelector('.langs'); if (lg) lg.remove();
    if (!S.stream) begin(); else connect();
  }
  function langRow() {
    var here = suggested().filter(function (l) { return l !== myLang(); }), cur = S.lang, list = here.slice();
    if (list.indexOf(cur) < 0) list.unshift(cur);
    var row = document.createElement('div'); row.className = 'langs';
    row.innerHTML = '<button type="button" class="me" data-me="1" title="Change your language">🙋 ' + short(myLang()) + ' ▾</button><button type="button" class="swap" data-swap="1" aria-label="Swap sides">⇄</button>' + list.map(function (l) { return '<button type="button" data-l="' + l + '" class="' + (l === cur ? 'on' : '') + '">' + l.replace(/ \(.*\)/, '') + '</button>'; }).join('') + '<button type="button" data-more="1">More…</button>';
    row.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.swap) { S.swap = !S.swap; b.classList.toggle('spin'); var bx = S.el.querySelector('.ptt'); if (bx) bx.classList.toggle('swapped', !!S.swap); return; }
      if (b.dataset.me) { row.remove(); var bm = S.el.querySelector('.ptt'); if (bm) bm.style.display = 'none'; return pickLang(true); }
      if (b.dataset.more) { row.remove(); var box = S.el.querySelector('.ptt'); if (box) box.style.display = 'none'; return pickLang(); }
      if (b.dataset.l !== S.lang) switchLang(b.dataset.l);
    };
    return row;
  }
  function showPtt() {
    if (S.el.querySelector('.ptt') || S.el.querySelector('.tools')) return;
    var bar = S.el.querySelector('.bar');
    if (S.mode === 'talk' && S.auto) {
      var tl = document.createElement('div'); tl.className = 'tools';
      tl.innerHTML = '<button type="button" data-mute="1" aria-pressed="false">🔇 Mute</button><button type="button" data-type="1">⌨️ Type instead</button><button type="button" class="tap" data-tap="1">Noisy here? Tap to talk</button>';
      bar.parentNode.insertBefore(tl, bar);
      tl.onclick = function (e) {
        var b = e.target.closest('button'); if (!b || !S) return;
        if (b.dataset.mute) { S.muted = !S.muted; b.classList.toggle('on', S.muted); b.setAttribute('aria-pressed', String(S.muted)); b.textContent = S.muted ? '🎙️ Unmute' : '🔇 Mute'; if (!S.sources.length) status(idle()); return; }
        if (b.dataset.type) { close(); var s = document.getElementById('say'); if (s) setTimeout(function () { s.focus(); }, 200); return; }
        if (b.dataset.tap) { localStorage.setItem('pp_talk_tap', '1'); S.auto = false; tl.remove(); look(''); var old = S.ws; S.ws = null; S.ready = false; try { old && old.close(); } catch (x) {} connect(); }
      };
      return;
    }
    var box = document.createElement('div'); box.className = 'ptt';
    if (S.mode === 'translate' && S.auto) {
      bar.parentNode.insertBefore(langRow(), bar);
      var hf = document.createElement('div'); hf.className = 'hf';
      hf.innerHTML = '<button type="button" class="go on" aria-pressed="true">🎧 Listening<small>just talk, then pause · tap to pause</small></button><button type="button" class="sw" data-tap="1">Noisy? Use tap buttons instead</button>';
      bar.parentNode.insertBefore(hf, bar);
      hf.onclick = function (e) {
        var b = e.target.closest('button'); if (!b || !S) return;
        if (b.dataset.tap) { localStorage.setItem('pp_tr_auto', '0'); S.auto = false; hf.remove(); return switchLang(S.lang, true); }
        S.paused = !S.paused; b.classList.toggle('on', !S.paused); b.setAttribute('aria-pressed', String(!S.paused));
        b.innerHTML = S.paused ? '⏸ Paused<small>tap to listen again</small>' : '🎧 Listening<small>just talk, then pause · tap to pause</small>';
        status(idle());
      };
      return;
    }
    if (S.mode === 'translate') {
      var them = S.lang.replace(/ \(.*\)/, '');
      bar.parentNode.insertBefore(langRow(), bar);
      box.innerHTML = '<button type="button" data-who="me">🙋 Me<small>tap · ' + short(myLang()) + '</small></button><button type="button" data-who="them">🧑 Them<small>tap · ' + them + '</small></button>';
    } else box.innerHTML = '<button type="button" class="solo" data-who="me">🎙️ Tap to talk<small>tap again when you\'re done</small></button>';
    bar.parentNode.insertBefore(box, bar);
    box.querySelectorAll('button').forEach(function (b) {
      var label = b.innerHTML;
      b.setAttribute('aria-pressed', 'false');
      var start = function () {
        // a tap while penpen talks (the hello too) cuts it off and listens straight away
        stopAudio(); S.el.classList.remove('speaking');
        if (S.outT.trim()) S.turns.push({ who: 'pp', t: S.outT.trim() });
        S.outT = '';
        S.ptt = b.dataset.who; b.classList.add('on'); S.el.classList.add('holding'); b.setAttribute('aria-pressed', 'true');
        b.innerHTML = '🔴 Listening…<small>tap when you\'re done</small>';
        status(S.mode === 'translate' ? (b.dataset.who === 'me' ? '🙋 Listening to you…' : '🧑 Listening to them…') : '🔴 Listening… tap when done');
        try { S.ws.send(JSON.stringify({ realtimeInput: { activityStart: {} } })); } catch (x) {}
        clearTimeout(S.cap); S.cap = setTimeout(function () { if (S && S.ptt === b.dataset.who) stop(); }, 90000);   // forgot to tap? don't keep the mic open
      };
      var stop = function () {
        clearTimeout(S.cap);
        S.ptt = null; S.turnWho = b.dataset.who; b.classList.remove('on'); S.el.classList.remove('holding'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = label;
        status(S.mode === 'translate' ? '🌐 Translating…' : '💭 penpen is thinking…');
        try { S.ws.send(JSON.stringify({ realtimeInput: { activityEnd: {} } })); } catch (x) {}
      };
      b.addEventListener('click', function (e) {
        e.preventDefault(); if (!S || !S.ready) return;
        if (S.ptt === b.dataset.who) stop();
        else if (!S.ptt) start();   // the other side is still talking: their tap finishes it first
      });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  /* ---------- connection ---------- */
  function connect(pre) {
    if (!S) return;
    status('Connecting…');
    var me = myLang();
    (pre || window.ppCall('penpenLiveStart', liveArgs())).then(function (L) {
      if (!S || S.closing) return;
      S.tKey = Date.now() - S.t0;
      if (S.mode === 'translate' && me !== 'English' && S.lang !== 'English' && L && L.system) L.system = L.system.replace(/\bEnglish\b/g, me);
      S.L = L;
      var ws = new WebSocket(WS + encodeURIComponent(L.token)); S.ws = ws;
      ws.onopen = function () {
        ws.send(JSON.stringify({ setup: {
          model: MODELS[S.model],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: L.voice } } } },
          systemInstruction: { parts: [{ text: L.system }] },
          // tap mode: we say when someone starts and stops talking; hands-free Translate: Gemini hears the pauses itself
          realtimeInputConfig: S.auto ? { automaticActivityDetection: { disabled: false, prefixPaddingMs: 200, silenceDurationMs: 700 } } : { automaticActivityDetection: { disabled: true } },
          inputAudioTranscription: {}, outputAudioTranscription: {},
          tools: S.mode === 'translate' ? [] : [{ functionDeclarations: [{ name: 'penpen_action',
            description: 'Record, change or delete something on the trip, or calculate money: log, edit or delete an expense or payment, split, settle up, undo, who owes who, totals.',
            parameters: { type: 'OBJECT', properties: { request: { type: 'STRING', description: 'The request in plain words, e.g. "Lunch 450, Kate paid, split with Brad"' } }, required: ['request'] } }] }]
        } }));
      };
      ws.onmessage = function (e) {
        if (!S || S.ws !== ws) return;   // an old connection (closed, or the mic was refused)
        (typeof e.data === 'string' ? Promise.resolve(e.data) : e.data.text()).then(function (t) { onMsg(JSON.parse(t)); });
      };
      ws.onclose = function (e) {
        if (!S || S.ws !== ws) return;
        if (S.closing) return;
        if (!S.ready && S.warmKey) { S.warmKey = false; return connect(); }   // a key fetched ahead had run out: same voice, new key
        if (!S.ready && S.model < MODELS.length - 1) { S.model++; return connect(); } // try the next voice model
        if (S.closing) return;
        status(S.ready ? 'Call ended — tap ✕' : "penpen can't talk right now. Try typing instead.");
      };
    }).catch(function (e) { status(String(e && e.message || '').indexOf('offline') >= 0 ? "You're offline — Talk needs internet." : "Couldn't connect — try again."); });
  }

  function onMsg(j) {
    if (!S) return;
    if (j.setupComplete) {
      S.ready = true; S.tReady = Date.now() - S.t0;
      try { localStorage.setItem('pp_live_m', String(S.model)); } catch (e) {}
      showPtt(); status(idle());
      if (S.mode === 'translate') return;
      // let penpen open with a short hello (he hops and waves)
      if (S.auto) { look('hello'); setTimeout(function () { if (S && S.el.classList.contains('st-hello')) look(S.sources.length ? '' : 'listen'); }, 1900); }
      S.ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: '(The user just opened voice chat. Greet them in a few words.)' }] }], turnComplete: true } }));
      return;
    }
    if (j.toolCall) return doTools(j.toolCall.functionCalls || []);
    var sc = j.serverContent; if (!sc) return;
    if (sc.interrupted) { stopAudio(); S.el.classList.remove('speaking'); }
    if (sc.inputTranscription && sc.inputTranscription.text) {
      S.inT += sc.inputTranscription.text; caption(S.inT);
      if (S.auto && S.mode === 'talk' && !S.sources.length) { look('heard'); clearTimeout(S.thinkT); S.thinkT = setTimeout(function () { if (S && !S.sources.length && !S.el.classList.contains('st-till')) { look('think'); status('💭 Thinking…'); } }, 900); }
    }
    if (S.ptt) return;   // listening: what's left of a reply that was cut off never plays
    if (sc.modelTurn && S.tReady && !S.tHello) {   // how long Talk took, kept on the phone for checking: key, ready, first sound (ms)
      S.tHello = Date.now() - S.t0;
      try { localStorage.setItem('pp_talk_ms', JSON.stringify({ key: S.tKey, ready: S.tReady, hello: S.tHello, warm: !!S.warmUsed, at: new Date().toISOString() })); } catch (e) {}
    }
    if (sc.modelTurn) { clearTimeout(S.thinkT); if (!S.el.classList.contains('st-till') && !S.el.classList.contains('st-hello')) look(''); sc.modelTurn.parts.forEach(function (p) { if (p.inlineData && p.inlineData.data) play(p.inlineData.data, p.inlineData.mimeType); }); }
    if (sc.outputTranscription && sc.outputTranscription.text) { S.outT += sc.outputTranscription.text; caption(S.outT); }
    if (sc.turnComplete) {
      var tIn = null, tOut = null;
      if (S.inT.trim() && S.inT.indexOf('(The user just opened') < 0) S.turns.push(tIn = { who: 'me', t: S.inT.trim() });
      if (S.outT.trim()) S.turns.push(tOut = { who: 'pp', t: S.outT.trim() });
      // Translate: the local-language half also gets its script / English-letters twin (ありがとう + arigatou)
      if (S.mode === 'translate') {
        var mine = S.turnWho ? S.turnWho === 'me' : guessMine(tIn && tIn.t, tOut && tOut.t);   // hands-free: work out who spoke from the words
        var entry = { me: mine, src: tIn ? tIn.t : '', out: tOut ? tOut.t : '' };
        if (entry.src || entry.out) { S.log.push(entry); drawLog(); }
        if (NON_LATIN.test(S.lang)) twin(mine ? tOut : tIn, S.lang, entry);
        S.turnWho = null;
      }
      S.inT = ''; S.outT = '';
      setTimeout(function () { if (S && !S.sources.length && !S.ptt) { S.el.classList.remove('speaking'); status(idle()); } }, 300);
    }
  }

  /* ---------- penpen does something (log, delete, change…): the same money brain as the typed chat ---------- */
  // a change that needs a yes (delete, edit, new contact…) gets the same Yes / No card as the chat, here on the Talk screen;
  // a spoken "yes" answers it too. Nothing changes until then.
  var YES = /^\s*(yes|yeah|yep|yup|sure|ok(ay)?|go ahead|do it|confirm(ed)?|oo|opo)\b[^\d]{0,30}$/i, NO = /^\s*(no|nope|nah|cancel|don'?t|keep it|hindi)\b[^\d]{0,30}$/i;
  function said(r) { return r && r.replies ? r.replies.map(function (x) { return typeof x === 'string' ? x : (x.text || x.t || ''); }).filter(String).join(' ') : ''; }
  function did(r) {   // show what penpen did right away, keep it for the chat, and tell the other screens their numbers changed
    var t = said(r);
    if (t && S) { var d = S.el.querySelector('.did'); if (d) d.textContent = t; S.turns.push({ who: 'pp', t: t }); }
    if (r && r.changed && window.ppChanged) window.ppChanged();
    return t;
  }
  function tell(text) { if (S && S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: text }] }], turnComplete: true } })); }
  function askCard(c) {
    var old = S.el.querySelector('.ask'); if (old) old.remove();
    var box = document.createElement('div'); box.className = 'ask'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', c.kicker);
    box.innerHTML = '<b></b><p></p><div class="r"><button type="button" class="y"></button><button type="button" class="n"></button></div>';
    box.querySelector('b').textContent = c.kicker;
    box.querySelector('p').textContent = [c.title].concat((c.lines || []).map(function (l) { return (l.label ? l.label + ': ' : '') + (l.from ? l.from + ' → ' : '') + l.to; })).join('\n');
    var y = box.querySelector('.y'), n = box.querySelector('.n');
    y.textContent = c.yes; n.textContent = c.no; if (c.danger) y.classList.add('d');
    y.onclick = function () { answer(true, true); }; n.onclick = function () { answer(false, true); };
    S.el.insertBefore(box, S.el.querySelector('.ptt') || S.el.querySelector('.bar'));
    S.ask = { id: c.id, el: box };
  }
  function answer(ok, tapped) {
    var a = S && S.ask; if (!a) return Promise.resolve('There is no question waiting.');
    S.ask = null; a.el.remove();
    return window.ppCall('penpenConfirm', [a.id, ok]).then(function (r) { return did(r) || (ok ? 'Done.' : 'Okay, I left it as it was.'); },
      function (e) { return 'That did not work: ' + e.message; })
      .then(function (t) { if (tapped) tell('(They tapped ' + (ok ? 'Yes' : 'No') + ' on the screen. Result: ' + t + ') Tell them the result in one short sentence.'); return t; });
  }
  function doTools(calls) {
    status('On it…');
    // an expense: penpen rings it up at the till while the server works, then ka-ching (cashier.js, Brad Dec 5)
    var till = null, reqs = calls.map(function (c) { return String((c.args && c.args.request) || ''); }).join(' ');
    if (window.ppCashier && /\d/.test(reqs) && !(S && S.ask)) {
      till = window.ppCashier.make('Ringing it up…'); till.classList.add('pp-t-till');
      var tin = S && S.el.querySelector('.tillin');
      if (tin) { clearTimeout(S.thinkT); tin.innerHTML = ''; tin.appendChild(till); look('till'); status('🧾 Ringing it up…'); }   // the big penpen goes to the till
      else { var st = document.getElementById('pp-t-st'); if (st && st.parentNode) st.parentNode.insertBefore(till, st.nextSibling); }
    }
    Promise.all(calls.map(function (c) {
      var req = String((c.args && c.args.request) || '').trim().slice(0, 500);
      var reply = function (t) { return { id: c.id, name: c.name, response: { result: t } }; };
      if (S && S.ask && (YES.test(req) || NO.test(req))) return answer(YES.test(req), false).then(reply);
      return window.ppCall('penpenAsk', [req, 'talk']).then(function (r) {
        if (r && r.confirm && S) {
          askCard(r.confirm);
          return reply('Not done yet, nothing has changed. A "' + r.confirm.kicker + ' ' + r.confirm.title + '" card is on their screen. Ask them to tap "' + r.confirm.yes + '" or say yes. ' +
            'When they answer, call penpen_action with the request "yes" or "no".');
        }
        return reply(did(r) || 'Done.');
      }, function (e) { return reply('That did not work: ' + e.message); });
    })).then(function (responses) {
      if (S && S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
      if (till) window.ppCashier.ding(till).then(function () { till.remove(); if (S && S.el.classList.contains('st-till')) { look(''); if (!S.sources.length) status(idle()); } });
    });
  }

  /* ---------- microphone → 16 kHz PCM ---------- */
  function startMic() {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (stream) {
      if (!S) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      S.stream = stream;
      var ctx = S.ctx, src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1);
      var ratio = ctx.sampleRate / 16000, ring = document.querySelector('#pp-talk .ring');
      proc.onaudioprocess = function (ev) {
        if (!S) return;
        var input = ev.inputBuffer.getChannelData(0), n = Math.floor(input.length / ratio), out = new Int16Array(n), sum = 0;
        for (var i = 0; i < n; i++) { var s = input[Math.floor(i * ratio)]; sum += s * s; s = Math.max(-1, Math.min(1, s)); out[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
        var lvl = Math.sqrt(sum / n);
        if (ring && !S.el.classList.contains('speaking')) ring.style.setProperty('--lvl', String(1 + Math.min(lvl * 6, 0.35)));
        if (!S.ready || !S.ws || S.ws.readyState !== 1) return;
        var pcm = function () { var bytes = new Uint8Array(out.buffer), b = ''; for (var k = 0; k < bytes.length; k += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000)); return btoa(b); };
        if (S.mode === 'talk' && S.auto && !S.muted && S.sources.length) {
          // talking over penpen: a clearly louder voice than his echo for about a quarter second cuts him off (like Claude's voice mode)
          S.loud = lvl > 0.09 ? (S.loud || 0) + 1 : 0;
          S.pre = (S.pre || []).concat(pcm()).slice(-4);   // keep the start of what they said, so the first words aren't lost
          if (S.loud >= 3) {
            S.loud = 0; cutIn();
            S.pre.forEach(function (d) { S.ws.send(JSON.stringify({ realtimeInput: { audio: { data: d, mimeType: 'audio/pcm;rate=16000' } } })); });
            S.pre = [];
          }
          return;
        }
        if (S.muted && S.mode === 'talk') return;
        if (!S.ptt && !(S.auto && !S.paused && !S.sources.length && Date.now() > (S.quiet || 0))) return;   // tap to talk: only between the two taps; hands-free: not while penpen speaks (it would hear itself)
        S.ws.send(JSON.stringify({ realtimeInput: { audio: { data: pcm(), mimeType: 'audio/pcm;rate=16000' } } }));
      };
      var mute = ctx.createGain(); mute.gain.value = 0;
      src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      S.proc = proc; S.src = src;
    });
  }

  /* ---------- penpen's voice ---------- */
  function play(b64, mime) {
    var ctx = S.ctx; if (!ctx) return;
    var rate = +((mime || '').match(/rate=(\d+)/) || [0, 24000])[1];
    var bin = atob(b64), n = bin.length >> 1, buf = ctx.createBuffer(1, n, rate), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) { var v = (bin.charCodeAt(2 * i + 1) << 8) | bin.charCodeAt(2 * i); if (v & 0x8000) v -= 0x10000; ch[i] = v / 32768; }
    var src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
    var at = Math.max(ctx.currentTime + 0.02, S.nextAt); src.start(at); S.nextAt = at + buf.duration;
    S.sources.push(src); S.el.classList.add('speaking'); status(S.mode === 'translate' ? '🔊 Translation' : S.auto ? '🔊 Talk or tap me to cut in' : '🔊 penpen is talking… tap to cut in');
    src.onended = function () {
      if (!S) return;
      S.sources = S.sources.filter(function (x) { return x !== src; });
      if (!S.sources.length) S.quiet = Date.now() + 350;   // let the room go quiet before listening again
      if (!S.sources.length && !S.ptt) { S.el.classList.remove('speaking'); status(idle()); }   // a cut-off reply ending doesn't hide "Listening"
    };
  }
  function stopAudio() {
    if (!S) return;
    S.sources.forEach(function (s) { try { s.stop(); } catch (e) {} });
    S.sources = []; S.nextAt = 0;
  }

  /* ---------- close: put the conversation into the chat ---------- */
  function close() {
    if (!S) return;
    var s = S; s.closing = true;
    if (s.inT.trim()) s.turns.push({ who: 'me', t: s.inT.trim() });
    if (s.outT.trim()) s.turns.push({ who: 'pp', t: s.outT.trim() });
    try { s.ws && s.ws.close(); } catch (e) {}
    try { s.proc && s.proc.disconnect(); s.src && s.src.disconnect(); } catch (e) {}
    try { s.stream && s.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    stopAudio(); try { s.ctx && s.ctx.close(); } catch (e) {}
    s.el.remove(); S = null; var bg = document.getElementById('pp-big'); if (bg) bg.remove();
    var log = document.getElementById('log');
    if (log && s.turns.length) {
      if (s.mode === 'translate') { var hd = document.createElement('div'); hd.className = 'msg pp'; hd.textContent = '🌐 Translation (' + myLang() + ' ⇄ ' + s.lang + ')'; log.appendChild(hd); }
      s.turns.forEach(function (t) { var d = document.createElement('div'); d.className = 'msg ' + t.who; d.textContent = t.t + (t.alt ? '\n' + t.alt : ''); if (t.alt) d.style.whiteSpace = 'pre-line'; log.appendChild(d); });
      log.scrollTop = log.scrollHeight;
    }
    if (s.mode !== 'translate') try {
      var h = JSON.parse(localStorage.getItem('pp_hist') || '[]').concat(s.turns.map(function (t) { return { who: t.who, t: t.t.slice(0, 600) }; }));
      localStorage.setItem('pp_hist', JSON.stringify(h.slice(-16)));
    } catch (e) {}
  }
  window.ppTalk = open;
  window.ppTranslate = function () { open({ mode: 'translate' }); };

  /* ---------- the mic button in the penpen chat opens Talk ---------- */
  function hook() {
    var m = document.getElementById('mic');
    if (!m) return setTimeout(hook, 300);
    m.addEventListener('click', function (e) {
      if (!navigator.onLine || !window.WebSocket || !navigator.mediaDevices) return; // offline: fall back to the old mic
      e.stopImmediatePropagation(); e.preventDefault(); open();
    }, true);
    addChip();
    // Kate, Dec 5: tapping the middle penpen starts talking right away (Talk opens over the penpen screen, so the chat is
    // underneath when you close it). Only a real tap: other parts of the app press this button to open the typing screen.
    var nb = document.getElementById('navpen');
    if (nb) nb.addEventListener('click', function (e) {
      if (!e.isTrusted || !navigator.onLine || !window.WebSocket || !navigator.mediaDevices || localStorage.getItem('pp_mid_talk') === '0') return;
      setTimeout(function () { if (window.ppTalk) window.ppTalk(); }, 0);
    });
  }
  // a 🌐 Translate chip at the front of the quick-ask chips
  function addChip() {
    if (!addChip.t) addChip.t = setInterval(addChip, 1500);   // the app redraws its chips, so keep ours in place
    var any = [].slice.call(document.querySelectorAll('button')).filter(function (b) { return b.textContent.trim() === 'Who owes who?'; })[0];
    if (!any || document.getElementById('pp-tr-chip')) return;
    var c = document.createElement('button'); c.type = 'button'; c.id = 'pp-tr-chip'; c.className = any.className; c.textContent = '🌐 Translate';
    c.style.fontWeight = '800';
    c.onclick = function (e) { e.preventDefault(); e.stopPropagation(); window.ppTranslate(); };
    any.parentNode.insertBefore(c, any.parentNode.firstChild);
  }
  /* ---------- 📷 send a booking screenshot: penpen reads it and asks to save ---------- */
  function addCam() {
    var form = document.getElementById('sayf'), say = document.getElementById('say');
    if (!form || !say) return setTimeout(addCam, 500);
    if (document.getElementById('pp-cam')) return;
    var lab = document.createElement('label'); lab.id = 'pp-cam'; lab.setAttribute('aria-label', 'Send a photo of a booking or receipt');
    lab.style.cssText = 'flex:0 0 auto;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;cursor:pointer;background:rgba(255,255,255,.75);margin-right:6px';
    lab.innerHTML = '📷<input type="file" accept="image/*" style="display:none">';
    form.insertBefore(lab, form.firstChild);
    lab.querySelector('input').onchange = function () {
      var f = this.files && this.files[0]; this.value = ''; if (!f) return;
      var log = document.getElementById('log');
      var note = function (t) { var d = document.createElement('div'); d.className = 'msg pp'; d.textContent = t; if (log) { log.appendChild(d); log.scrollTop = log.scrollHeight; } return d; };
      var n = note('📷 Reading your screenshot…');
      shrink(f).then(function (url) { return window.ppCall('penpenReadBooking', [url]); }).then(function (r) {
        if (!r || !r.text) { n.textContent = "I couldn't find booking or receipt details in that photo. I can read screenshots of flights, ferries, hotels, tours and receipts. Try a clearer one, or just type the details."; return; }
        n.remove();
        say.value = r.text;                       // goes through the normal chat, so penpen asks Yes / No before saving
        var btn = form.querySelector('.send'); if (btn) btn.click(); else form.requestSubmit ? form.requestSubmit() : form.submit();
      }, function (e) { n.textContent = photoError(e); });
    };
  }
  // say what actually went wrong, in plain words, so the next failure tells us the cause
  function photoError(e) {
    var m = String((e && e.message) || e || '');
    if (/offline/i.test(m)) return "You're offline. Send the photo when you're back online.";
    if (e && e.weak) return "The signal is too weak, so the photo didn't get through. Try again with better signal or Wi-Fi.";
    if (/badimage/.test(m)) return "I couldn't open that photo on this phone. Try a screenshot instead, or save it as a JPG or PNG first.";
    if (/toobig/.test(m)) return 'That photo is too big for me. Try a screenshot of just the booking.';
    if (/busy/.test(m)) return 'My photo reader is busy right now. Try again in a minute.';
    if (/nokey/.test(m)) return "Photo reading isn't set up on the server yet, so this one is for Kate to fix.";
    if (/can't change it|notallowed/i.test(m)) return m;
    return "Couldn't read the photo (" + (m || 'no reason given') + '). Try again in a moment.';
  }
  function shrink(file) {
    return new Promise(function (ok, bad) {
      var img = new Image(), u = URL.createObjectURL(file);
      // a photo the phone can't open or draw used to leave "Reading your screenshot…" up forever: always finish
      var fail = function () { URL.revokeObjectURL(u); bad(new Error('badimage')); }, t = setTimeout(fail, 20000);
      img.onload = function () {
        clearTimeout(t);
        try {
          var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
          var url = c.toDataURL('image/jpeg', 0.85);
          if (!/^data:image\/jpeg;base64,./.test(url)) throw new Error('badimage');
          ok(url);
        } catch (x) { fail(); }
      };
      img.onerror = function () { clearTimeout(t); fail(); };
      img.src = u;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hook(); addCam(); }); else { hook(); addCam(); }
})();
