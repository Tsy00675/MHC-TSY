const CACHE_NAME = 'tsy-care-vhv-pwa-v2';
const CORE_ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  // Never cache Google Apps Script API calls
  if (url.indexOf('script.google.com') !== -1 || url.indexOf('googleusercontent.com') !== -1) {
    return;
  }
  // Cache-First for instant offline launch
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // Background refresh if online
        fetch(event.request).then(res => {
          if (res && res.ok) caches.open(CACHE_NAME).then(c => c.put(event.request, res.clone()));
        }).catch(() => {});
        return cached;
      }
      return fetch(event.request).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
