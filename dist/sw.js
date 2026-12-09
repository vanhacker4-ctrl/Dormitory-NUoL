/* NUOL Dormitory Hub Service Worker — Safe Asset Cache & Real Web Push Notifications */

const MEDIA_CACHE = "nuol-dorm-media-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== MEDIA_CACHE)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API calls, Service Worker updates, manifest, or HTML navigations
  if (
    req.mode === "navigate" ||
    url.pathname.startsWith("/api/") ||
    url.pathname === "/sw.js" ||
    url.pathname === "/manifest.webmanifest"
  ) {
    return;
  }

  const isImmutableAsset =
    url.pathname.startsWith("/assets/") ||
    (url.pathname.startsWith("/ezgif-frame-") &&
      url.pathname.endsWith(".webp")) ||
    url.pathname === "/nuol-logo.png";

  if (!isImmutableAsset) return;

  event.respondWith(
    caches.open(MEDIA_CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      if (cached) return cached;
      const networkRes = await fetch(req);
      if (networkRes && networkRes.ok) {
        cache.put(req, networkRes.clone());
      }
      return networkRes;
    })
  );
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "NUOL Dormitory Hub",
    body: "You have a new dormitory notification.",
    category: "system",
    url: "/",
    id: undefined,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        payload = { ...payload, ...parsed };
      }
    } catch {
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  const options = {
    body: payload.body,
    icon: "/nuol-logo.png",
    badge: "/nuol-logo.png",
    tag: payload.id || `nuol-${payload.category || "notice"}`,
    renotify: true,
    data: {
      url: payload.url || "/",
      notificationId: payload.id || null,
      category: payload.category || "system",
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client && targetUrl) {
              return client.navigate(targetUrl).catch(() => client);
            }
            return client;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
