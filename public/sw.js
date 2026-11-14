// Supper Bell service worker. Its only job is the "your order's up"
// notification: it shows the push and opens the order page when tapped.
// It doesn't cache anything.

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "Your order's up!", {
      body: data.body || "Head to the window and pay when you pick up.",
      tag: data.tag,
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 120, 300, 120, 600],
      icon: "/icon-192.png",
      badge: "/badge-96.png",
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url === url);
      return open ? open.focus() : self.clients.openWindow(url);
    }),
  );
});
