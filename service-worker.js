
const CACHE_NAME = "zenvia-v6";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES)
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith("zenvia-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      return await caches.match(event.request) ||
        Response.error();
    })
  );
});

/* ZENVIA PUSH NOTIFICATIONS */

self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = {};
  }

  const title = data.title || "Nouvo mesaj ZENVIA";

  const options = {
    body: data.body || "Ou resevwa yon nouvo mesaj.",
    icon: "./File_0000000022a081f9beb3cd4ce655077f.png",
    badge: "./File_0000000022a081f9beb3cd4ce655077f.png",
    data: {
      url: data.url || "./"
    },
    tag: data.tag || "zenvia-message",
    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const target = new URL(
    event.notification.data.url || "./",
    self.location.origin
  );

  if (target.origin !== self.location.origin) return;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if ("focus" in client) {
          return client.focus().then(() =>
            client.navigate(target.href)
          );
        }
      }

      return clients.openWindow(target.href);
    })
  );
});
