/* ═══════════════════════════════════════════════════════════
   LABOR ROOM ASSISTANT — sw.js (Service Worker)
   This file makes your app work OFFLINE like a real app.
   You don't need to edit this file — it just works.
   ═══════════════════════════════════════════════════════════ */

// Give this version a name — update it when you make changes
const CACHE_NAME = 'lra-v1';

// These are all the files we want to save for offline use
const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// ── INSTALL: save files to cache when app is first loaded ──
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('✅ Service Worker: Caching files for offline use');
      // addAll saves each file — if one fails, all fail
      return cache.addAll(FILES_TO_CACHE).catch((err) => {
        console.log('Cache warning (some icons may be missing):', err);
        // Cache what we can even if icons aren't ready yet
        return cache.addAll(['./index.html', './style.css', './app.js', './manifest.json']);
      });
    })
  );
  // Take control immediately without waiting
  self.skipWaiting();
});

// ── ACTIVATE: clean up old caches ──
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME) // Find old caches
          .map(name => caches.delete(name))     // Delete them
      );
    })
  );
  self.clients.claim(); // Take control of all open tabs
});

// ── FETCH: serve from cache when offline ──
// Strategy: "Cache first, network fallback"
// → Try to serve from cache (fast & offline)
// → If not in cache, try network
// → If network fails too, show nothing (graceful fail)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse; // ✅ Found in cache — serve instantly
      }
      // Not in cache — try network
      return fetch(event.request).catch(() => {
        // Network failed AND not in cache
        // For HTML pages, return the main app
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
