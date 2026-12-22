const CACHE_NAME = 'life-ontology-os-v1';

function getScopeBase() {
  const url = new URL(self.registration.scope);
  return url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
}

function getAppShell() {
  const base = getScopeBase();
  return [
    base,
    `${base}index.html`,
    `${base}manifest.webmanifest`,
    `${base}icons/icon.svg`,
    `${base}icons/icon-maskable.svg`,
  ];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(getAppShell()))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const base = getScopeBase();

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(`${base}index.html`, copy));
          return res;
        })
        .catch(() => caches.match(`${base}index.html`)),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    }),
  );
});
