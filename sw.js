/* Norsk Kjekt — service worker (offline)
   Estrategia:
   - precache del núcleo (HTML, CSS, JS, iconos e ilustraciones);
   - audio MP3: cache-first, se descarga una vez y funciona sin conexión;
   - navegación: red primero, con la app cacheada como respaldo offline.
   Sube CACHE_VERSION en cada despliegue para renovar los caches. */

const CACHE_VERSION = 'v99';
const CORE = `norsk-kjekt-core-${CACHE_VERSION}`;
const RUNTIME = `norsk-kjekt-runtime-${CACHE_VERSION}`;

const PRECACHE = [
  './',
  'index.html',
  'fa/',
  'en/',
  'es/',
  'noruego-para-espanoles/',
  'manifest.webmanifest',
  'assets/css/style.css',
  'assets/css/seo.css',
  'guias/',
  'noruego-desde-cero/',
  'alfabeto-noruego/',
  'vocabulario-noruego/',
  'historias-noruego/',
  'frases-basicas-noruego/',
  'noruego-para-camareros/',
  'ejercicios-noruego/',
  'bokmal-o-nynorsk/',
  'assets/js/grammar-practice.js',
  'assets/js/grammar-practice-extra.js',
  'assets/js/daily-phrases-1.js',
  'assets/js/daily-phrases-2.js',
  'assets/js/daily-phrases-3.js',
  'assets/js/daily-phrases-4.js',
  'assets/js/guide-i18n.js',
  'assets/js/org-i18n.js',
  'assets/js/season.js',
  'assets/js/app.js',
  'assets/js/robinson3d.js',
  'assets/vendor/three.module.min.js',
  'assets/img/robinson/01-familie.svg',
  'assets/img/robinson/02-drommen.svg',
  'assets/img/robinson/03-radet.svg',
  'assets/img/robinson/04-moren.svg',
  'assets/img/robinson/05-hull.svg',
  'assets/img/robinson/06-rolig-sjo.svg',
  'assets/img/robinson/07-stormen.svg',
  'assets/img/robinson/08-london.svg',
  'assets/img/robinson/ch2-01-angrep.svg',
  'assets/img/robinson/ch2-02-sale.svg',
  'assets/img/robinson/ch2-03-xury.svg',
  'assets/img/robinson/ch2-04-flukt.svg',
  'assets/img/robinson/ch2-05-kysten.svg',
  'assets/img/robinson/ch2-06-skipet.svg',
  'assets/img/robinson/ch2-07-kaptein.svg',
  'assets/img/robinson/ch2-08-brasil.svg',
  'assets/img/robinson/ch3-01-brasil.svg',
  'assets/img/robinson/ch3-02-rydde.svg',
  'assets/img/robinson/ch3-03-sukkerrør.svg',
  'assets/img/robinson/ch3-04-rik.svg',
  'assets/img/robinson/ch3-05-tilbud.svg',
  'assets/img/robinson/ch3-06-avreise.svg',
  'assets/img/robinson/ch3-07-rolig-sjo.svg',
  'assets/img/robinson/ch3-08-storm.svg',
  'assets/img/robinson/ch5-06-kalender.svg',
  'assets/js/consent.js',
  'assets/js/data.js',
  'assets/js/lang.js',
  'assets/js/content-en.js',
  'assets/js/content-fa.js',
  'assets/js/tts.js',
  'assets/js/audio-manifest.js',
  'assets/img/og.png',
  'assets/img/icons/icon-192.png',
  'assets/img/icons/icon-512.png',
  'assets/img/icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CORE && k !== RUNTIME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  /* Navegación: red primero, respaldo cacheado (SPA, index.html sirve todo). */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CORE).then((c) => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('index.html')))
    );
    return;
  }

  /* JS, CSS y manifest: red primero para que los cambios se vean al instante,
     con la copia cacheada como red de seguridad offline. */
  if (/\.(?:js|css|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CORE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }))
    );
    return;
  }

  /* Audio: cache-first (los nombres llevan hash, son inmutables). */
  if (url.pathname.includes('/assets/audio/')) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(request, copy));
        }
        return res;
      }))
    );
    return;
  }

  /* Resto same-origin: cache con actualización en segundo plano. */
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      const fetching = fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || fetching;
    })
  );
});
