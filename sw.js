// Keeps the whole game on the phone so it opens with no signal. The version changes whenever the game does.
const CACHE = 'nounbowl-7bc661651d';
const FILES = ["./", "manifest.webmanifest", "privacy.html", "fonts/bowlby-one.woff2", "fonts/rubik.woff2", "fonts/rubik-ext.woff2", "music/groove.mp3", "music/tune.mp3", "icons/icon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nounbowl-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const page = r.mode === 'navigate' && !/privacy/.test(r.url);
  e.respondWith(caches.match(page ? './' : r, {ignoreSearch: true, ignoreVary: true}).then(hit => hit || fetch(r)));
});
