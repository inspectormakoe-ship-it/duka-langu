const CACHE_NAME = 'duka-langu-pro-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// 1. Hifadhi mafaili muhimu simuni wakati wa kuweka App
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

// 2. Futa cache za zamani (v1, v2, v3, v4) ili mabadiliko mapya yaonekane
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 3. Fungua haraka hata bila internet (Network First, fallback to Cache)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('supabase.co')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const resClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedRes) => {
          return cachedRes || caches.match('./index.html');
        });
      })
  );
});
