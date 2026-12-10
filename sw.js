/* Independent from orders, chats, API responses and the catalogue shell. */
const CACHE = 'flower-product-images-v1';
const OFFLINE_CACHE = 'flower-pwa-offline-20261210-notifications';
const OFFLINE_URL = new URL('./offline.html', self.registration.scope).href;
const allowedByClient = new Map();
const pending = new Map();
const primeQueue = new Set();
const priming = new Set();
let primePromise = null;

const FLOWER_PUSH_SEASON='flowers-2026-2027';
const isPushOrderId=id=>typeof id==='string'&&/^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/.test(id);
self.addEventListener('push', event=>{
  let payload;
  try{payload=event.data?.json();}catch{return;}
  if(payload?.channel!=='flowers'||payload.seasonId!==FLOWER_PUSH_SEASON||
     payload.kind!=='customer-chat'||!isPushOrderId(payload.orderId)||
     typeof payload.tag!=='string'||!payload.tag.startsWith('flowers:'))return;
  event.waitUntil(self.registration.showNotification(String(payload.title||'Каталог Цветов'),{
    body:String(payload.body||'В заказе есть обновление.'),
    icon:new URL('./flower/pwa-icon-192.png',self.registration.scope).href,
    tag:payload.tag,renotify:false,data:{orderId:payload.orderId},
  }));
});
self.addEventListener('notificationclick',event=>{
  const id=event.notification.data?.orderId;
  if(!isPushOrderId(id))return;
  event.notification.close();
  const url=new URL(self.registration.scope);
  url.searchParams.set('chat',id);
  event.waitUntil(self.clients.openWindow(url.href));
});

function publicPhoto(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin !== self.location.origin &&
      !url.username && !url.password && !url.searchParams.has('__vpn_test') ? url.href : '';
  } catch { return ''; }
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.add(new Request(OFFLINE_URL, {cache:'reload'}));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith('flower-pwa-offline-') && name !== OFFLINE_CACHE).map(name => caches.delete(name)));
  await self.clients.claim();
})()));

// Allow only configured thumbnail sizes for the exact published original URL.
function photoAllowed(clientId, value) {
  const allowed = allowedByClient.get(clientId);
  if (!allowed) return false;
  if (allowed.has(value)) return true;
  try {
    const url = new URL(value);
    if (url.origin !== 'https://server-flower.duckdns.org' ||
        !/^\/api\/files\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname) ||
        !['400x0', '800x0'].includes(url.searchParams.get('thumb'))) return false;
    url.searchParams.delete('thumb');
    return allowed.has(url.href);
  } catch { return false; }
}

async function cachePhoto(request, mayStore) {
  let cache;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(request);
    if (hit) return { response: hit, stored: Promise.resolve() };
  } catch { /* Storage is optional; the normal network path still works. */ }

  if (!mayStore || !cache) return { response: await fetch(request), stored: Promise.resolve() };
  const url = request.url;
  if (!pending.has(url)) {
    const task = (async () => {
      const response = await fetch(request, { credentials: 'omit' });
      const stored = response.type === 'opaque' ||
          (response.ok && response.headers.get('content-type')?.startsWith('image/'))
        ? Promise.resolve().then(() => cache.put(request, response.clone())).catch(() => undefined)
        : Promise.resolve();
      return { response, stored };
    })();
    pending.set(url, task);
    task.then(result => result.stored).finally(() => {
      if (pending.get(url) === task) pending.delete(url);
    }).catch(() => undefined);
  }
  const result = await pending.get(url);
  return { response: result.response.clone(), stored: result.stored };
}

function primePhotos(urls) {
  // One bounded queue even if the first-screen and full-list requests overlap.
  for (const url of urls) if (!priming.has(url)) primeQueue.add(url);
  const next = async () => {
    while (primeQueue.size) {
      const url = primeQueue.values().next().value;
      primeQueue.delete(url);
      priming.add(url);
      try { const result = await cachePhoto(new Request(url, { mode: 'no-cors', credentials: 'omit' }), true); void result.response.body?.cancel().catch(() => undefined); await result.stored; }
      catch { /* Unavailable images keep their normal placeholder. */ }
      finally { priming.delete(url); }
    }
  };
  if (!primePromise) primePromise = Promise.all([next(), next(), next()])
    .finally(() => { primePromise = null; });
  return primePromise;
}

self.addEventListener('message', event => {
  const client = event.source?.id;
  if (!client) return;
  if (event.data?.type === 'flower-product-photos' && Array.isArray(event.data.urls)) {
    const urls = [...new Set(event.data.urls.slice(0, 5000).map(publicPhoto).filter(Boolean))];
    allowedByClient.set(client, new Set(urls));
    if (urls.length && event.data.warm === true) event.waitUntil(primePhotos(urls.slice(0, 24)));
    else if (urls.length && event.data.warm === 'all') event.waitUntil(primePhotos(urls.slice(0, 24))); // compatibility: never warm the whole catalogue
  } else if (event.data?.type === 'flower-photo-prefetch' && Array.isArray(event.data.urls) && event.ports[0]) {
    const port = event.ports[0];
    const urls = [...new Set(event.data.urls.slice(0,4).map(publicPhoto).filter(url => url && photoAllowed(client,url)))];
    event.waitUntil((async () => {
      const ready = await Promise.all(urls.map(async url => {
        try {
          const {response, stored} = await cachePhoto(new Request(url, {mode:'no-cors',credentials:'omit'}), true);
          void response.body?.cancel().catch(() => undefined);
          await stored;
          // Opaque responses cannot be validated until used by an image element.
          return response.type === 'opaque' || response.ok ? url : null;
        } catch { return null; }
      }));
      port.postMessage({ready:ready.filter(Boolean)});
      port.close();
    })());
  } else if (event.data?.type === 'flower-photo-invalid') {
    const url = publicPhoto(event.data.url);
    if (photoAllowed(client, url)) {
      event.waitUntil(caches.open(CACHE).then(cache => cache.delete(url)).catch(() => undefined));
    }
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method === 'GET' && request.mode === 'navigate') {
    const url = new URL(request.url);
    const scope = new URL(self.registration.scope);
    const index = new URL('./index.html', scope);
    if (url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === index.pathname)) {
      event.respondWith(fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL, {cacheName: OFFLINE_CACHE});
        return cached || new Response('Нет подключения к интернету. Повторите попытку.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }));
      return;
    }
  }
  if (request.method !== 'GET' || request.destination !== 'image' ||
      request.mode !== 'no-cors' || !publicPhoto(request.url)) return;
  const result = cachePhoto(request, photoAllowed(event.clientId, request.url));
  event.respondWith(result.then(({response}) => response)
    .catch(() => new Response(null, { status: 504, statusText: 'Image unavailable' })));
  // Hold worker alive for the write, but never block the image response on it.
  event.waitUntil(result.then(({stored}) => stored).catch(() => undefined));
});
