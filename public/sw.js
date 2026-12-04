const SHELL_CACHE = 'fasalkart-shell-v1';
const DATA_CACHE = 'fasalkart-data-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/data/forecasts.json',
];

function extractAssetUrlsFromHtml(html) {
  const urls = new Set();
  const attrRegex = /(?:src|href)=["'](\/assets\/[^"']+)["']/g;
  let match = attrRegex.exec(html);
  while (match) {
    urls.add(match[1]);
    match = attrRegex.exec(html);
  }
  return Array.from(urls);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      await shellCache.addAll(PRECACHE_URLS).catch(() => {});

      try {
        const htmlResponse = await fetch('/index.html', { cache: 'no-store' });
        if (htmlResponse.ok) {
          const cloned = htmlResponse.clone();
          await shellCache.put('/index.html', cloned);
          const html = await htmlResponse.text();
          const assetUrls = extractAssetUrlsFromHtml(html);
          if (assetUrls.length > 0) {
            await shellCache.addAll(assetUrls).catch(() => {});
          }
        }
      } catch {
        // Offline or unreachable during install; ignore gracefully.
      }
      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const shellCache = await caches.open(SHELL_CACHE);
      const fallback = await shellCache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw new Error('Offline and not cached');
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }
  const networkResponse = await networkPromise;
  if (networkResponse) return networkResponse;
  return new Response('Offline', { status: 503, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, '/index.html'));
    return;
  }

  if (url.pathname.startsWith('/data/')) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/kisan-mitra/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.webmanifest')
  ) {
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
  }
});
