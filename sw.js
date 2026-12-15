
var CACHE = "focusflow-v2";

var FILES = [
  "/",
  "/index.html",
  "/style.css",
  "/script.js",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k.indexOf("focusflow-") === 0 && k !== CACHE;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;

  var url = new URL(e.request.url);

  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(e.request, copy);
        });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (cached) {
        if (cached) return cached;

        if (e.request.mode === "navigate") {
          return caches.match("/index.html");
        }

        return Response.error();
      });
    })
  );
});

self.addEventListener("push", function (e) {
  var d = e.data ? e.data.json() : {};

  e.waitUntil(
    self.registration.showNotification(d.title || "FocusFlow", {
      body: d.body || "You have a reminder.",
      requireInteraction: true,
      vibrate: [300, 150, 300]
    })
  );
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();

  e.waitUntil(
    clients.openWindow("/")
  );
});
