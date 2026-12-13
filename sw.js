/* Independent from orders, chats, API responses and the catalogue shell. */
const CACHE = 'flower-product-images-v1';
const OFFLINE_CACHE = 'flower-pwa-offline-20261210-notifications';
const OFFLINE_URL = new URL('./offline.html', self.registration.scope).href;
const allowedByClient = new Map();
const diagnosticClients = new Set();
const pending = new Map();
const recovering = new Map();
const primeQueue = new Set();
const priming = new Set();
let primePromise = null;

const FLOWER_PUSH_SEASON='flowers-2026-2027';
const isPushOrderId=id=>typeof id==='string'&&/^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/.test(id);
const FLOWER_BADGE_URL=new URL('./__flower_catalog_badge__',self.registration.scope).href;
let flowerBadgePending=Promise.resolve();

function updateFlowerBadge(count,tag) {
  if(typeof self.navigator?.setAppBadge!=='function')return Promise.resolve();
  flowerBadgePending=flowerBadgePending.then(async()=>{
    const cache=await caches.open(OFFLINE_CACHE);
    const previous=await (await cache.match(FLOWER_BADGE_URL))?.json().catch(()=>null);
    const oldCount=Math.max(0,Number(previous?.count)||0);
    const tags=Array.isArray(previous?.tags)?previous.tags:[];
    if(tag&&tags.includes(tag))return;
    const value=Math.min(999,tag?oldCount+1:count);
    if(tag)tags.push(tag);
    if(value!==oldCount||tag){
      await cache.put(FLOWER_BADGE_URL,new Response(JSON.stringify({count:value,tags:tags.slice(-48)})));
    }
    if(value)await self.navigator.setAppBadge(value);
    else await self.navigator.clearAppBadge?.();
  }).catch(()=>undefined);
  return flowerBadgePending;
}

self.addEventListener('push', event=>{
  let payload;
  try{payload=event.data?.json();}catch{return;}
  if(payload?.channel!=='flowers'||payload.seasonId!==FLOWER_PUSH_SEASON||
     payload.kind!=='customer-chat'||!isPushOrderId(payload.orderId)||
     typeof payload.tag!=='string'||!payload.tag.startsWith('flowers:'))return;
  const notification=self.registration.showNotification(String(payload.title||'Каталог Цветов'),{
    body:String(payload.body||'В заказе есть обновление.'),
    icon:new URL('./flower/pwa-icon-192.png',self.registration.scope).href,
    tag:payload.tag,renotify:false,data:{orderId:payload.orderId},
  });
  event.waitUntil(Promise.all([notification,updateFlowerBadge(0,payload.tag)]));
});
self.addEventListener('notificationclick',event=>{
  const id=event.notification.data?.orderId;
  if(!isPushOrderId(id))return;
  event.notification.close();
  const url=new URL(self.registration.scope);
  url.searchParams.set('chat',id);
  event.waitUntil((async()=>{
    const indexPath=new URL('index.html',url).pathname;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true}).catch(()=>[]);
    const catalog=windows.find(client=>{
      const current=new URL(client.url);
      return current.origin===url.origin&&(current.pathname===url.pathname||current.pathname===indexPath);
    });
    const target=typeof catalog?.navigate==='function' ? await catalog.navigate(url.href).catch(()=>null) : null;
    if(target)await target.focus().catch(()=>undefined);
    else await self.clients.openWindow(url.href);
  })());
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

function managedPhoto(value) {
  const url = new URL(value);
  return url.origin === 'https://server-flower.duckdns.org' &&
    /^\/api\/files\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname) && !url.searchParams.has('token');
}

function verifiedPhoto(response) {
  return response.type !== 'opaque' && response.status === 200 &&
    response.headers.get('content-type')?.startsWith('image/');
}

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

// A cache hit or completed cache.put is different from a successful HTTP fetch.
async function cachePhoto(request, mayStore, forceRefresh = false) {
  const url = request.url;
  // Ordinary requests join an in-progress repair rather than racing an older cache entry.
  const joinRepair = async () => {
    const result = await recovering.get(url);
    return {response:result.response.clone(),stored:result.stored,source:'joined'};
  };
  if (!forceRefresh && recovering.has(url)) return joinRepair();
  let cache;
  try {
    cache = await caches.open(CACHE);
    const hit = forceRefresh ? null : await cache.match(request);
    if (!forceRefresh && recovering.has(url)) return joinRepair();
    if (hit && (verifiedPhoto(hit) || hit.type === 'opaque')) {
      // Keep old opaque entries usable offline. Only a tile error triggers repair.
      const saved = hit.type === 'opaque' ? {ok:false,reason:'unverified'} : {ok:true};
      return {response:hit, source:'hit', stored:Promise.resolve(saved)};
    }
  } catch { /* Storage is optional; the normal network path still works. */ }

  mayStore = mayStore && managedPhoto(url);
  if (!mayStore || !cache) return { response: await fetch(request), source: 'network', stored: Promise.resolve({ok:false,reason:mayStore?'storage':'not-allowed'}) };
  if (!forceRefresh && recovering.has(url)) return joinRepair();
  const joined = pending.has(url);
  if (!joined) {
    const task = (async () => {
      // PocketBase serves CORS headers. One GET lets us check the real status.
      const response = await fetch(new Request(url, {
        mode:'cors', credentials:'omit', cache:forceRefresh?'reload':'default',
      }));
      const stored = verifiedPhoto(response) ? cache.put(request, response.clone()).then(
        () => ({ok:true,at:Date.now()}),
        error => ({ok:false,reason:error?.name==='QuotaExceededError'?'quota':'storage'})
      ) : Promise.resolve({ok:false,reason:'response'});
      return { response, stored };
    })();
    pending.set(url, task);
    task.then(result => result.stored).finally(() => {
      if (pending.get(url) === task) pending.delete(url);
    }).catch(() => undefined);
  }
  const result = await pending.get(url);
  return { response: result.response.clone(), stored: result.stored, source: joined?'joined':'network' };
}

// A real tile error is evidence of a suspect entry, not proof of a corrupt file.
// Fetch afresh, bypass the HTTP cache and replace only after a cacheable response.
// In particular, do not delete healthy cache entries en masse.
async function repairPhoto(url) {
  const joined=recovering.has(url);
  if (!joined) {
    const task=(async()=>{
      const previous=pending.get(url);
      if (previous) {
        await previous.then(r=>r.stored).catch(()=>undefined);
        if (pending.get(url)===previous) pending.delete(url);
      }
      return cachePhoto(new Request(url,{mode:'no-cors',credentials:'omit',cache:'reload'}),true,true);
    })();
    recovering.set(url,task);
    task.then(r=>r.stored).finally(()=>{if(recovering.get(url)===task)recovering.delete(url);}).catch(()=>undefined);
  }
  const result=await recovering.get(url);
  return {response:result.response.clone(),stored:result.stored,source:joined?'joined':result.source};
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
  if (event.data?.type === 'flower-catalog-badge-sync') {
    if (Number.isSafeInteger(event.data.count) && event.data.count>=0)
      event.waitUntil(updateFlowerBadge(event.data.count));
    return;
  }
  if (event.data?.type === 'flower-product-photos' && Array.isArray(event.data.urls)) {
    const urls = [...new Set(event.data.urls.slice(0, 5000).map(publicPhoto).filter(url => url && managedPhoto(url)))];
    allowedByClient.set(client, new Set(urls));
    if (event.data.diagnostics) diagnosticClients.add(client); else diagnosticClients.delete(client);
    if (urls.length && event.data.warm === true) event.waitUntil(primePhotos(urls.slice(0, 24)));
    else if (urls.length && event.data.warm === 'all') event.waitUntil(primePhotos(urls.slice(0, 24))); // compatibility: never warm the whole catalogue
  } else if (event.data?.type === 'flower-photo-prefetch' && Array.isArray(event.data.urls) && event.ports[0]) {
    const port = event.ports[0];
    const urls = [...new Set(event.data.urls.slice(0,12).map(publicPhoto).filter(url => url && photoAllowed(client,url)))];
    const refresh=event.data.refresh===true;
    event.waitUntil((async () => {
      const results = await Promise.all(urls.map(async url => {
        try {
          const {response, stored, source} = refresh ? await repairPhoto(url) : await cachePhoto(new Request(url, {mode:'no-cors',credentials:'omit'}), true);
          void response.body?.cancel().catch(() => undefined);
          const saved = await stored;
          return {url,source,ok:saved.ok,reason:saved.reason,at:saved.at,opaque:response.type==='opaque'};
        } catch { return {url,ok:false,reason:'network'}; }
      }));
      port.postMessage({protocol:event.data.protocol===3?3:2,results,ready:results.filter(r=>r.ok).map(r=>r.url)});
      port.close();
    })());
  } else if (event.data?.type === 'flower-photo-invalid') {
    const url = publicPhoto(event.data.url);
    if (photoAllowed(client, url)) {
      event.waitUntil((async () => {
        const task=pending.get(url);
        if(task) await task.then(r=>r.stored).catch(()=>undefined);
        await (await caches.open(CACHE)).delete(url);
      })().catch(() => undefined));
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
  event.waitUntil(result.then(async ({stored,source,response}) => {
    const saved = await stored;
    if (diagnosticClients.has(event.clientId) && photoAllowed(event.clientId,request.url)) {
      const client = await self.clients.get(event.clientId);
      client?.postMessage({type:'flower-photo-observed',url:request.url,source,ok:saved.ok,at:saved.at,opaque:response.type==='opaque'});
    }
  }).catch(() => undefined));
});
