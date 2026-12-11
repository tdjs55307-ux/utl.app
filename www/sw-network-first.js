// بديل لـ sw.js: يجلب من الشبكة أولاً (تحديث فوري) ويستخدم الكاش فقط عند انقطاع الإنترنت.
// استخدمه فقط إذا كان sw.js الحالي يعرض الكاش أولاً. غيّر CACHE عند الحاجة لمسح القديم.
const CACHE = 'utl-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
