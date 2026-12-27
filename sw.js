// 断网也要打得开。改了 index.html 就把 V 加一，否则旧壳子会一直留着。
const V = 'wb-v19';
const SHELL = ['./', './index.html', './manifest.json', './fonts/manrope-latin.woff2', './icons/favicon-32.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if(r.method !== 'GET') return;
  const url = new URL(r.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);

  // 字体不会变，缓存优先；页面要能更新，网络优先，断网再回缓存
  if(isFont){
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
      const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); return res;
    }).catch(() => hit)));
    return;
  }
  if(url.origin !== location.origin) return;

  e.respondWith(fetch(r).then(res => {
    const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); return res;
  }).catch(() => caches.match(r).then(hit => hit || caches.match('./index.html'))));
});
