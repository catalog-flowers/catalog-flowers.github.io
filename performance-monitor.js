/* Botanical Performance Monitor 1.2 — opt-in, local, read-only diagnostics. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('performance') !== '1' || window.BotanicalPerf) return;
  const started = performance.now(), round = v => Math.round(v * 10) / 10;
  const marks = {}, samples = [], durations = [], frames = [], max = {cards:0, cardElements:0, loadedPhotos:0, rgbaBytes:0, visiblePending:0, jsHeapBytes:null};
  const resources = {entries:0, sizeKnown:0, transferBytesKnown:0, ttfbKnown:0, ttfbMsTotal:0, thumbnail400:0, thumbnail800:0, original:0};
  let photoLoads=0, photoErrors=0, batchStarted=0, batchFinished=0, batchRequested=0, batchReady=0, activeBatch=0, peakBatch=0;
  const cacheWrites=new Map(), firstWindowHits=new Set();
  const photoOutcomes={thumbnailError:0,originalError:0,fallbackLoaded:0,primaryLoaded:0};
  const photoOutcomeSets={thumbnailError:new Set(),originalError:new Set(),fallbackLoaded:new Set(),primaryLoaded:new Set()};
  const unresolved=new Set();
  function photoOutcome(kind,url){
    if(stopped||!Object.hasOwn(photoOutcomes,kind)||!classify(url))return;
    photoOutcomes[kind]++;photoOutcomeSets[kind].add(url);
    if(kind==='originalError')unresolved.add(url);
    else if(kind==='primaryLoaded'||kind==='fallbackLoaded')unresolved.delete(url);
  }
  const workerImages={hit:0,network:0,joined:0,other:0};
  function cacheObserved(result,background=false){
    if(stopped||!result?.url)return;
    if(!background)workerImages[result.source in workerImages?result.source:'other']++;
    if(!result.ok||classify(result.url)!=='thumbnail400')return;
    const origin=performance.timeOrigin||Date.now()-performance.now();
    const cutoff=origin+(window.__botanicalPreparationStart??0)+1500;
    if(result.at!=null){if(!cacheWrites.has(result.url))cacheWrites.set(result.url,result.at);}
    else if(result.source==='hit'&&Date.now()<=cutoff)firstWindowHits.add(result.url);
  }
  function cacheAnalytics(){
    const origin=performance.timeOrigin||Date.now()-performance.now();
    const begin=origin+(window.__botanicalPreparationStart??0),end=begin+1500;
    const times=[...cacheWrites.values()];
    const first=times.filter(t=>t>=begin&&t<=end).length;
    const requests=Object.values(workerImages).reduce((a,b)=>a+b,0);
    return {queue:window.BotanicalCacheStatus?.()??null,uniqueNewThumbnailsObserved:times.length,
      newlyStoredFirst1500ms:first,existingHitsObservedFirst1500ms:firstWindowHits.size,
      workerImageRequests:{...workerImages,total:requests,cacheHitPercent:requests?round(workerImages.hit/requests*100):null},
      measuredFrom:'preparation overlay start; counts only worker-confirmed writes received by this page'};
  }
  let panel, status, timer, raf=0, scrollingUntil=0, prevFrame=0, lastSample=0, stopped=false, resourceObserver;
  const capPush = (a,v,n) => {if(a.length===n) a.shift(); a.push(v);};
  function classify(raw) {try {const u=new URL(raw,location.href); if(u.hostname!=='server-flower.duckdns.org'||!u.pathname.startsWith('/api/files/')||u.searchParams.has('__vpn_test'))return null;return u.searchParams.get('thumb')==='400x0'||/(?:^|[_-])400(?:[_\-.]|$)/.test(u.pathname)?'thumbnail400':u.searchParams.get('thumb')==='800x0'||/(?:^|[_-])800(?:[_\-.]|$)/.test(u.pathname)?'thumbnail800':'original';}catch{return null;}}
  function collect(entries) {for(const e of entries){const kind=classify(e.name); if(!kind)continue; resources.entries++; resources[kind]++; capPush(durations,e.duration,4000); if(e.encodedBodySize>0||e.transferSize>0){resources.sizeKnown++;resources.transferBytesKnown+=e.transferSize||0;} if(e.responseStart>0&&e.requestStart>0&&e.responseStart>=e.requestStart){resources.ttfbKnown++;resources.ttfbMsTotal+=e.responseStart-e.requestStart;}}}
  try {resourceObserver=new PerformanceObserver(list=>collect(list.getEntries()));resourceObserver.observe({type:'resource',buffered:true});}catch {resourceObserver=null;}
  const eventPhoto=e=>{if(e.target?.matches?.('.product-image img')){if(e.type==='load'&&classify(e.target.currentSrc||e.target.src))photoLoads++;else if(e.type==='error'&&e.target.getAttribute('src')&&classify(e.target.getAttribute('src')))photoErrors++;}};
  document.addEventListener('load',eventPhoto,true);document.addEventListener('error',eventPhoto,true);
  function percentile(a,p){if(!a.length)return null;const b=[...a].sort((x,y)=>x-y);return round(b[Math.max(0,Math.ceil(b.length*p)-1)]);}
  function sample(){if(stopped||document.hidden)return;const cards=[...document.querySelectorAll('.product[data-product-id]')];let loaded=0,rgba=0,visible=0,pending=0,els=0;for(const c of cards){els+=1+c.getElementsByTagName('*').length;const i=c.querySelector('.product-image img');if(!i)continue;const r=c.getBoundingClientRect(), shown=r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;const ok=i.complete&&i.naturalWidth>0&&Boolean(classify(i.currentSrc||i.src));if(ok){loaded++;rgba+=i.naturalWidth*i.naturalHeight*4;}if(shown){visible++;if(!ok)pending++;}}
    const heap=performance.memory?.usedJSHeapSize??null;const s={tMs:round(performance.now()),cards:cards.length,cardElements:els,loadedPhotos:loaded,rgbaBytes:rgba,visibleCards:visible,visiblePending:pending,jsHeapBytes:heap};
    for(const k of Object.keys(max))if(s[k]!==null)max[k]=Math.max(max[k]??0,s[k]);capPush(samples,s,600);lastSample=performance.now();return s;}
  function tick(t){raf=0;if(stopped||document.hidden||t>scrollingUntil){prevFrame=0;return;}if(prevFrame)capPush(frames,t-prevFrame,3600);prevFrame=t;raf=requestAnimationFrame(tick);}
  function scroll(){if(stopped||document.hidden||document.getElementById('loadingScreen'))return;scrollingUntil=performance.now()+350;if(!raf){prevFrame=0;raf=requestAnimationFrame(tick);}}
  addEventListener('scroll',scroll,{passive:true});
  function pause(){if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;prevFrame=0;}}
  document.addEventListener('visibilitychange',pause);
  async function storage(){const result={originUsageBytes:null,originQuotaBytes:null,photoCache:null};try{const e=await navigator.storage?.estimate?.();result.originUsageBytes=e?.usage??null;result.originQuotaBytes=e?.quota??null;}catch{}try{const name='flower-product-images-v1';if(!window.caches)return result;const names=await caches.keys();if(!names.includes(name)){result.photoCache={entries:0,thumbnail400:0,thumbnail800:0,original:0,other:0,currentCatalogEntries:0};return result;}const keys=await (await caches.open(name)).keys();const c={entries:keys.length,thumbnail400:0,thumbnail800:0,original:0,other:0};for(const k of keys)c[classify(k.url)||'other']++;c.currentCatalogEntries=window.BotanicalCacheStatus?.(keys.map(k=>k.url))?.actualCached??null;result.photoCache=c;}catch{}return result;}
  async function report(){if(resourceObserver)collect(resourceObserver.takeRecords());else {Object.keys(resources).forEach(k=>resources[k]=0);durations.length=0;collect(performance.getEntriesByType('resource'));}sample();const s=await storage();return {version:'Botanical Performance Monitor 1.2',catalogVersion:document.querySelector('script[src*="script.js?v="]')?.getAttribute('src')?.split('?v=')[1]||null,elapsedMs:round(performance.now()-started),viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},serviceWorkerControlled:Boolean(navigator.serviceWorker?.controller),marks:{...marks},max:{...max},latest:samples.at(-1)||null,samples:[...samples],photoEvents:{loads:photoLoads,errors:photoErrors,outcomes:{...photoOutcomes},unique:Object.fromEntries(Object.entries(photoOutcomeSets).map(([k,v])=>[k,v.size])),unresolvedOriginalErrors:unresolved.size},prefetch:{batchesStarted:batchStarted,batchesFinished:batchFinished,requested:batchRequested,reportedReady:batchReady,active:activeBatch,peakBatchSize:peakBatch},photoResourceTiming:{...resources,p50Ms:percentile(durations,.5),p95Ms:percentile(durations,.95),meanTtfbMs:resources.ttfbKnown?round(resources.ttfbMsTotal/resources.ttfbKnown):null},scrollFrames:{samples:frames.length,p50Ms:percentile(frames,.5),p95Ms:percentile(frames,.95),over50Ms:frames.filter(v=>v>50).length},storage:s,smartCache:cacheAnalytics(),photoFlow:flowDiagnostics(),notes:['RGBA is an estimate of mounted loaded images, not measured browser RAM.','JS heap is optional and excludes image/GPU memory.','Storage estimate is origin-wide, not exact photo-cache bytes.','Resource Timing excludes worker-only prefetch and may hide network size/TTFB; zero is not proof of cache hit.','Prefetch ready means cache.match hit or successful cache.put, not proof of decoded or validated opaque image.','First 1500 ms counts unique worker-reported 400px thumbnail writes; excludes browser-only cache hits and uncontrolled requests.','Worker image hit rate excludes browser memory-cache hits, and includes only allowed images intercepted by the worker.','Recovery writes are cache writes, not proof of successful decoding. Unresolved original errors count distinct tiles with no subsequent successful load in this session.','Scroll frame intervals include monitor overhead; samples are capped. No URLs, products, credentials or order/customer fields exported.']};}
  function flowDiagnostics(){
    const f=window.BotanicalPhotoFlow,queue=window.BotanicalCacheStatus?.();
    const warm=Number(marks.overlayClosedMs)||0;
    let visibleBlankCardMs=0,lostIntervals=0;
    for(let i=1;i<samples.length;i++){
      const prev=samples[i-1],dt=samples[i].tMs-prev.tMs;
      if(prev.tMs<warm)continue;
      if(dt<=1250)visibleBlankCardMs+=prev.visiblePending*dt;else lostIntervals++;
    }
    return {http429:f?.http429??null,repeats:f?.repeats??null,waves:f?.waves??0,terminal:f?.terminal??false,
      waitingMs:f?.terminal?null:Math.max(0,(f?.until??0)-Date.now()),effectiveLimit:queue?.limit==null?null:Math.min(queue.limit,f?.limit??12),workerInFlight:f?.inFlight??null,
      deferredRecovery:queue?.deferredRecovery??0,readyThumbnails:queue?.confirmed??0,visibleBlankCardMs:round(visibleBlankCardMs),lostIntervals};
  }
  const fmt=(v,unit='')=>v==null?'н/д':`${v}${unit}`;
  async function refresh(){if(!status)return;try{const r=await report(),s=r.latest||{};status.textContent=[r.photoFlow.http429==null?'429 SW: н/д':'429 SW: '+r.photoFlow.http429+' · повторы: '+Object.entries(r.photoFlow.repeats||{}).map(([k,v])=>k+' '+v).join(', '),'Очередь: '+(r.photoFlow.terminal?'лимит волн':r.photoFlow.waitingMs>0?'пауза '+r.photoFlow.waitingMs+' мс':'готова')+' · предел '+(r.photoFlow.effectiveLimit??'н/д'),'Recovery отложено: '+r.photoFlow.deferredRecovery+' · готово: '+r.photoFlow.readyThumbnails+' · пустые плитки: '+r.photoFlow.visibleBlankCardMs+' плитка·мс',`Подготовка фото: ${fmt(r.marks.initialPhotosMs,' мс')}`,`Окно закрыто: ${fmt(r.marks.overlayClosedMs,' мс')}`,`Карточки: ${s.cards??0} · пик ${r.max.cards}`,`Фото в DOM: ${s.loadedPhotos??0} · видимых пустых ${s.visiblePending??0}`,`RGBA оценка: ${round((s.rgbaBytes||0)/1048576)} МиБ`, `Фотокеш: ${fmt(r.storage.photoCache?.entries,' записей')}`,`Кеш каталога: ${r.storage.photoCache?.currentCatalogEntries??r.smartCache.queue?.confirmed??0}/${r.smartCache.queue?.total??0}`,`Новых за 1,5 сек: ${r.smartCache.newlyStoredFirst1500ms}`,`Фон: ${r.smartCache.queue?.inFlight??0}/${r.smartCache.queue?.limit??0} · пик ${r.smartCache.queue?.peak??0}`,`Попадания SW: ${fmt(r.smartCache.workerImageRequests.cacheHitPercent,'%')}`,`Кеш-ошибки: ${r.smartCache.queue?.failed??0}${r.smartCache.queue?.blocked?' · '+r.smartCache.queue.blocked:''}`,`Фото p95: ${fmt(r.photoResourceTiming.p95Ms,' мс')}`,`Кадры p95: ${fmt(r.scrollFrames.p95Ms,' мс')}`,`Ошибки IMG: ${r.photoEvents.errors}`,`Миниатюры: ${r.photoEvents.outcomes.thumbnailError} ошибок · ${r.photoEvents.unique.thumbnailError} уник.`,`Оригинал спас: ${r.photoEvents.unique.fallbackLoaded} · не восстановлено: ${r.photoEvents.unresolvedOriginalErrors}`,`Recovery: ${r.smartCache.queue?.recoveryAttempts??0} попыток · ${r.smartCache.queue?.recovered??0} записано`,`Подозрительные: ${r.smartCache.queue?.suspect??0} · исчерпано: ${r.smartCache.queue?.exhausted??0}`].join('\n');}catch{status.textContent='Не удалось собрать часть данных.';}}
  function attach(){if(panel||!document.body)return;panel=document.createElement('aside');panel.style.cssText='position:fixed;bottom:calc(78px + env(safe-area-inset-bottom,0px));right:8px;z-index:2147483646;max-width:min(310px,calc(100vw - 16px));font:12px/1.45 system-ui;color:#233521;';const toggle=document.createElement('button');toggle.type='button';toggle.textContent='◉ PERF';toggle.style.cssText='float:right;background:#eef2e5;color:#30462c;border:1px solid #8da480;border-radius:20px;padding:8px 12px;font:600 12px system-ui;';const box=document.createElement('div');box.hidden=true;box.style.cssText='clear:both;background:#f7f9f2;border:1px solid #8da480;border-radius:14px;padding:12px;box-shadow:0 6px 24px #0002;';status=document.createElement('pre');status.style.cssText='white-space:pre-wrap;margin:0 0 8px;font:12px/1.5 system-ui;';const buttons=document.createElement('div');buttons.style.cssText='display:flex;gap:6px;flex-wrap:wrap;';function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='border:1px solid #a6b58c;border-radius:9px;padding:6px;background:white;color:#30462c;font:inherit;';b.onclick=fn;buttons.append(b);}
    btn('Замер',refresh);btn('JSON',async()=>{try{const r=await report();const blob=new Blob([JSON.stringify(r,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='botanical-performance-'+Date.now()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch{status.textContent='Экспорт не удался.';}});btn('Закрыть',()=>box.hidden=true);box.append(status,buttons);panel.append(toggle,box);document.body.append(panel);toggle.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden)void refresh();};}
  window.BotanicalPerf={cacheObserved,photoOutcome,mark(name,value){if(!stopped)marks[name]=typeof value==='number'?round(value):value;},prefetchStart(count){if(stopped)return;batchStarted++;batchRequested+=count;activeBatch+=count;peakBatch=Math.max(peakBatch,activeBatch);},prefetchEnd(count,ready){if(stopped)return;batchFinished++;batchReady+=ready;activeBatch=Math.max(0,activeBatch-count);},report,stop(){stopped=true;clearInterval(timer);if(raf)cancelAnimationFrame(raf);if(resourceObserver){collect(resourceObserver.takeRecords());resourceObserver.disconnect();}removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',pause);document.removeEventListener('load',eventPhoto,true);document.removeEventListener('error',eventPhoto,true);panel?.remove();}};
  function boot(){const screen=document.getElementById('loadingScreen');if(screen){const observer=new MutationObserver(()=>{if(!screen.isConnected){observer.disconnect();window.BotanicalPerf.mark('overlayClosedMs',performance.now());sample();attach();}});observer.observe(screen.parentNode,{childList:true});}else attach();sample();timer=setInterval(()=>{if(!document.hidden&&performance.now()-lastSample>=900)sample();},1000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
