// OT Werkstattstraße – Service Worker
// Netzwerk zuerst (damit Änderungen sofort sichtbar sind), Cache als Offline-Rückfall.
const CACHE = "ot-v9";
const CORE = ["./", "index.html", "impressum.html", "datenschutz.html", "css/styles.css?v=9", "js/main.js?v=9", "manifest.webmanifest", "assets/icons/icon-192.png", "assets/images/ot-logo.jpg", "assets/images/home-01.webp", "assets/fonts/erica-one-latin.woff2", "assets/fonts/nunito-latin.woff2"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Nur erfolgreiche Antworten speichern (keine 404-/Fehlerseiten im Offline-Cache)
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match("index.html")))
  );
});
