// MTC AIR: รับแจ้งเตือนตอนปิดแอป (ไฟล์นี้ต้องอยู่โฟลเดอร์เดียวกับ index.html ชื่อ sw.js)
// โลโก้ในแจ้งเตือน: icon = โลโก้สี (Android) · badge = เงาโลโก้บนแถบสถานะ · iPhone ใช้โลโก้ของไอคอนแอปบนหน้าจอโฮมเอง
var ICON = 'icon-192.png?v=2', BADGE = 'badge-96.png';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// ระบบส่งข้อความมาแบบ data: { title, body, tag, url }
self.addEventListener('push', function (e) {
  var d = {};
  try {
    var j = e.data ? e.data.json() : {};
    d = j.data || j.notification || j || {};
  } catch (err) {
    d = { title: 'MTC AIR', body: e.data ? e.data.text() : '' };
  }
  var opts = {
    body: d.body || '',
    icon: ICON,
    badge: BADGE,
    // มีเสียงและสั่นเสมอ (เสียงตามที่ตั้งไว้ในมือถือ)
    silent: false,
    // ค้างบนหน้าจอจนกว่าจะกด ไม่หายเอง
    requireInteraction: true,
    vibrate: [500, 150, 500, 150, 900],
    timestamp: Date.now(),
    data: { url: d.url || './' }
  };
  if (d.tag) { opts.tag = d.tag; opts.renotify = true; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'MTC AIR', opts),
    // เปิดแอปอยู่: บอกแอปให้ดังและสั่นในแอปด้วย
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      list.forEach(function (c) { if (c.visibilityState === 'visible') c.postMessage({ mtcPush: 1, title: d.title || '', body: d.body || '' }); });
    })
  ]));
});

// กดที่แจ้งเตือน: เปิดแอปที่เปิดค้างไว้ ถ้าไม่มีให้เปิดใหม่
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) return list[i].focus();
    }
    return self.clients.openWindow(url);
  }));
});
