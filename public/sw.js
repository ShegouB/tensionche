// Service worker minimal : l'application a besoin du réseau pour saisir et lire les données de santé.
// Il met en cache uniquement la page "hors ligne" et les icônes ; les pages sont toujours demandées au serveur.
const CACHE = "tensiontche-v10";
const FICHIERS = ["/offline.html", "/icons/icon-192.png"];
// Le module « Vérifier ma tension » reste utilisable hors ligne : sa page et ses scripts sont gardés en cache après une première visite.
const PAGES_HORS_LIGNE = ["/verifier"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((rep) => {
        if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
        return rep;
      }))
    );
    return;
  }
  if (req.mode === "navigate") {
    if (PAGES_HORS_LIGNE.includes(url.pathname)) {
      event.respondWith(
        fetch(req).then((rep) => {
          if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
          return rep;
        }).catch(() => caches.match(req).then((hit) => hit || caches.match("/offline.html")))
      );
      return;
    }
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
  }
});

// Notifications push
self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(
    self.registration.showNotification(d.titre || "TensionTché", {
      body: d.texte || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { lien: d.lien || "/" },
      tag: d.tag || undefined,
      renotify: Boolean(d.tag),
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const lien = (event.notification.data && event.notification.data.lien) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fenetres) => {
      for (const f of fenetres) {
        if ("focus" in f) { f.navigate(lien); return f.focus(); }
      }
      return self.clients.openWindow(lien);
    })
  );
});
