// Pica Boricua — PROTOTIPO DE ESCENA v2 · service worker de la copia de prueba.
// La caché v11 fuerza el refresco tras el MODO COMPACTO: en el
// horizontal aplastado (landscape con alto útil < 340 px, el Safari
// con las barras visibles) la pintura se escala al alto disponible
// a la izquierda y los mismos controles de la caseta se mudan a
// una columna de madera a la derecha — jugable completo en ese
// tamaño. La v10 había forzado el refresco tras la corrección de PANTALLA
// COMPLETA: en portrait la vista girada entra automática al abrir y
// llena el viewport, sin puerta de por medio (la puerta queda como
// «vista normal»). La v9 había forzado otro refresco tras la
// INTEGRACIÓN a la escena:
// desaparece el panel lateral y todos los controles viven dentro de
// la caseta (letreros de madera, fichas de dominó, placa de correr,
// pizarrita del saldo y cuadernito). La v8 había forzado otro
// refresco tras la corrección de cuarta/bajando
// (el globo se re-anuncia al cambiar de pestaña y el bloque Bajando se
// ancla hacia el centro del tablero). La v7 ya había forzado otro
// refresco tras la corrección de orientación v6:
// las NAVEGACIONES pasan a network-first (la página siempre se pide a
// la red primero; la caché solo responde sin conexión), para que
// ninguna copia vieja del index se sirva habiendo red. Los assets
// siguen cache-first. La escena, el caballito y la imagen de la puerta
// son archivos .webp separados del repo, cacheados por su lado.
// Los binarios que el repo no trae (iconos, logo y los WAV del motor
// PicaSnd) se sirven desde https://picaboricua.com/ — archivos
// idénticos, con CORS abierto — y se cachean bajo las URLs locales
// para que el juego suene completo también sin conexión. La caché es
// propia de este origen.
const CACHE_NAME = "pica-escena-prototipo-v11";
const PROD = "https://picaboricua.com/";
const LOCAL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./escena.webp",
  "./caballo.webp",
  "./puerta.webp"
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
  // Navegaciones: NETWORK-FIRST. La página se pide siempre a la red
  // primero y la respuesta fresca refresca la caché; la copia cacheada
  // solo se sirve cuando no hay conexión. Ninguna copia vieja del
  // index puede servirse habiendo red.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.status === 200 && new URL(request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request, { ignoreSearch: true })
        .then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }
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
