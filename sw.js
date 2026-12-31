/* 择吉一本通 service worker：HTML network-first（发版即见新版，离线回落缓存），
   静态资源 cache-first + 后台更新。发版改 CACHE 版本号与 ?v= 参数。 */
var CACHE = 'zeji-v152';
var ASSETS = [
  './', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png',
  './css/style.css?v=152',
  './js/calendar.js?v=152', './js/zuoshan.js?v=152', './js/zhuming.js?v=152',
  './js/shensha.js?v=152', './js/events.js?v=152', './js/app.js?v=152'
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
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
function isHtml(req) {
  var u = new URL(req.url);
  return req.mode === 'navigate'
    || (req.headers.get('accept') || '').indexOf('text/html') >= 0
    || /\.html$/.test(u.pathname) || u.pathname.endsWith('/');
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (isHtml(e.request)) {
    e.respondWith(fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
      }
      return res;
    }).catch(function () {
      return caches.match('./index.html').then(function (hit) {
        return hit || caches.match(e.request, { ignoreSearch: true });
      });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: false }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
