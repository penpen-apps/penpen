// penpen offline cache: keeps the app shell so it opens without internet.
const V = 'penpen-v43';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'place.js', 'boot.js', 'voice.js', 'talk.js', 'ui.js', 'simple.js', 'expenses.js', 'story.js', 'me.js', 'guides.js', 'more.js', 'polish.js', 'games.js', 'play.js', 'icon.svg', 'icon-192.png',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  // network first for the page (fresh updates), cache fallback offline
  // same-site files: always ask GitHub if there's a newer copy (cheap check), so updates show right away
  const req = u.origin !== location.origin ? e.request
    : e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache', credentials: 'same-origin' })
    : new Request(e.request, { cache: 'no-cache' });
  const saved = () => caches.match(e.request).then(m => m || caches.match('index.html'));
  const net = fetch(req).then(r => { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r; });
  // weak signal: if the network hasn't answered in 5 seconds, open from the saved copy instead of a blank screen
  // (the network answer still updates the saved copy for next time)
  const slow = new Promise(res => setTimeout(res, 5000)).then(() => caches.match(e.request)).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(saved));
  e.waitUntil(net.catch(() => {}));   // let a late answer finish updating the saved copy
});
