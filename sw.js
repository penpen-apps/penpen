// penpen offline cache: keeps the app shell so it opens without internet.
const V = 'penpen-v65';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'place.js', 'boot.js', 'voice.js', 'talk.js', 'ui.js', 'simple.js', 'expenses.js', 'cats.js', 'pull.js', 'diary.js', 'story.js', 'me.js', 'guides.js', 'more.js', 'polish.js', 'games.js', 'play.js', 'cashier.js', 'icon.svg', 'icon-192.png'];
// nice to have offline, but a new version mustn't fail to install (and be downloaded again on every open) because one of these was slow
const EXTRA = ['audio/guides/bubbly.m4a', 'audio/guides/sweet.m4a', 'audio/guides/hyper.m4a', 'audio/guides/buddy.m4a', 'audio/guides/goofydad.m4a', 'audio/guides/trailer.m4a', 'audio/guides/surfer.m4a', 'audio/guides/grandma.m4a',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'];
self.addEventListener('message', e => { if (e.data && e.data.type === 'pp-skip') self.skipWaiting(); });
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))
  .then(() => Promise.all(EXTRA.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))))
  .then(() => self.skipWaiting())); });
// throw away older saved copies, or caches.match() keeps finding the oldest one and phones never see updates
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('penpen-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
    .then(() => self.clients.matchAll({ type: 'window' })).then(cs => cs.forEach(c => c.postMessage({ type: 'pp-update' }))));
});
// Open instantly from the saved copy, then check GitHub for a newer one in the background.
// If anything changed, the open page shows "New version ready" (boot.js) so one tap loads it.
let checking = 0, changed = false, tell = null;
const same = (a, b) => {
  const ea = a.headers.get('etag'), eb = b.headers.get('etag');
  if (ea && eb) return Promise.resolve(ea === eb);
  return Promise.all([a.clone().text(), b.clone().text()]).then(([x, y]) => x === y);
};
let quiet = null;
const settle = () => {
  if (--checking > 0) return;
  if (!changed) {   // every file checked and nothing new: tell the opening screen it can go
    clearTimeout(quiet); quiet = setTimeout(() => self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'pp-same' }))), 200);
    return;
  }
  clearTimeout(tell);   // wait a moment so one note covers every file that changed
  tell = setTimeout(() => { changed = false; self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'pp-update' }))); }, 300);
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  const mine = u.origin === location.origin, page = e.request.mode === 'navigate';
  // one saved copy of the page, whatever is after the ? (so join links still open offline)
  const key = page ? new Request(u.origin + u.pathname) : e.request;
  // same-site files: always ask GitHub if there's a newer copy (cheap check)
  const req = !mine ? e.request : page ? new Request(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' });
  const work = caches.open(V).then(c => c.match(key)).then(old => {   // only this version's saved copy
    checking++;
    const net = fetch(req);
    const save = net.then(r => {
      if (!(r.ok || r.type === 'opaque')) return;   // never save an error page over a good copy
      const copy = r.clone();
      return (old && mine ? same(old, copy) : Promise.resolve(true))
        .then(s => { if (!s) changed = true; return caches.open(V); }).then(c => c.put(key, copy));
    }).catch(() => {}).then(settle);
    return { old, net, save };
  });
  // saved copy right away; only wait on the network when there's no saved copy yet
  e.respondWith(work.then(w => w.old || w.net.catch(() => caches.open(V).then(c => c.match(page ? 'index.html' : key)).then(m => m || Response.error()))));
  e.waitUntil(work.then(w => w.save));
});
