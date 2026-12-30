// เก็บหน้าแอปไว้ในเครื่อง: เปิดครั้งต่อไปขึ้นเร็ว และถ้ามีเวอร์ชันใหม่จะใช้ของใหม่ทันทีเมื่อมีเน็ต
var C = 'saraban-v39';
var SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-hdr.png', 'fonts/SaoChingcha-Regular.ttf', 'fonts/SaoChingcha-Bold.ttf'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // ข้อมูลจากหลังบ้านไม่เก็บ
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(C).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); }); }));
});

// แจ้งเตือนเด้งจากหลังบ้าน (FCM ส่งแบบ data: title, body, url)
self.addEventListener('push', function (e) {
  var d = {}; try { var j = e.data.json(); d = j.data || j.notification || j; } catch (x) { d = { title: 'ทะเบียนหนังสือ', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'ทะเบียนหนังสือ', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' }, tag: d.tag || undefined }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(self.registration.scope) === 0 && 'navigate' in cs[i]) return cs[i].navigate(url).then(function (c) { return c && c.focus(); });
    return self.clients.openWindow(url);
  }));
});
