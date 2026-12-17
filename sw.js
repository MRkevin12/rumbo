// sw.js — Service worker: hace que Rumbo funcione SIN INTERNET.
//
// La primera vez guarda una copia de los archivos en el teléfono y después responde con esa copia.
// Cada versión se descarga completa antes de usarse: nunca se mezclan archivos viejos con nuevos.
//
// IMPORTANTE: cada vez que publiques cambios, sube VERSION (y VERSION_APP en js/version.js).
// Si agregas archivos, súmalos a ARCHIVOS. «node pruebas/pruebas.mjs» avisa si se te olvida.

const VERSION = "rumbo-v1";

const ARCHIVOS = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/estilos.css",
    "./fuentes/dotgothic16.woff2",
    "./js/actualizacion.js",
    "./js/app.js",
    "./js/charla.js",
    "./js/contenido.js",
    "./js/datos.js",
    "./js/ejercicios.js",
    "./js/fechas.js",
    "./js/grabadora.js",
    "./js/iconos.js",
    "./js/practica.js",
    "./js/reparto.js",
    "./js/repaso.js",
    "./js/sellos.js",
    "./js/sesion.js",
    "./js/sonido.js",
    "./js/ui.js",
    "./js/version.js",
    "./js/voz.js",
    "./iconos/icono-192.png",
    "./iconos/icono-512.png",
    "./iconos/icono-maskable-512.png",
];

self.addEventListener("install", (e) => {
    // cache: "reload" = pedir siempre a internet, sin usar la caché del navegador.
    e.waitUntil(caches.open(VERSION).then((c) =>
        c.addAll(ARCHIVOS.map((url) => new Request(url, { cache: "reload" })))));
    self.skipWaiting();
});

self.addEventListener("activate", (e) => {
    // Borra solo las versiones viejas de Rumbo (Vida RPG y Brote viven en el mismo dominio).
    e.waitUntil(
        caches.keys()
            .then((nombres) => Promise.all(nombres.filter((n) => n.startsWith("rumbo-v") && n !== VERSION).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (e) => {
    if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith((async () => {
        const guardado = await (await caches.open(VERSION)).match(e.request, { ignoreSearch: true });
        if (guardado) return guardado;
        return fetch(e.request).catch(() => new Response("Sin conexión", { status: 503 }));
    })());
});
