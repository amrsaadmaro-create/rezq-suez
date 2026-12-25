// كاش التطبيق: القشرة (HTML/CSS/JS/الأيقونات) و jobs.json بيتخزّنوا عشان التطبيق
// يفتح بسرعة ويفتح أوفلاين لو النت قطع.
//
// - الملفات الثابتة (JS/CSS/الأيقونات/jobs.json): cache-first مع تحديث في الخلفية
//   (بنعرض اللي عندنا على طول، وبنحدّث النسخة المخزّنة بهدوء).
// - صفحة التطبيق (HTML): الشبكة الأول وبـ no-store عشان أي نشر جديد يوصل على طول،
//   والكاش بس لو مفيش نت. لو خزّنّا الصفحة cache-first كان ممكن حد يفضل على نسخة
//   قديمة لحد ما يعمل ريلود بنفسه.
// النسخة (__BUILD__) بتتغيّر مع كل نشر، فالكاش القديم بيتمسح.
const BUILD = '1798190680439';
const CACHE = 'rezq-' + BUILD;

// اللي بيتخزّن أول ما التطبيق يتثبّت: القشرة والأيقونات وملف الوظايف.
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './jobs.json',
  './build.json',
  './icon-48.png',
  './icon-96.png',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './favicon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isPage(request, url) {
  return request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
}

// cache-first + تحديث في الخلفية: الرد من الكاش فورًا، والنسخة الجديدة بتتخزّن
// للفتحة الجاية. لو مفيش في الكاش بنجيب من الشبكة ونخزّن.
function cacheFirst(request) {
  return caches.open(CACHE).then((cache) =>
    cache.match(request).then((hit) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
          return response;
        })
        .catch(() => null);
      return hit || network.then((response) => response || Response.error());
    }),
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isPage(request, url)) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('./index.html'))),
    );
    return;
  }

  // jobs.json وكل ملفات القشرة: من الكاش على طول، والتحديث في الخلفية.
  event.respondWith(cacheFirst(request));
});
