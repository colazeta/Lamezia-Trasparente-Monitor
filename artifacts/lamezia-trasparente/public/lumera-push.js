self.addEventListener("push", (event) => {
  let msg = {};
  try {
    msg = event.data.json() || {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(msg.title || "’a Lumera", {
      body: msg.body || "Apri gli aggiornamenti",
      icon: "/lumera-192.png",
      tag: msg.tag,
      data: msg.url,
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = event.notification.data;
  const url = new URL(
    typeof path === "string" &&
    /^\/(albo\/albo-\d+-\d+|contratti\/-?\d+|aggiornamenti\?seguiti=1)$/.test(
      path,
    )
      ? path
      : "/aggiornamenti",
    self.location.origin,
  ).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (windows) => {
        const same = windows.find((w) => w.url === url);
        return same ? same.focus() : self.clients.openWindow(url);
      }),
  );
});
