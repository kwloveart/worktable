/* 작업대 앱 — 인터넷이 되면 늘 새 것을 받고, 안 될 때만 마지막으로 본 화면을 보여 줍니다.
 * 다른 사이트(수파베이스 등) · 홈페이지(homesite) · 진짜 메일(mail-mine.js)은 건드리지도, 담지도 않습니다. */
var BOX = 'worktable-v1';
var FIRST = ['/index.html', '/shell.css', '/shell.js', '/data.js', '/map.js', '/paw.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(BOX).then(function (c) { return c.addAll(FIRST); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('worktable-') === 0 && k !== BOX; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/homesite') === 0 || /mail-mine\.js$/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok && res.type === 'basic' && !res.redirected) {
      var copy = res.clone();
      e.waitUntil(caches.open(BOX).then(function (c) { return c.put(u.pathname, copy); }));
    }
    return res;
  }).catch(function () {
    return caches.match(u.pathname).then(function (hit) {
      if (hit) return hit;
      if (r.mode === 'navigate') return caches.match('/index.html').then(function (h) { return h || Response.error(); });
      return Response.error();
    });
  }));
});
