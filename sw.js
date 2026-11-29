// Seite und Freigabe immer frisch aus dem Netz (offline aus dem Speicher),
// Welten aus dem Speicher und im Hintergrund aktualisiert.
const C = "advent-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const world = new URL(r.url).pathname.includes("/welten/");
  if (world) {
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => {
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok || res.type === "opaque") { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r)));
  }
});
