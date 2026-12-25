// WestSUS service worker — caches the app shell so it opens offline.
// Schedule data itself is cached in localStorage by the app.
const CACHE = "westsus-v19";
const SHELL = ["./", "./index.html", "./data.js?v=3", "./planner.js?v=1", "./logo-mark.png", "./firebase-config.js?v=2", "./manifest.json",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

// ─── Firebase Cloud Messaging — background push (anniversary notifications) ──
// Loaded here (not a separate firebase-messaging-sw.js) so there's only one
// service worker controlling this scope. Values come from firebase-config.js,
// which must be filled in with a real Firebase project before this does anything.
// The ?v= query bumps whenever firebase-config.js's content changes — without
// it, GitHub Pages' and the browser's own HTTP cache can keep serving a stale
// copy even after this service worker reinstalls (bit us the first time: the
// VAPID key looked "not updated" when it was actually just a caching issue).
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js");
importScripts("./firebase-config.js?v=2");
try {
  firebase.initializeApp(FIREBASE_CONFIG);
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    self.registration.showNotification(n.title || "WestSUS", {
      body: n.body || "",
      icon: "./icon-192.png",
      badge: "./icon-192.png",
    });
  });
} catch (e) {
  // FIREBASE_CONFIG still has placeholder values — ignore until configured.
}

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// Network-first with a 3s timeout, falling back to cache. Only cache good,
// same-origin responses so an error/redirect page never poisons the shell.
function netWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req).then(r => { clearTimeout(t); resolve(r); }, err => { clearTimeout(t); reject(err); });
  });
}
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.hostname.includes("script.google")) return;   // never intercept the API
  if (e.request.method !== "GET") return;
  e.respondWith(
    netWithTimeout(e.request, 3000).then(res => {
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("./index.html")))
  );
});
