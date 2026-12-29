/* Independent from orders, chats, API responses and the catalogue shell. */
const CACHE = 'flower-product-images-v1';
const OFFLINE_CACHE = 'flower-pwa-offline-20261210-notifications';
const OFFLINE_URL = new URL('./offline.html', self.registration.scope).href;
const allowedByClient = new Map();
const diagnosticClients = new Set();

/* Botanical Adaptive Photo Flow 1.1. Only photo admissions use this state. */
const FLOW_KEY = new URL('./__flower_photo_flow_v11__', self.registration.scope).href;
const FLOW_STEPS = [2,4,8,12];
const FLOW_WINDOW = 10000;
const FLOW_MAX_WAVES = 3;
let flowState = {until:0,waves:0,terminal:false,updated:0};
let flowRestored=false;
let flowLoad, flowSave = Promise.resolve(), flowActive=0, legacyWait;
const flowClients=new Set(), flowAttempts=new Set(), flowRejected=new Map();
const flowCounts={http429:0,repeats:{background:0,recovery:0,thumbnail:0,original:0},deferredRecovery:0};

function startupRetryAt(response,now) {
  const raw=String(response.headers.get('Retry-After')??'').trim();
  const date=/^\d+$/.test(raw)?now+Number(raw)*1000:Date.parse(raw);
  return Number.isFinite(date)?Math.max(now+100,date):now+10000;
}
function retryAfterMs(value, now=Date.now()) {
  const raw=String(value??'').trim();
  if (/^\d+$/.test(raw)) return Math.max(100, Math.min(300000,Number(raw)*1000));
  const until=/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(raw)?Date.parse(raw):NaN;
  return Number.isFinite(until) ? Math.max(100,Math.min(300000,until-now)) : FLOW_WINDOW;
}
function restorePhotoFlow() {
  return flowLoad ||= (async()=>{
    try {
      const cache=await caches.open(OFFLINE_CACHE);
      const value=await (await cache.match(FLOW_KEY))?.json();
      if(value&&Number.isFinite(value.until)&&Number.isFinite(value.updated)&&
         Number.isInteger(value.waves)&&value.waves>=0&&value.waves<=FLOW_MAX_WAVES&&
         typeof value.terminal==='boolean'&&Date.now()-value.updated<600000) flowState=value;
    } catch { /* Optional local persistence. */ }
    finally { flowRestored=true; }
  })();
}
function persistPhotoFlow() {
  const saved=JSON.stringify(flowState);
  flowSave=flowSave.catch(()=>{}).then(async()=>{
    const cache=await caches.open(OFFLINE_CACHE);
    await cache.put(FLOW_KEY,new Response(saved,{headers:{'Content-Type':'application/json'}}));
  }).catch(()=>{});
  return flowSave;
}
function flowView(now=Date.now()) {
  const remainingMs=Math.max(0,flowState.until-now);
  const step=Math.min(FLOW_STEPS.length-1,Math.max(0,Math.floor((now-flowState.until)/400)));
  const limit=!flowState.until?12:FLOW_STEPS[step];
  return {until:flowState.until,waves:flowState.waves,terminal:flowState.terminal,remainingMs,limit,inFlight:flowActive,updated:flowState.updated,...flowCounts};
}
function flowNotice() {
  if(typeof self.clients?.get!=='function')return Promise.resolve();
  return Promise.all([...flowClients].map(async id=>{
    const client=await self.clients.get(id);
    if(client)client.postMessage({type:'flower-photo-flow',flow:flowView()});
    else flowClients.delete(id);
  })).catch(()=>{});
}
function flowPhotoKind(url) {
  const u=new URL(url);
  return u.searchParams.get('thumb')==='800x0'||/(?:^|[_-])800(?:[_\-.]|$)/.test(u.pathname) ? 'original' : 'thumbnail';
}
function flowFamily(url) {
  return new URL(url).pathname.replace(/\/[^/]+$/,'');
}
function flowTrack(url,lane) {
  const key=lane+' '+url;
  if(flowAttempts.has(key))flowCounts.repeats[lane]++;
  else if(flowAttempts.size<12000)flowAttempts.add(key);
}
function rejectPhotoRate(url,response,now) {
  const prior=flowState;
  const header=response.headers.get('Retry-After');
  const next=now+retryAfterMs(header,now);
  const waves=now<prior.until ? prior.waves : now-prior.until>30000 ? 1 : Math.min(FLOW_MAX_WAVES,prior.waves+1);
  const terminal=prior.terminal||waves>=FLOW_MAX_WAVES;
  if(!prior.terminal&&(now>=prior.until||next>prior.until+250||terminal!==prior.terminal)){
    flowState={until:Math.max(prior.until,next),waves,terminal,updated:now};
    void persistPhotoFlow();
    void flowNotice();
  }
  if(flowRejected.size>=4096)for(const [key,until] of flowRejected)if(until<=now)flowRejected.delete(key);
  if(flowRejected.size<4096){
    const rejectedUntil=flowState.terminal?Math.max(next,flowState.until):flowState.until;
    flowRejected.set(url,rejectedUntil);
    if(flowPhotoKind(url)==='thumbnail')flowRejected.set(flowFamily(url),rejectedUntil);
  }
  flowCounts.http429++;
  return {ok:false,reason:'rate',httpStatus:429,retryAfter:header,retryAt:flowState.until,deferred:false};
}
function deferPhoto(lane,now,foregroundURL='') {
  if(!flowState.until&&!flowState.terminal)return null;
  const view=flowView(now);
  if(foregroundURL){
    if((flowRejected.get(foregroundURL)||0)<=now &&
       (flowPhotoKind(foregroundURL)!=='original'||(flowRejected.get(flowFamily(foregroundURL))||0)<=now))return null;
  }else if(!view.terminal&&view.remainingMs===0&&
           (view.limit===12||flowActive<view.limit))return null;
  if(lane==='recovery')flowCounts.deferredRecovery++;
  // HTTP 503 is local here. A synthetic refusal is never presented as upstream 429.
  return {response:new Response(null,{status:503}),source:'deferred',
    stored:Promise.resolve({ok:false,reason:'deferred',deferred:true,
      retryAt:Math.max(view.until,now+120),terminal:view.terminal})};
}
function waitLegacyPhoto(until) {
  const ms=until-Date.now();
  if(ms<=0||ms>15000)return Promise.resolve(false);
  if(!legacyWait)legacyWait=new Promise(resolve=>{
    setTimeout(()=>{legacyWait=null;resolve(true);},ms);
  });
  return legacyWait;
}
function resumePhotoFlow() {
  const now=Date.now();
  if(!flowState.terminal||now<flowState.until+10000)return Promise.resolve();
  flowState={until:0,waves:0,terminal:false,updated:now};
  return Promise.all([persistPhotoFlow(),flowNotice()]);
}


const pending = new Map();
const promoteBackgroundPhoto = new Map();
let backgroundPhotoHeaders = Promise.resolve();
const startupPhotoHandoffs = new Set();
const recovering = new Map();
const primeQueue = new Set();
const priming = new Set();
let primePromise = null;

const FLOWER_PUSH_SEASON='flowers-2026-2027';
const isPushOrderId=id=>typeof id==='string'&&/^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/.test(id);
const FLOWER_BADGE_URL=new URL('./__flower_catalog_badge__',self.registration.scope).href;
let flowerBadgePending=Promise.resolve();

function updateFlowerBadge(count,tag,accounted,key,readIds) {
  if(typeof self.navigator?.setAppBadge!=='function')return Promise.resolve();
  flowerBadgePending=flowerBadgePending.then(async()=>{
    const cache=await caches.open(OFFLINE_CACHE);
    const previous=await (await cache.match(FLOWER_BADGE_URL))?.json().catch(()=>null);
    const oldCount=Math.max(0,Number(previous?.count)||0);
    const tags=Array.isArray(previous?.tags)?previous.tags:[];
    const read=Array.isArray(readIds)?readIds.slice(-350):previous?.read||[];
    const known=Array.isArray(accounted)?accounted.slice(-350):previous?.accounted||[];
    if(tag&&(tags.includes(tag)||(key&&known.includes(key))))return;
    const value=Math.min(999,tag?oldCount+1:count);
    if(tag)tags.push(tag);
    if(value!==oldCount||tag||Array.isArray(accounted)){
      await cache.put(FLOWER_BADGE_URL,new Response(JSON.stringify({count:value,tags:tags.slice(-48),accounted:known,read})));
    }
    if(value)await self.navigator.setAppBadge(value);
    else await self.navigator.clearAppBadge?.();
  }).catch(()=>undefined);
  return flowerBadgePending;
}

let flowerPushQueue=Promise.resolve();
function queueFlowerPush(tag,show,key){
  const task=flowerPushQueue.then(async()=>{
    const url=FLOWER_BADGE_URL+'-shown';
    const cache=typeof caches==='undefined'?null:await caches.open(OFFLINE_CACHE).catch(()=>null);
    const saved=await cache?.match(url).then(r=>r?.json()).catch(()=>null);
    const tags=Array.isArray(saved)?saved:[];
    if(tags.includes(tag))return;
    if(key&&cache){
      await flowerBadgePending;
      const badge=await cache.match(FLOWER_BADGE_URL).then(r=>r?.json()).catch(()=>null);
      if(badge?.read?.includes(key))return;
    }
    await show();
    await Promise.all([updateFlowerBadge(0,tag,null,key),
      cache?.put(url,new Response(JSON.stringify([...tags.slice(-511),tag]))).catch(()=>{})]);
  });
  flowerPushQueue=task.catch(()=>{});
  return task;
}

self.addEventListener('push', event=>{
  let payload;
  try{payload=event.data?.json();}catch{return;}
  if(payload?.channel!=='flowers'||payload.seasonId!==FLOWER_PUSH_SEASON||
     payload.kind!=='customer-chat'||!isPushOrderId(payload.orderId)||
     typeof payload.tag!=='string'||!payload.tag.startsWith('flowers:'))return;
  event.waitUntil(queueFlowerPush(payload.tag,()=>self.registration.showNotification(String(payload.title||'Каталог Цветов'),{
    body:String(payload.body||'В заказе есть обновление.'),
    icon:new URL('./flower/pwa-icon-192.png',self.registration.scope).href,
    tag:payload.tag,renotify:false,data:{orderId:payload.orderId},
  }),payload.messageId&&payload.orderId+':'+payload.messageId));
});
// Botanical notification navigation v1: negotiate before committing, so a late
// reply from a suspended/old page cannot also trigger a second navigation.
function routeFlowerNotification(client,orderId) {
  if(typeof MessageChannel!=='function'||typeof client?.postMessage!=='function')return Promise.resolve(false);
  return new Promise(resolve=>{
    const channel=new MessageChannel(),port=channel.port1;
    let decided=false;
    const finish=accepted=>{
      if(decided)return;
      decided=true;clearTimeout(timer);
      if(accepted){
        try{port.postMessage({type:'flower-notification-open',version:1,orderId});}
        catch{accepted=false;}
      }
      port.close();resolve(accepted);
    };
    const timer=setTimeout(()=>finish(false),1800);
    port.onmessage=event=>finish(event.data?.type==='flower-notification-ready'&&
      event.data.version===1&&event.data.orderId===orderId);
    try{client.postMessage({type:'flower-notification-prepare',version:1,orderId},[channel.port2]);}
    catch{channel.port2.close();finish(false);}
  });
}
self.addEventListener('notificationclick',event=>{
  const id=event.notification.data?.orderId;
  if(!isPushOrderId(id))return;
  event.notification.close();
  const url=new URL(self.registration.scope);
  url.searchParams.set('chat',id);
  event.waitUntil((async()=>{
    const indexPath=new URL('index.html',url).pathname;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true}).catch(()=>[]);
    const candidates=windows.filter(client=>{
      const current=new URL(client.url);
      return current.origin===url.origin&&(current.pathname===url.pathname||current.pathname===indexPath);
    });
    // Prefer the foreground catalogue when there is more than one instance.
    // matchAll order already preserves focus recency among equivalent windows.
    const catalog=candidates.find(client=>client.focused)||
      candidates.find(client=>client.visibilityState==='visible')||candidates[0];
    if(catalog){
      const focused=typeof catalog.focus==='function'?await catalog.focus().catch(()=>null):null;
      if(await routeFlowerNotification(focused||catalog,id))return;
      // No new-protocol acknowledgement: use the existing URL deep link for
      // an older build, an uncontrolled/suspended page, or a failed channel.
      // The prepare message cannot open a chat by itself.
      const target=typeof catalog.navigate==='function' ? await catalog.navigate(url.href).catch(()=>null) : null;
      if(target){await target.focus().catch(()=>undefined);return;}
    }
    await self.clients.openWindow(url.href);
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

// Negative cache entries are public-photo metadata, not image bodies.
// Both the page and Worker consult the same key before any retry.
function startupPhotoCooldown(hit, now=Date.now()) {
  const until=hit?.status===429 ? Number(hit.headers.get('X-Flower-Photo-Retry-At')) : 0;
  if(!Number.isFinite(until) || until<=now) return null;
  return {response:new Response(null,{status:503}),source:'deferred',
    stored:Promise.resolve({ok:false,reason:'deferred',deferred:true,retryAt:until})};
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
/* Startup pages and this worker share a lock only for the same public photo URL.
   Response delivery is independent from the asynchronous persistent write. */
async function cachePhoto(request, mayStore, forceRefresh = false, channel='thumbnail', pacedHeaders=false) {
  if (!self.navigator?.locks?.request || !managedPhoto(request.url) ||
      (!startupPhotoHandoffs.has(request.url) && (mayStore || (channel!=='thumbnail' && channel!=='original'))))
    return cachePhotoUnlocked(request,mayStore,forceRefresh,channel,pacedHeaders);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),8000);
  let settled = false;
  return new Promise((resolve,reject) => {
    self.navigator.locks.request('flower-photo-startup:' + request.url,{signal:controller.signal},async () => {
      clearTimeout(timer);
      // Joining an already scheduled repair must release this startup lock first.
      if (!forceRefresh && recovering.has(request.url)) {
        settled = true; resolve(cachePhotoUnlocked(request,mayStore,false,channel,pacedHeaders)); return;
      }
      const result = await cachePhotoUnlocked(request,mayStore,forceRefresh,channel,pacedHeaders);
      settled = true; resolve(result);
      const saved=await result.stored;
      if(saved.ok || (!saved.deferred && saved.httpStatus!==429)) startupPhotoHandoffs.delete(request.url);
    }).catch(error => {
      clearTimeout(timer);
      if (!settled) {
        // Bounded acquisition: normal photo loading survives a suspended peer.
        resolve({response:new Response(null,{status:503}),source:'deferred',
          stored:Promise.resolve({ok:false,reason:'deferred',deferred:true,retryAt:Date.now()+250})});
      }
    });
  });
}

async function cachePhotoUnlocked(request, mayStore, forceRefresh = false, channel='thumbnail', pacedHeaders=false) {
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
    const hit = await cache.match(request);
    const cooldown = startupPhotoCooldown(hit);
    if (cooldown) return cooldown;
    if (!forceRefresh && recovering.has(url)) return joinRepair();
    if (!forceRefresh && hit && (verifiedPhoto(hit) || hit.type === 'opaque') ) {
      // Keep old opaque entries usable offline. Only a tile error triggers repair.
      const saved = hit.type === 'opaque' ? {ok:false,reason:'unverified'} : {ok:true};
      return {response:hit, source:'hit', stored:Promise.resolve(saved)};
    }
  } catch { /* Storage is optional; the normal network path still works. */ }

  mayStore = mayStore && managedPhoto(url);
  if (!mayStore || !cache) return { response: await fetch(request), source: 'network', stored: Promise.resolve({ok:false,reason:mayStore?'storage':'not-allowed'}) };
  if (!forceRefresh && recovering.has(url)) return joinRepair();
  if(!flowRestored)await restorePhotoFlow();
  if (!forceRefresh && recovering.has(url)) return joinRepair();
  const joined = pending.has(url);
  const foreground = channel === 'thumbnail' || channel === 'original';
  if (joined && foreground) promoteBackgroundPhoto.get(url)?.(channel);
  if (!joined) {
    let counted = false;
    const task = (async () => {
      let lane = channel;
      let releaseHeaders;
      if (pacedHeaders && !foreground) {
        // Observe the previous status before issuing another background GET.
        // Bodies and CacheStorage writes can still finish concurrently.
        const previousHeaders = backgroundPhotoHeaders;
        const headers = new Promise(resolve => { releaseHeaders = resolve; });
        backgroundPhotoHeaders = previousHeaders.then(() => headers);
        if (forceRefresh) {
          await previousHeaders;
        } else {
          const promoted = new Promise(resolve => { promoteBackgroundPhoto.set(url, resolve); });
          lane = await Promise.race([previousHeaders.then(() => channel), promoted]);
          promoteBackgroundPhoto.delete(url);
          // A newly visible tile can skip the wait without sending a second GET.
          if (lane !== channel) releaseHeaders();
        }
      }
      const visible = lane === 'thumbnail' || lane === 'original';
      try {
        const held = deferPhoto(lane, Date.now(), visible ? url : '');
        if (held) return held;
        if (!visible) { flowActive++; counted = true; }
        if (diagnosticClients.size) flowTrack(url,lane);

        // Bound the time spent waiting for headers so a stalled background
        // request cannot hold the entire queue. Visible loads keep their path.
        const abort = pacedHeaders && !visible && typeof AbortController === 'function' ? new AbortController() : null;
        const deadline = abort ? setTimeout(() => abort.abort(), 15000) : null;
        let response;
        try {
          response = await fetch(new Request(url, {
            mode:'cors', credentials:'omit', cache:forceRefresh?'reload':'default', signal:abort?.signal,
          }));
        } finally {
          if (deadline !== null) clearTimeout(deadline);
        }
        const rate = response.status === 429 ? rejectPhotoRate(url,response,Date.now()) : null;
        releaseHeaders?.();
        if (rate) {
          const until=startupRetryAt(response,Date.now());
          rate.retryAt=Math.max(rate.retryAt,until);
          await Promise.all([flowSave,cache.put(request,new Response(null,{status:429,
            headers:{'X-Flower-Photo-Retry-At':String(until)}})).catch(()=>undefined)]);
        }
        const stored = verifiedPhoto(response) ? cache.put(request, response.clone()).then(
          () => ({ok:true,at:Date.now()}),
          error => ({ok:false,reason:error?.name==='QuotaExceededError'?'quota':'storage'})
        ) : Promise.resolve(rate||{ok:false,reason:'response',httpStatus:response.status});
        return {response, stored, source:'network'};
      } finally {
        releaseHeaders?.();
      }
    })();
    pending.set(url, task);
    task.then(result => result.stored).finally(() => {
      if (counted) flowActive--;
      if (pending.get(url) === task) pending.delete(url);
    }).catch(() => undefined);
  }
  const result = await pending.get(url);
  return {response:result.response.clone(), stored:result.stored, source:joined && result.source === 'network' ? 'joined' : result.source};
}

// A real tile error is evidence of a suspect entry, not proof of a corrupt file.
// Fetch afresh, bypass the HTTP cache and replace only after a cacheable response.
// In particular, do not delete healthy cache entries en masse.
async function repairPhoto(url, pacedHeaders) {
  const joined=recovering.has(url);
  if (!joined) {
    const task=(async()=>{
      const previous=pending.get(url);
      if (previous) {
        await previous.then(r=>r.stored).catch(()=>undefined);
        if (pending.get(url)===previous) pending.delete(url);
      }
      return cachePhoto(new Request(url,{mode:'no-cors',credentials:'omit',cache:'reload'}),true,true,'recovery',pacedHeaders);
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
      try { const result = await cachePhoto(new Request(url, { mode: 'no-cors', credentials: 'omit' }), true, false, 'background'); void result.response.body?.cancel().catch(() => undefined); await result.stored; }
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
      event.waitUntil(updateFlowerBadge(event.data.count,null,event.data.accounted,null,event.data.read));
    return;
  }
  if(event.data?.type==='flower-photo-flow-resume'&&flowClients.has(client)){
    event.waitUntil(restorePhotoFlow().then(resumePhotoFlow));return;
  }
  if (event.data?.type === 'flower-product-photos' && Array.isArray(event.data.urls)) {
    const urls = [...new Set(event.data.urls.slice(0, 5000).map(publicPhoto).filter(url => url && managedPhoto(url)))];
    allowedByClient.set(client, new Set(urls));
    if(Array.isArray(event.data.startupUrls))for(const url of event.data.startupUrls.slice(0,24))
      if(startupPhotoHandoffs.size<5000&&allowedByClient.get(client).has(url))startupPhotoHandoffs.add(url);
    if(event.data.adaptive===1){flowClients.add(client);event.waitUntil(restorePhotoFlow().then(flowNotice));}
    if (event.data.diagnostics) diagnosticClients.add(client); else diagnosticClients.delete(client);
    if (urls.length && event.data.warm === true) event.waitUntil(primePhotos(urls.slice(0, 24)));
    else if (urls.length && event.data.warm === 'all') event.waitUntil(primePhotos(urls.slice(0, 24))); // compatibility: never warm the whole catalogue
  } else if (event.data?.type === 'flower-photo-prefetch' && Array.isArray(event.data.urls) && event.ports[0]) {
    const port = event.ports[0];
    if(event.data.adaptive===1&&!allowedByClient.has(client)){
      port.postMessage({protocol:3,results:[],needPhotoCatalog:true});port.close();return;
    }
    const urls = [...new Set(event.data.urls.slice(0,12).map(publicPhoto).filter(url => url && photoAllowed(client,url)))];
    const refresh=event.data.refresh===true;
    const pacedHeaders=event.data.adaptive===1 && event.data.pacedHeaders===1;
    event.waitUntil((async () => {
      const results = await Promise.all(urls.map(async url => {
        try {
          const attempt=()=>refresh?repairPhoto(url,pacedHeaders):cachePhoto(new Request(url,{mode:'no-cors',credentials:'omit'}),true,false,'background',pacedHeaders);
          let result=await attempt(), saved=await result.stored;
          // Older pages can wait on one shared local deadline instead of spending their URL budget immediately.
          const legacyDeadline=event.data.adaptive!==1&&saved.deferred?Date.now()+15000:0;
          while(event.data.adaptive!==1&&saved.deferred&&!saved.terminal&&Date.now()<legacyDeadline&&
                await waitLegacyPhoto(Math.min(saved.retryAt,legacyDeadline))){
            if(Date.now()>=legacyDeadline)break;
            result=await attempt();saved=await result.stored;
          }
          const {response,source}=result;
          void response.body?.cancel().catch(()=>undefined);
          return {url,source,...saved,opaque:response.type==='opaque',flow:flowState.until||diagnosticClients.has(client)?flowView():undefined};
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
        const cache=await caches.open(CACHE);
        if(!startupPhotoCooldown(await cache.match(url))) await cache.delete(url);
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
  const result = cachePhoto(request, photoAllowed(event.clientId, request.url),false,flowPhotoKind(request.url));
  event.respondWith(result.then(({response}) => response)
    .catch(() => new Response(null, { status: 504, statusText: 'Image unavailable' })));
  // Hold worker alive for the write, but never block the image response on it.
  event.waitUntil(result.then(async ({stored,source,response}) => {
    const saved = await stored;
    if (diagnosticClients.has(event.clientId) && photoAllowed(event.clientId,request.url)) {
      const client = await self.clients.get(event.clientId);
      client?.postMessage({type:'flower-photo-observed',url:request.url,source,...saved,opaque:response.type==='opaque',flow:flowView()});
    }
  }).catch(() => undefined));
});
