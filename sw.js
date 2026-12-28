/* 择吉一本通 service worker：缓存静态资源，离线可用。发版改 CACHE 版本号。 */
var CACHE = 'zeji-v131';
var ASSETS = [
  './', './index.html', './manifest.json', './icon.svg',
  './css/style.css?v=131',
  './js/calendar.js?v=131', './js/zuoshan.js?v=131', './js/zhuming.js?v=131',
  './js/shensha.js?v=131', './js/events.js?v=131', './js/app.js?v=131'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: false }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
