// public/sw-push.js
// Handles push events from the server.
// next-pwa generates its own sw.js — this file is merged/imported by it.
// Add to next.config.js: pwa.customWorkerDir = 'public'

self.addEventListener("push", function (event) {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "Bites & Sips", body: event.data.text() };
  }

  const options = {
    body:    payload.body  ?? "",
    icon:    payload.icon  ?? "/icons/icon-192x192.png",
    badge:   payload.badge ?? "/icons/icon-72x72.png",
    tag:     payload.tag   ?? "eatery-notification",
    data:    { url: payload.url ?? "/" },
    actions: [
      { action: "view", title: "View order" },
      { action: "dismiss", title: "Dismiss" },
    ],
    requireInteraction: false,
    vibrate: [200, 100, 200],
  };

  event.waitUntil(
    self.registration.showNotification(payload.title ?? "Bites & Sips", options)
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();

  if (event.action === "dismiss") return;

  const url = event.notification.data?.url ?? "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // Focus existing tab if open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
