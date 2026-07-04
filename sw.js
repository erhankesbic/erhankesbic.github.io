/* Panini WM 2026 — Service Worker v2
 * WICHTIG: kein Response-Caching mehr. Ein cachender SW hat im Dev mit Next.js
 * veraltete JS-Chunks ausgeliefert → ChunkLoadError → automatischer Reload →
 * Endlosschleife. Diese Version löscht alte Caches und reicht alle Requests
 * unverändert ans Netzwerk durch (pass-through). Push bleibt funktionsfähig.
 */
const VERSION = "v2";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch {
        // egal
      }
      await self.clients.claim();
    })(),
  );
});

// Pass-through: kein respondWith → Browser holt normal (kein veralteter Cache).
self.addEventListener("fetch", () => {});

// Web-Push bleibt aktiv.
self.addEventListener("push", (event) => {
  let data = { title: "Panini WM 2026", body: "Neues in deinem Album", url: "/" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    // egal
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: data.url,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data || "/"));
});

void VERSION;
