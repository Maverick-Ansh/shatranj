// Offline cache: after the first visit the whole trainer (engine included) works without internet.
const VERSION = 'shatranj-v1.0.0';
const CORE = ['./', './index.html', './css/app.css', './manifest.webmanifest', './data/puzzles.json',
  './js/app.js', './js/board.js', './js/books.js', './js/course.js', './js/engine.js', './js/games.js', './js/masters.js', './js/play.js', './js/store.js', './js/train.js', './js/ui.js',
  './vendor/chess.js', './vendor/stockfish/stockfish-19-lite-single.js', './vendor/stockfish/stockfish-19-lite-single.wasm',
  './vendor/chessground/chessground.base.css', './vendor/chessground/chessground.brown.css', './vendor/chessground/chessground.cburnett.css', './icons/icon.svg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
});
