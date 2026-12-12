/* penpen the cashier (Brad, Dec 5): while penpen adds an expense, he rings it up on an old brass-and-enamel till.
   Flippers tap the keys, the amount reels roll, a receipt feeds out; when the answer arrives the drawer slides open: ka-ching!
   window.ppCashier.make(label) → element. window.ppCashier.ding(el) → plays the ka-ching, resolves when it's done.
   Respects reduced motion (a still till and the words). Used by the chat (index.html) and Talk (talk.js). */
(function () {
  var css =
    '.ppc{display:flex;flex-direction:column;align-items:center;gap:2px;align-self:flex-start;background:var(--card,#FFFDF6);border-radius:22px;padding:10px 14px 10px;box-shadow:0 6px 18px rgba(19,50,74,.08)}' +
    '.ppc svg{width:196px;height:auto;overflow:visible}' +
    '.ppc p{margin:0;font:700 14px Nunito,-apple-system,sans-serif;color:#4F6475;min-height:19px}' +
    // flippers tapping, keys going down a beat later
    '.ppc .fl{transform-box:fill-box;transform-origin:50% 0;animation:ppcTap .5s ease-in-out infinite}.ppc .fl.r{animation-delay:.25s}' +
    '@keyframes ppcTap{0%,100%{transform:rotate(-8deg) translateY(-2px)}50%{transform:rotate(6deg) translateY(3px)}}' +
    '.ppc .k{transform-box:fill-box;transform-origin:50% 100%;animation:ppcKey 1.5s steps(1) infinite}' +
    '@keyframes ppcKey{0%,82%{transform:none;fill:#FFF6E2}84%,96%{transform:translateY(1.6px) scaleY(.8);fill:#F4C46A}}' +
    // reels roll at different speeds
    '.ppc .reel{animation:ppcRoll 1.2s linear infinite}.ppc .reel.b{animation-duration:.8s}.ppc .reel.c{animation-duration:.55s}' +
    '@keyframes ppcRoll{from{transform:translateY(0)}to{transform:translateY(-160px)}}' +
    // the receipt feeds out, then starts again
    '.ppc .rc{transform-box:fill-box;transform-origin:50% 100%;animation:ppcFeed 3s cubic-bezier(.3,.6,.4,1) infinite}' +
    '@keyframes ppcFeed{0%{transform:scaleY(.08)}85%{transform:scaleY(1)}100%{transform:scaleY(1)}}' +
    '.ppc .head{transform-box:fill-box;transform-origin:50% 100%;animation:ppcNod 1s ease-in-out infinite}' +
    '@keyframes ppcNod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}' +
    // ka-ching: the drawer shoots out, the bell rings, coins jump, the reels stop
    '.ppc .drw{transform-box:fill-box;transform-origin:50% 0}.ppc.ding .drw{animation:ppcDrawer .7s cubic-bezier(.2,1.4,.4,1) forwards}' +
    '@keyframes ppcDrawer{to{transform:translateY(9px) scale(1.06)}}' +
    '.ppc.ding .reel{animation:none}.ppc.ding .fl,.ppc.ding .k,.ppc.ding .rc{animation-play-state:paused}' +
    '.ppc .bell{transform-box:fill-box;transform-origin:50% 0}.ppc.ding .bell{animation:ppcBell .5s ease-in-out 2}' +
    '@keyframes ppcBell{25%{transform:rotate(18deg)}75%{transform:rotate(-18deg)}}' +
    '.ppc .coin{opacity:0}.ppc.ding .coin{animation:ppcCoin .75s cubic-bezier(.2,.8,.4,1) forwards}.ppc.ding .coin.b{animation-delay:.07s}.ppc.ding .coin.c{animation-delay:.14s}' +
    '@keyframes ppcCoin{0%{opacity:1;transform:translateY(0)}60%{opacity:1;transform:translateY(-26px)}100%{opacity:0;transform:translateY(-14px)}}' +
    '.ppc .kc{opacity:0;transform-box:fill-box;transform-origin:50% 50%}.ppc.ding .kc{animation:ppcKc .8s cubic-bezier(.2,1.6,.4,1) forwards}' +
    '@keyframes ppcKc{0%{opacity:0;transform:scale(.3) rotate(-12deg)}40%{opacity:1;transform:scale(1.12) rotate(-6deg)}100%{opacity:1;transform:scale(1) rotate(-6deg)}}' +
    '#pp-talk .ppc{align-self:center;margin:4px 0}' +
    '@media (prefers-reduced-motion:reduce){.ppc *{animation:none!important}.ppc.ding .kc,.ppc.ding .coin{opacity:1}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function pen() {
    var g = window.ppGuideNow ? window.ppGuideNow() : '', s = (window.ppLook && window.ppLook.svg && g && window.ppLook.svg(g)) || (window.ppFrontPen ? window.ppFrontPen() : '');
    return s ? '<svg x="66" y="-26" width="88" height="88" viewBox="-1 -6 122 122">' + s + '</svg>' : '';
  }
  function reel(x, cls) {   // a column of digits that rolls inside the display window
    var t = ''; for (var i = 0; i < 20; i++) t += '<text x="' + x + '" y="' + (8 + i * 16) + '">' + ((i * 7 + x) % 10) + '</text>';
    return '<g class="reel ' + cls + '">' + t + '</g>';
  }
  function keys() {
    var h = '', n = 0;
    for (var r = 0; r < 2; r++) for (var c = 0; c < 6; c++) {
      var x = 70 + c * 14 + r * 3, y = 104 + r * 9;
      h += '<circle cx="' + x + '" cy="' + (y + 1.4) + '" r="4.6" fill="#7A5A1E"/><circle class="k" cx="' + x + '" cy="' + y + '" r="4.2" fill="#FFF6E2" stroke="#C9A24A" stroke-width="1.2" style="animation-delay:' + ((n++ * 0.37) % 1.5).toFixed(2) + 's"/>';
    }
    return h;
  }
  var ART = function () {
    return '<svg viewBox="0 -28 220 186" role="img" aria-label="penpen ringing it up on the till">' +
      '<defs><linearGradient id="ppcEn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C7D70"/><stop offset="1" stop-color="#174F47"/></linearGradient>' +
      '<linearGradient id="ppcBr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A9822F"/><stop offset=".5" stop-color="#F1D58A"/><stop offset="1" stop-color="#A9822F"/></linearGradient>' +
      '<clipPath id="ppcWin"><rect x="88" y="54" width="44" height="14" rx="3"/></clipPath></defs>' +
      // receipt feeding out of the top, behind penpen's till
      '<g class="rc"><path d="M150 72 V40 l3 -3 3 3 3 -3 3 3 3 -3 3 3 V72 Z" fill="#FFFDF6" stroke="#E3D7BF"/><path d="M154 47h14M154 52h10M154 57h14M154 62h8" stroke="#B9AE98" stroke-width="1.6" stroke-linecap="round"/></g>' +
      // penpen behind the till
      '<g class="head">' + pen() + '</g>' +
      // the till: enamel body with brass trim
      '<path d="M52 78 Q52 70 60 70 H160 Q168 70 168 78 L176 128 H44 Z" fill="url(#ppcEn)"/>' +
      '<path d="M52 78 Q52 70 60 70 H160 Q168 70 168 78" fill="none" stroke="url(#ppcBr)" stroke-width="3"/>' +
      // the display: a brass-framed window with rolling numbers
      '<rect x="82" y="48" width="56" height="26" rx="6" fill="url(#ppcBr)"/><rect x="86" y="52" width="48" height="18" rx="4" fill="#0F2A3A"/>' +
      '<g clip-path="url(#ppcWin)"><g fill="#F4C46A" font-family="Fredoka,Nunito,sans-serif" font-size="12" font-weight="500" text-anchor="middle" transform="translate(0,57.5)">' +
      '<text x="96" y="8" opacity=".8">₱</text>' + reel(108, 'a') + reel(117, 'b') + reel(126, 'c') + '</g></g>' +
      // a service bell beside the till
      '<g class="bell"><path d="M40 70 a9 9 0 0 1 18 0 z" fill="url(#ppcBr)"/><rect x="37" y="70" width="24" height="3" rx="1.5" fill="#A9822F"/><circle cx="49" cy="60" r="2" fill="#C9A24A"/></g>' +
      // keys, then penpen's flippers on them
      '<rect x="62" y="96" width="96" height="24" rx="7" fill="#123F39"/>' + keys() +
      '<path class="fl" d="M86 84 q-7 10 -2 20 q5 3 8 -1 q3 -10 -6 -19z" fill="#1E2B4A"/><path class="fl r" d="M134 84 q7 10 2 20 q-5 3 -8 -1 q-3 -10 6 -19z" fill="#1E2B4A"/>' +
      // drawer and coins
      // the counter
      '<rect x="20" y="142" width="180" height="12" rx="6" fill="#E9DCC2"/>' +
      '<g class="drw"><rect x="48" y="126" width="124" height="16" rx="4" fill="#174F47" stroke="url(#ppcBr)" stroke-width="2"/><rect x="100" y="131" width="20" height="4" rx="2" fill="url(#ppcBr)"/></g>' +
      '<g fill="#F1D58A" stroke="#A9822F" stroke-width="1.2"><circle class="coin" cx="70" cy="132" r="4.5"/><circle class="coin b" cx="150" cy="130" r="4"/><circle class="coin c" cx="160" cy="134" r="3.5"/></g>' +
      // ka-ching!
      '<g class="kc"><rect x="150" y="6" width="66" height="24" rx="12" fill="#C8553D"/><text x="183" y="23" fill="#fff" font-family="Fredoka,Nunito,sans-serif" font-size="14" font-weight="500" text-anchor="middle">Ka-ching!</text></g>' +
      '</svg>';
  };
  var LINES = ['Ringing it up…', 'Counting the pesos…', 'Splitting it fairly…', 'Writing it in the book…'];
  window.ppCashier = {
    make: function (label) {
      var d = document.createElement('div'); d.className = 'ppc'; d.setAttribute('role', 'status');
      d.innerHTML = ART() + '<p></p>';
      var p = d.querySelector('p'), i = 0, t0 = Date.now();
      p.textContent = label || LINES[0];
      d.ppTick = setInterval(function () {
        if (!d.isConnected) return clearInterval(d.ppTick);
        var s = Math.round((Date.now() - t0) / 1000);
        p.textContent = s >= 12 ? 'Still ringing it up… slow signal here (' + s + 's)' : (label || LINES[++i % LINES.length]);
      }, 2200);
      return d;
    },
    ding: function (d) {
      if (!d || !d.isConnected) return Promise.resolve();
      clearInterval(d.ppTick); d.classList.add('ding'); var p = d.querySelector('p'); if (p) p.textContent = 'Done!';
      try { navigator.vibrate && navigator.vibrate([18, 40, 18]); } catch (x) {}
      return new Promise(function (res) { setTimeout(res, matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 800); });
    }
  };
})();
