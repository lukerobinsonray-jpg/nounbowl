// Keeps the whole game on the phone so it opens with no signal. The version changes whenever the game does.
const CACHE = 'nounbowl-b9603a4585', MUSIC = 'nbmusic-6f048017'; // songs live apart, so an update to the game doesn't download them again
const FILES = ["./", "manifest.webmanifest", "privacy.html", "fonts/bowlby-one.woff2", "fonts/rubik.woff2", "fonts/rubik-ext.woff2", "icons/icon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
const SONGS = ["music/funk-groove.mp3", "music/funk-tune.mp3", "music/house-groove.mp3", "music/house-tune.mp3", "music/chill-groove.mp3", "music/chill-tune.mp3"];
const songs = list => caches.open(MUSIC).then(async c => { for (const f of list) if (!(await c.match(f))) await c.add(f).catch(() => {}); });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(nounbowl|nbmusic)-/.test(k) && k !== CACHE && k !== MUSIC).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'songs') e.waitUntil(songs(SONGS)); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const page = r.mode === 'navigate' && !/privacy/.test(r.url);
  e.respondWith(caches.match(page ? './' : r, {ignoreSearch: true, ignoreVary: true}).then(hit => hit || fetch(r)));
});
