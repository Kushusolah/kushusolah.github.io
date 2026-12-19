// Kushū' Service Worker — offline-first caching for GitHub Pages.
const CACHE = 'kushu-v4';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/boot.js',
  './js/app.js',
  './js/content.js',
  './js/i18n.js',
  './js/pwa.js',
  './js/store.js',
  './js/ui.js',
  './js/views/about.js',
  './js/views/home.js',
  './js/views/juz.js',
  './js/views/learn.js',
  './js/views/settings.js',
  './js/views/shared.js',
  './js/views/solat.js',
  './js/views/stage.js',
  './js/views/surah.js',
  './assets/fonts/NotoNaskhArabic-Regular.ttf',
  './assets/fonts/NotoNaskhArabic-Bold.ttf',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './content/translations/ms.json',
  './content/translations/en.json',
  './content/solat/sequence.json',
  './content/solat/niat.json',
  './content/solat/takbiratul-ihram.json',
  './content/solat/doa-iftitah.json',
  './content/solat/taawwudh.json',
  './content/solat/basmalah.json',
  './content/solat/al-fatihah.json',
  './content/solat/bacaan-surah.json',
  './content/solat/rukuk.json',
  './content/solat/zikir-rukuk.json',
  './content/solat/iktidal.json',
  './content/solat/zikir-iktidal.json',
  './content/solat/sujud.json',
  './content/solat/zikir-sujud.json',
  './content/solat/duduk-antara-dua-sujud.json',
  './content/solat/sujud-kedua.json',
  './content/solat/tasyahhud-awal.json',
  './content/solat/tasyahhud-akhir.json',
  './content/solat/selawat-ibrahimiyyah.json',
  './content/solat/doa-sebelum-salam.json',
  './content/solat/salam.json',
  './content/solat/zikir-selepas-solat.json',
  './content/quran/surah-index.json',
  './content/quran/juz-amma/al-ikhlas.json',
  './content/quran/juz-amma/al-falaq.json',
  './content/quran/juz-amma/an-nas.json',
  './content/quran/juz-amma/al-kafirun.json',
  './content/quran/juz-amma/al-kawthar.json',
  './content/quran/juz-amma/al-asr.json',
  './content/quran/juz-amma/an-nasr.json',
  './content/quran/juz-amma/al-maun.json',
  './content/quran/juz-amma/quraysh.json',
  './content/quran/juz-amma/al-fil.json',
  './content/hadith/surah-occasions.json',
];

async function precacheAll() {
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE);
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAll().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kushu-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.source) return;
  if (event.data && event.data.type === 'refresh-cache') {
    event.waitUntil(precacheAll());
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first with background refresh for same-origin assets & content.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copy)).catch(() => {});
        }
        return res;
      }).catch(async () => {
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return (await caches.match('./index.html')) || (await caches.match('./')) || new Response('Offline', { status: 503, statusText: 'Offline' });
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });

      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return network;
    })
  );
});
