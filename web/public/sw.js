/**
 * KiAi Service Worker - PWA Offline Support
 * Caches app shell and vendor assets for offline use
 */

const CACHE_NAME = 'kiai-v1.0.0';
const CACHE_VERSION = '1.0.0';

// Assets to cache on install (app shell)
const APP_SHELL = [
  '/',
  '/index.html',
  '/style.css',
  '/src/app.mjs',
  '/src/coach-ia.mjs',
  '/manifest.json'
];

// Vendor assets (MediaPipe) - cache on first use
const VENDOR_ASSETS = [
  '/vendor/pose.js',
  '/vendor/pose_landmarker_lite.task',
  '/vendor/vision_bundle.mjs',
  '/vendor/wasm/vision_wasm_internal.js',
  '/vendor/wasm/vision_wasm_simd.wasm',
  '/vendor/wasm/vision_wasm.wasm'
];

// Reference videos (optional - cache on first view)
const REFERENCE_VIDEOS = [
  '/vendor/reference/guardia.webm',
  '/vendor/reference/jab.webm',
  '/vendor/reference/cross.webm',
  '/vendor/reference/patada.webm',
  '/vendor/reference/bloqueo.webm',
  '/vendor/reference/postura.webm'
];

// ─── Install: Cache app shell ─────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching app shell');
        return cache.addAll(APP_SHELL.map(url => new Request(url, { credentials: 'same-origin' })));
      })
      .then(() => self.skipWaiting())
      .catch(err => console.error('[SW] Install failed:', err))
  );
});

// ─── Activate: Clean old caches ───────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => {
        // Defensive: only claim clients not already controlled by this SW
        return self.clients.matchAll().then(clients => {
          const uncontrolled = clients.filter(c => c.controller !== self);
          if (uncontrolled.length > 0) {
            return self.clients.claim();
          }
        });
      })
  );
});

// ─── Fetch: Network-first for vendor, cache-first for app shell ───────────
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip cross-origin requests (except vendor assets we want to cache)
  const isVendor = url.pathname.startsWith('/vendor/');
  const isSameOrigin = url.origin === location.origin;

  if (!isSameOrigin && !isVendor) return;

  // Strategy: Cache-first for app shell, Network-first for vendor
  const isAppShell = APP_SHELL.some(path => url.pathname === path || url.pathname === path + '/');

  if (isAppShell) {
    // Cache-first for app shell
    event.respondWith(cacheFirst(event.request));
  } else if (isVendor) {
    // Network-first for vendor (MediaPipe), fallback to cache
    event.respondWith(networkFirstThenCache(event.request));
  } else {
    // Network-first for everything else, fallback to cache
    event.respondWith(networkFirstThenCache(event.request));
  }
});

// ─── Strategies ───────────────────────────────────────────────────────────

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    // Return offline fallback for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/index.html');
    }
    throw err;
  }
}

async function networkFirstThenCache(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;

    // Offline fallback for navigation
    if (request.mode === 'navigate') {
      return caches.match('/index.html');
    }
    throw err;
  }
}

// ─── Message handling ─────────────────────────────────────────────────────
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
  if (event.data === 'claimClients') self.clients.claim();
});

// ─── Periodic sync for updates ────────────────────────────────────────────
self.addEventListener('periodicsync', event => {
  if (event.tag === 'check-update') {
    event.waitUntil(checkForUpdates());
  }
});

async function checkForUpdates() {
  try {
    const response = await fetch('/manifest.json', { cache: 'no-cache' });
    if (response.ok) {
      const manifest = await response.json();
      // Could notify clients of update
      self.clients.matchAll().then(clients => {
        clients.forEach(client => client.postMessage({ type: 'update-available' }));
      });
    }
  } catch (err) {
    console.log('[SW] Update check failed:', err);
  }
}

// ─── Background sync for offline actions ──────────────────────────────────
self.addEventListener('sync', event => {
  if (event.tag === 'sync-feedback') {
    event.waitUntil(syncFeedback());
  }
});

async function syncFeedback() {
  // Could sync offline feedback when online
  console.log('[SW] Background sync: feedback');
}

console.log('[SW] Service Worker loaded:', CACHE_NAME);
