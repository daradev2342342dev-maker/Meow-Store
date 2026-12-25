// Service Worker for GENZSHOP PWA
const CACHE_NAME = 'genzshop-cache-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map((key) => caches.delete(key)));
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests for http/https
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  // Let the browser handle OAuth callbacks and cross-origin resources directly.
  const url = new URL(event.request.url);
  if (
    url.origin !== self.location.origin ||
    ['/login', '/admin/login', '/customer-login'].includes(url.pathname) ||
    url.searchParams.has('code') ||
    url.searchParams.has('error') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/uploads') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src') ||
    url.pathname.startsWith('/node_modules') ||
    url.pathname.includes('hot-update')
  ) {
    return;
  }

  // Network-first with safe response fallback
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;

        if (event.request.mode === 'navigate') {
          const rootCached = await caches.match('/');
          if (rootCached) return rootCached;
        }

        // Return a clean fallback response rather than rejecting or returning undefined
        return new Response('Offline or Network Issue', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain' }
        });
      })
  );
});
