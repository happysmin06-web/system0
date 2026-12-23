/* 시스템 오프라인 캐시: 화면은 네트워크 우선(서버에 매번 새 버전 확인), 끊기면 저장본. 기록은 여기 저장하지 않는다. */
const V = 'system-v12.0.1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/o-32.png', './icons/o-180.png', './icons/o-192.png', './icons/o-512.png', './icons/o-maskable-512.png', './icons/hero.webp'];
const FONTS = 'fonts-v1';
/* 배경 그림: 앱 버전이 올라가도 다시 받지 않게 따로 둔다. 그림을 바꾸면 이 이름의 숫자를 올린다 */
const BG = 'bg-v1';
const WALLS = ['space', 'aurora', 'cloud', 'dusk'].map(n => './bg/' + n + '.webp');

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(V).then(c => c.addAll(SHELL)),
    caches.open(BG).then(c => Promise.all(WALLS.map(u => c.match(u).then(m => m || c.add(u))))).catch(() => {})
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => (k.startsWith('system-v') && k !== V) || (k.startsWith('bg-') && k !== BG)).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    /* 새로 맡은 판을 열려 있는 화면에 알린다. 화면이 옛 판이면 다시 들어왔을 때 스스로 새로 연다 */
    .then(() => self.clients.matchAll()).then(cs => cs.forEach(c => c.postMessage({ v: V }))));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put('./index.html', cp)); }
      return res;
    }).catch(() => caches.open(V).then(c => c.match('./index.html')).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (u.origin === location.origin) {
    const N = u.pathname.includes('/bg/') ? BG : V;
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(N).then(c => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  if (/(^|\.)fonts\.googleapis\.com$|(^|\.)fonts\.gstatic\.com$|(^|\.)cdn\.jsdelivr\.net$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});
