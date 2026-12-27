// Pica Boricua — PROTOTIPO DE ESCENA v2 · service worker de la copia de prueba.
// La caché v5 fuerza el refresco: franja compacta, globo resumido y
// contador de carreras pintado al liquidar.
// El repo de prueba publica solo archivos de texto por el conector, así
// que los binarios (iconos, logo y los WAV del motor PicaSnd) se sirven
// desde https://picaboricua.com/ — archivos idénticos, con CORS abierto —
// y se cachean bajo las URLs locales para que el juego suene y se vea
// completo también sin conexión. La caché es propia de este origen.
const CACHE_NAME = "pica-escena-prototipo-v5";
const PROD = "https://picaboricua.com/";
const LOCAL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest"
];
const PROD_ASSETS = [
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "logo.webp",
  "sonidos/manigueta.wav",
  "sonidos/tac.wav",
  "sonidos/moneda.wav",
  "sonidos/toc.wav",
  "sonidos/victoria.wav",
  "sonidos/derrota.wav"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS);
      // Cada binario de producción se guarda bajo SU URL local: el motor
      // pide "sonidos/tac.wav" y la caché responde sin tocar la red.
      for (const path of PROD_ASSETS) {
        try {
          const resp = await fetch(PROD + path);
          if (resp && resp.ok) {
            await cache.put(new URL(path, self.registration.scope).toString(), resp);
          }
        } catch (e) { /* sin red en la instalación: se servirá al vuelo */ }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && new URL(request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => {
        // Sin caché ni red: si es un binario conocido, se pide a producción.
        const url = new URL(request.url);
        const rel = url.pathname.split("/").slice(-2).join("/");
        const hit = PROD_ASSETS.find((p) => url.pathname.endsWith("/" + p) || rel === p);
        if (hit) return fetch(PROD + hit);
        if (request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      });
    })
  );
});
