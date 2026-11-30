/* Berwaz Admin service worker — scope: /dashboard/admin
   Shows push notifications for new orders and opens the right page on tap. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Berwaz";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/admin-icons/icon-192.png",
      tag: data.tag || undefined,
      renotify: Boolean(data.tag),
      requireInteraction: false,
      data: { url: data.url || "/dashboard/admin/orders" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/dashboard/admin/orders", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of windows) {
        if (w.url.startsWith(self.location.origin + "/dashboard/admin")) {
          await w.focus();
          if ("navigate" in w) return w.navigate(target);
          return;
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});

// Network-only: the admin always shows live data. A fetch handler keeps the
// app installable on browsers that still look for one.
self.addEventListener("fetch", () => {});
