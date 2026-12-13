const CACHE = 'nur-v8';
const FILES = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/prayer.js', 'js/scenes.js', 'js/quran-index.js', 'js/quran-notes.js', 'js/quiz-data.js', 'js/quiz.js', 'js/quran.js', 'js/arabic-data.js', 'js/arabic.js', 'js/duas-data.js', 'js/duas.js', 'vendor/supabase.js', 'js/config.js', 'js/friends.js', 'js/stories-data.js', 'js/story-scenes.js', 'js/stories.js', 'js/app.js', 'data/quran.json', 'fonts/amiri-arabic-400-normal.woff2', 'fonts/amiri-arabic-700-normal.woff2', 'fonts/amiri-quran-arabic-400-normal.woff2', 'manifest.json', 'icons/icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
