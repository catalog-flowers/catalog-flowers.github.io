/* Каталог цветов — единый клиентский скрипт. Порядок исходных подключений сохранён. */

/* ========== 01. flower-celebration.js ========== */
/* Botanical Bloom — a one-shot celebration. No dependencies or network. */
(() => {
  'use strict';
  let stopActive = null;
  let sprites = null;
  const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a,b) => a + Math.random()*(b-a);
  const palette = [
    ['#fff3f1','#f3a5bd','#b94d82','#fbe6a6'],
    ['#f9efff','#c8a9e3','#8060b0','#ffedb9'],
    ['#fffaf0','#f5d6a0','#cd9552','#fff1ac'],
    ['#fffdfa','#ece9ed','#bcb7cd','#f5d176'],
    ['#fff0dd','#ffb18b','#d66a75','#ffe8a0']
  ];
  function sprite(draw) {
    const c=document.createElement('canvas'); c.width=c.height=128;
    const g=c.getContext('2d'); g.translate(64,64); draw(g); return c;
  }
  function petal(g,r,len,w,colors) {
    const p=g.createLinearGradient(-w, -r, w, -r-len);
    p.addColorStop(0,colors[2]); p.addColorStop(.43,colors[1]); p.addColorStop(1,colors[0]);
    g.beginPath(); g.moveTo(0,-r);
    g.bezierCurveTo(-w,-r-len*.38,-w*1.12,-r-len*.88,0,-r-len);
    g.bezierCurveTo(w*1.12,-r-len*.88,w,-r-len*.38,0,-r);
    g.fillStyle=p; g.fill(); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=1.15; g.stroke();
    g.beginPath(); g.moveTo(0,-r-4); g.quadraticCurveTo(-w*.26,-r-len*.48,-w*.16,-r-len*.83);
    g.strokeStyle='rgba(255,255,255,.34)'; g.lineWidth=1.5; g.stroke();
  }
  function flower(colors,layered) { return sprite(g=>{
    g.shadowColor='rgba(73,50,59,.20)'; g.shadowBlur=3; g.shadowOffsetY=2;
    const n=layered?9:5;
    for(let i=0;i<n;i++){g.save();g.rotate(i*2*Math.PI/n);petal(g,1,51,layered?17:29,colors);g.restore();}
    g.shadowBlur=0;g.shadowOffsetY=0;
    if(layered)for(let i=0;i<7;i++){g.save();g.rotate((i+.5)*2*Math.PI/7);petal(g,0,31,14,colors);g.restore();}
    const p=g.createRadialGradient(-3,-4,1,0,0,12);p.addColorStop(0,'#fffbe1');p.addColorStop(.5,colors[3]);p.addColorStop(1,'#a97b3d');
    g.beginPath();g.arc(0,0,layered?8:11,0,2*Math.PI);g.fillStyle=p;g.fill();
    for(let i=0;i<9;i++){g.beginPath();g.arc(6*Math.cos(i*2*Math.PI/9),6*Math.sin(i*2*Math.PI/9),1.25,0,2*Math.PI);g.fillStyle='#fffae5';g.fill();}
  }); }
  function petalSprite(colors) { return sprite(g=>{g.translate(0,27);petal(g,0,73,28,colors);}); }
  function leaf() {return sprite(g=>{
    g.rotate(.6); const p=g.createLinearGradient(-25,-40,30,40);p.addColorStop(0,'#e5efb7');p.addColorStop(.4,'#a7c77f');p.addColorStop(1,'#527746');
    g.beginPath();g.moveTo(0,43);g.bezierCurveTo(-45,15,-26,-30,0,-51);g.bezierCurveTo(32,-27,45,14,0,43);g.fillStyle=p;g.fill();g.strokeStyle='#e6efc6';g.lineWidth=1.4;g.stroke();
    g.beginPath();g.moveTo(0,40);g.quadraticCurveTo(-8,-4,0,-40);g.strokeStyle='rgba(246,255,213,.65)';g.lineWidth=2;g.stroke();
  });}
  function getSprites(){return sprites ||= {flowers:palette.map((p,i)=>flower(p,i%2===1)),petals:palette.map(petalSprite),leaf:leaf()};}
  function play(){
    if(stopActive)stopActive();
    const mq=motion(); if(mq.matches||document.hidden||!document.body)return;
    const canvas=document.createElement('canvas'); const ctx=canvas.getContext('2d');if(!ctx)return;
    canvas.setAttribute('aria-hidden','true');canvas.id='botanical-bloom-canvas';
    Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2147483647'});
    document.body.appendChild(canvas);
    const art=getSprites();let w,h,dpr,raf=0,stopped=false;
    function resize(){w=window.innerWidth;h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
    resize();
    const count=w<600?44:64; const particles=[];
    for(let i=0;i<count;i++){
      const side=i%2===0?1:-1;const wave=Math.floor(i/2)%3; const kind=Math.random();
      const image=kind<.46?art.flowers[i%5]:kind<.84?art.petals[i%5]:art.leaf;
      const size=kind<.46?rand(23,39):kind<.84?rand(15,27):rand(15,24);
      particles.push({side,image,size,delay:wave*.16+rand(0,.14),life:rand(2.15,2.85),x:rand(-.018,.06),y:rand(.69,.86),vx:rand(.065,.25),vy:rand(.89,1.1),gravity:rand(.76,1.02),rot:rand(-Math.PI,Math.PI),spin:rand(-1.6,1.6),phase:rand(0,Math.PI*2),drift:rand(.006,.021)});
    }
    function stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);canvas.remove();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',onVisibility);if(mq.removeEventListener)mq.removeEventListener('change',onMotion);else mq.removeListener?.(onMotion);if(stopActive===stop)stopActive=null;}
    function onVisibility(){if(document.hidden)stop();} function onMotion(){if(mq.matches)stop();}
    stopActive=stop;window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',onVisibility);if(mq.addEventListener)mq.addEventListener('change',onMotion);else mq.addListener?.(onMotion);
    let start=null;
    function frame(now){if(stopped)return;if(start===null)start=now;const elapsed=(now-start)/1000;ctx.clearRect(0,0,w,h);let remaining=false;
      for(const p of particles){const t=elapsed-p.delay;if(t>=p.life)continue;remaining=true;if(t<0)continue;
        // Bounded side arcs keep the order card legible. Time-based motion.
        const inward=p.x+p.vx*(1-Math.exp(-1.9*t))/.95;
        const sway=Math.sin(t*3+p.phase)*p.drift*Math.min(t,1);
        const x=(p.side===1?inward+sway:1-inward-sway)*w;
        const y=(p.y-p.vy*t+.5*p.gravity*t*t)*h;
        const alpha=Math.min(1,t/.12,Math.max(0,(p.life-t)/.55));
        const size=p.size*(.76+.24*Math.min(1,t/.22));
        ctx.save();ctx.translate(x,y);ctx.rotate(p.rot+p.spin*t+Math.sin(t*2.7+p.phase)*.18);ctx.scale(.78+.22*Math.cos(t*2+p.phase),1);ctx.globalAlpha=alpha;ctx.drawImage(p.image,-size/2,-size/2,size,size);ctx.restore();
      }
      if(remaining&&elapsed<3.6)raf=requestAnimationFrame(frame);else stop();
    }
    raf=requestAnimationFrame(frame);
  }
  window.FlowerCelebration=Object.freeze({play,stop(){stopActive?.();}});
})();
;

/* ========== 02. catalog-data.js ========== */
globalThis.FLOWER_CATALOG_DATA = [
  { id: 'CL01', isHit: true, category: 'Калибрахоа', subtype: 'Простые', title: 'Conga Pink Kiss', image: './flower/no-photo.svg?v=2' },
  { id: '19', category: 'Калибрахоа', subtype: 'Без подвида', title: 'Калибрахоа Colibri Double Violet замена Aloha Purple', image: './flower/no-photo.svg?v=2' },
  { id: 'CL02', isNew: true, category: 'Калибрахоа', subtype: 'Махровые', title: 'Double Grapefruit', image: './flower/no-photo.svg?v=2' },
  { id: 'PT01', category: 'Петунии', subtype: 'Ампельные', title: 'Shock Wave Denim', image: './flower/no-photo.svg?v=2' },
  { id: 'CL03', category: 'Калибрахоа', subtype: 'Простые', title: 'Strawberry Parfait', image: './flower/no-photo.svg?v=2' },
  { id: 'PT02', category: 'Петунии', subtype: 'Ампельные', title: 'Tidal Wave Silver', image: './flower/no-photo.svg?v=2' },
  { id: 'CL04', category: 'Калибрахоа', subtype: 'Махровые', title: 'Double Desert Rose', image: './flower/no-photo.svg?v=2' },
  { id: 'PT03', category: 'Петунии', subtype: 'Ампельные', title: 'Purple Tie-Dye', image: './flower/no-photo.svg?v=2' },
  { id: 'BG01', category: 'Бегонии', subtype: 'Махровые', title: 'Нежно-розовая', image: './flower/no-photo.svg?v=2' },
  { id: 'LB01', category: 'Лобелии', subtype: 'Ампельные', title: 'Голубая россыпь', image: './flower/no-photo.svg?v=2' },
  { id: 'LB02', category: 'Лобелии', subtype: 'Кустовые', title: 'Riviera Marine Blue', image: './flower/no-photo.svg?v=2' }
];
;

/* ========== 03. catalog-model.js ========== */
(function (root) {
  'use strict';
  const normalizeText = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  function safeImage(value) {
    const text = clean(value);
    if (/^(?:\.\/)?flower\/no-photo\.svg(?:\?v=\d+)?$/.test(text)) return true;
    return /^(https?:\/\/|(?:\.\/)?assets\/)/i.test(text) && !/[<>"\x00-\x1f]/.test(text) && !text.includes('..');
  }
  function normalizeCatalog(rows) {
    if (!Array.isArray(rows) || !rows.length) throw new Error('Каталог пуст. Добавьте хотя бы одну строку.');
    if (rows.length > 5000) throw new Error('В одном файле можно загрузить до 5000 цветов.');
    const seen = new Set();
    return rows.map((row, index) => {
      const id = clean(row.id);
      if (!id || seen.has(id)) throw new Error(`Строка ${index + 2}: ID отсутствует или повторяется.`);
      seen.add(id);
      const category = clean(row.category);
      const title = clean(row.title);
      if (!category) throw new Error(`Строка ${index + 2}: укажите раздел (category).`);
      if (!title) throw new Error(`Строка ${index + 2}: укажите название.`);
      if (!safeImage(row.image)) throw new Error(`Строка ${index + 2}: фото должно быть ссылкой https:// или файлом assets/.`);
      return { id, category, subtype: clean(row.subtype) || 'Без подвида', title, image: clean(row.image) };
    });
  }
  const getCategories = rows => [...new Set(rows.map(row => row.category))];
  const getSubtypes = (rows, category) => [...new Set(rows.filter(row => !category || row.category === category).map(row => row.subtype))];
  function filterProducts(rows, options = {}) {
    const words = normalizeText(options.query).split(' ').filter(Boolean);
    const favorites = new Set(options.favorites || []);
    const filtered = rows.filter(row =>
      (!options.category || row.category === options.category) &&
      (!options.subtype || row.subtype === options.subtype) &&
      (!options.favoritesOnly || favorites.has(row.id)) &&
      words.every(word => normalizeText(`${row.title} ${row.category} ${row.subtype} ${row.id}`).includes(word)));
    return options.sort === 'name' ? filtered.sort((a, b) => a.title.localeCompare(b.title, 'ru')) : filtered;
  }
  function parseCatalogCSV(input) {
    const source = String(input).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const first = source.split('\n')[0];
    const delimiter = first.includes(';') ? ';' : first.includes('\t') ? '\t' : ',';
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < source.length; i++) {
      const character = source[i];
      if (character === '"') {
        if (quoted && source[i + 1] === '"') { cell += '"'; i++; }
        else quoted = !quoted;
      } else if (character === delimiter && !quoted) { row.push(cell); cell = ''; }
      else if (character === '\n' && !quoted) {
        row.push(cell);
        if (row.some(value => value.trim())) rows.push(row);
        row = []; cell = '';
      } else cell += character;
    }
    if (quoted) throw new Error('В таблице не закрыты кавычки. Проверьте CSV.');
    row.push(cell);
    if (row.some(value => value.trim())) rows.push(row);
    const aliases = { id: 'id', 'ид': 'id', 'номер': 'id', category: 'category', 'раздел': 'category', subtype: 'subtype', 'подвид': 'subtype', title: 'title', 'название': 'title', image: 'image', 'фото': 'image' };
    const headers = (rows.shift() || []).map(value => aliases[normalizeText(value)]);
    if (!['id', 'category', 'title', 'image'].every(key => headers.includes(key))) throw new Error('Нужны столбцы: ID, Раздел, Подвид, Название, Фото.');
    return normalizeCatalog(rows.map(cells => Object.fromEntries(headers.flatMap((key, index) => key ? [[key, cells[index]]] : []))));
  }
  function sanitizeCart(value, rows) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const ids = new Set(rows.map(row => row.id));
    return Object.fromEntries(Object.entries(value).filter(([id, qty]) => ids.has(id) && Number.isInteger(Number(qty)) && Number(qty) > 0).map(([id, qty]) => [id, Math.min(99, Number(qty))]));
  }
  function changeQuantity(cart, id, delta, rows) {
    const next = sanitizeCart(cart, rows);
    if (!rows.some(row => row.id === id)) return next;
    const qty = Math.max(0, Math.min(99, (next[id] || 0) + delta));
    if (qty) next[id] = qty;
    else delete next[id];
    return next;
  }
  const api = { normalizeText, normalizeCatalog, getCategories, getSubtypes, filterProducts, parseCatalogCSV, sanitizeCart, changeQuantity };
  root.FlowerCatalog = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
;

/* ========== 04. flower-config.js ========== */
// Публичный URL отдельного веб-приложения Apps Script каталога цветов.
// Пока адрес пуст, работает только локальный демонстрационный режим.
// Отдельный опубликованный адрес цветов, не адрес томатов.
window.FLOWER_CATALOG_ENDPOINT = "https://script.google.com/macros/s/AKfycbwoi-LHoVguEZ6QxNoeAI2BfyLkcCtDbvB8mYruneev1fc57t7mV-Mzj-Pq-8CmZ0voJQ/exec";
;

/* ========== 05. flower-prototype.js ========== */
/* Read-only data boundary. Demo and online catalogues never share cached data or carts. */
(() => {
  const DATA_KEY = 'flowerCatalogDataV2';
  const SOURCE = 'flowers-catalog-20444989-v2';
  const PHOTO_PLACEHOLDER = './flower/no-photo.svg?v=2';
  const configuredEndpoint = String(window.FLOWER_CATALOG_ENDPOINT || '').trim();
  const isOnline = Boolean(configuredEndpoint);
  const cacheKey = isOnline ? 'flowerOnlineCatalogCacheV2' : 'flowerCatalogCacheV1';
  const cartKey = isOnline ? 'flowerOnlineCartV1' : 'flowerCart';
  const cartRemovalsKey = isOnline ? 'flowerOnlineCartRemovalsV1' : 'flowerCartRemovalsV1';
  const model = window.FlowerCatalog;
  let custom = null, onlineProducts = [];
  if (!isOnline) {
    try { custom = model.normalizeCatalog(JSON.parse(localStorage.getItem(DATA_KEY) || 'null')); }
    catch { /* The bundled example is used if no valid table was imported. */ }
  }
  function getProducts() {
    if (isOnline) return onlineProducts;
    return (custom || window.FLOWER_CATALOG_DATA).map(product => ({
      ...product,
      description: '',
      available: true,
      price: Number(product.price) || 100,
      isHit: product.isHit === true,
      isNew: product.isNew === true,
    }));
  }
  function remoteEndpoint() {
    let url;
    try { url = new URL(configuredEndpoint); }
    catch { throw new Error('Укажите адрес веб-приложения Apps Script.'); }
    if (url.origin !== 'https://script.google.com' ||
        !/^\/(?:macros\/s|a\/macros\/[^/]+\/s)\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) ||
        url.username || url.password || url.search || url.hash) {
      throw new Error('Нужен адрес Apps Script каталога цветов, заканчивающийся на /exec.');
    }
    return url;
  }
  function readOnlyRequest(url, options) {
    if (String(options.method || 'GET').toUpperCase() !== 'GET') {
      throw new Error('Оформление заказов пока не подключено.');
    }
    const request = new URL(url, location.href);
    const expected = new URL('./flower-prototype-api', location.href);
    if (request.origin !== expected.origin || request.pathname !== expected.pathname ||
        [...request.searchParams.keys()].some(key => !['availability','refresh','_'].includes(key)) ||
        (request.searchParams.has('availability') && request.searchParams.get('availability') !== '1')) {
      throw new Error('Доступно только чтение каталога цветов.');
    }
    return request;
  }
  function clean(value) {
    return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  }
  function itemId(value, seen) {
    const id = String(value ?? '').trim();
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) ||
        Number(id) <= 0 || String(Number(id)) !== id || seen.has(id)) {
      throw new Error('В каталоге неверный или повторяющийся номер сорта.');
    }
    seen.add(id);
    return id;
  }
  function productImage(value) {
    try {
      const url = new URL(String(value || '').trim());
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    } catch { /* Фото отсутствует. */ }
    return PHOTO_PLACEHOLDER;
  }
  function acceptOnlineResponse(data, availabilityOnly) {
    if (!data || data.source !== SOURCE) throw new Error('Этот адрес не относится к каталогу цветов.');
    if (data.seasonClosed === true && data.code === 'SEASON_CLOSED') {
      onlineProducts = [];
      return {source: SOURCE, success: false, seasonClosed: true, code: 'SEASON_CLOSED'};
    }
    if (data.success !== true) throw new Error('Не удалось прочитать каталог цветов из таблицы.');
    const seen = new Set();
    if (availabilityOnly) {
      if (!Array.isArray(data.availability)) throw new Error('Некорректное наличие цветов.');
      const availability = data.availability.map(item => {
        if (!item || typeof item.available !== 'boolean') throw new Error('Некорректное наличие цветов.');
        return {id: itemId(item.id, seen), available: item.available};
      });
      return {source: SOURCE, success: true, availability};
    }
    if (!Array.isArray(data.products) || data.products.length > 5000) throw new Error('Некорректный каталог цветов.');
    const products = data.products.map(item => {
      if (!item || !clean(item.title) || typeof item.available !== 'boolean' ||
          typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price <= 0) {
        throw new Error('Некорректные данные сорта.');
      }
      return {
        id: itemId(item.id, seen), title: clean(item.title), image: productImage(item.image),
        price: item.price, available: item.available, category: clean(item.category),
        subtype: '', description: '', isHit: false, isNew: false
      };
    });
    onlineProducts = products;
    const interval=(value,fallback)=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:fallback;
    return {source: SOURCE, success: true, products,
      availabilityRefreshSeconds:interval(data.availabilityRefreshSeconds,0),
      catalogFullRefreshSeconds:interval(data.catalogFullRefreshSeconds,60)};
  }
  async function readOnline(request, timeoutMs) {
    const endpoint = remoteEndpoint();
    const availabilityOnly = request.searchParams.get('availability') === '1';
    if (availabilityOnly) endpoint.searchParams.set('availability', '1');
    if (request.searchParams.has('refresh')) endpoint.searchParams.set('refresh', '1');
    if (request.searchParams.has('_')) endpoint.searchParams.set('_', String(Date.now()));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Math.max(1, Number(timeoutMs) || 12000));
    try {
      const response = await fetch(endpoint.href, {
        method: 'GET', credentials: 'omit', redirect: 'follow', cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return acceptOnlineResponse(await response.json(), availabilityOnly);
    } catch (error) {
      if (error?.name === 'AbortError') {
        const timeoutError = new Error('Сервер отвечает слишком долго');
        timeoutError.code = 'REQUEST_TIMEOUT';
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
  function requireDemoMode() {
    if (isOnline) throw new Error('Онлайн-каталог изменяется только в Google Таблице.');
  }
  window.FlowerPrototype = Object.freeze({
    getProducts, isOnline, source: SOURCE, cacheKey, cartKey, cartRemovalsKey, photoPlaceholder: PHOTO_PLACEHOLDER,
    async readRequest(url, options = {}, timeoutMs = 12000) {
      const request = readOnlyRequest(url, options);
      if (isOnline) return readOnline(request, timeoutMs);
      const products = getProducts();
      if (request.searchParams.get('availability') === '1') return { availability: products.map(({ id, available }) => ({ id, available })) };
      return { products, availabilityRefreshSeconds: 0, catalogFullRefreshSeconds: 0 };
    },
    replace(rows) {
      requireDemoMode();
      const next = model.normalizeCatalog(rows);
      localStorage.setItem(DATA_KEY, JSON.stringify(next));
      custom = next;
      localStorage.removeItem(cacheKey);
      return getProducts();
    },
    restore() {
      requireDemoMode();
      localStorage.removeItem(DATA_KEY);
      localStorage.removeItem(cacheKey);
      custom = null;
      return getProducts();
    },
  });
})();
;

/* Botanical Smart Photo 2.0 — presentation URLs only, source data unchanged. */
/* Botanical Smart Photo Sync 2.0 — direct WebP variants; legacy URLs still work. */
/* Botanical Photo Compute 1.0: bounded pure-string memo, independent of product IDs. */
const flowerPhotoMemo = new Map();
let flowerPhotoMemoChars = 0;
function flowerPhotoVariants(value) {
  const key = String(value || '');
  if (flowerPhotoMemo.has(key)) return flowerPhotoMemo.get(key).value;
  const parsed = flowerParsePhotoVariants(key);
  const cost = key.length + (parsed ? parsed.canonical.length + parsed.small.length + parsed.medium.length : 0);
  if (cost <= 8192) {
    while (flowerPhotoMemo.size >= 1024 || flowerPhotoMemoChars + cost > 262144) {
      const oldest = flowerPhotoMemo.keys().next().value;
      flowerPhotoMemoChars -= flowerPhotoMemo.get(oldest).cost; flowerPhotoMemo.delete(oldest);
    }
    flowerPhotoMemo.set(key, {value:parsed, cost}); flowerPhotoMemoChars += cost;
  }
  return parsed;
}
function flowerParsePhotoVariants(value) {
  try {
    const url = new URL(String(value || ''));
    if (url.origin !== 'https://server-flower.duckdns.org' || url.username || url.password || url.hash ||
        !/^\/api\/files\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname) ||
        url.searchParams.has('token') || url.searchParams.has('__vpn_test')) return null;
    const name = url.searchParams.get('bp400');
    if (url.searchParams.getAll('bp400').length !== 1) return null;
    if (!name || !/^[a-zA-Z0-9_-]+\.webp$/.test(name) || !/\.webp$/i.test(url.pathname) ||
        [...url.searchParams.keys()].some(k => k !== 'bp400' && k !== 'thumb')) return null;
    const canonical = new URL(url.href);
    canonical.searchParams.delete('thumb');
    const medium = new URL(url.href); medium.search = '';
    const small = new URL(medium.href);
    small.pathname = small.pathname.slice(0, small.pathname.lastIndexOf('/') + 1) + name;
    return {canonical:canonical.href, small:small.href, medium:medium.href};
  } catch { return null; }
}
function flowerPhotoUrl(value, size = '') {
  const variants = flowerPhotoVariants(value);
  if (variants) return size === '400x0' ? variants.small : size === '800x0' ? variants.medium : variants.canonical;
  const source = String(value || '');
  try {
    const url = new URL(source);
    if (url.origin !== 'https://server-flower.duckdns.org' || url.username || url.password ||
        !/^\/api\/files\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname) ||
        url.searchParams.has('token') || url.searchParams.has('__vpn_test')) return source;
    if (size === '400x0' || size === '800x0') url.searchParams.set('thumb', size);
    else url.searchParams.delete('thumb');
    return url.href;
  } catch { return source; }
}
/* Botanical Photo Single Flight 1.0: immediate page-owned startup, no wait for SW. */
const flowerStartupPending = new Map();
function flowerStartupPhoto(value) {
  return Boolean(window.FlowerPhotoCache) && !navigator.serviceWorker?.controller && Boolean(navigator.locks?.request) &&
    typeof caches !== 'undefined' && Boolean(flowerPhotoVariants(value));
}
const flowerStartupJobs=new WeakMap();
const flowerStartupRate=new Map();
function flowerRetryAfterAt(response,now=Date.now()){
  const raw=String(response.headers.get('Retry-After')??'').trim();
  const date=/^\d+$/.test(raw)?now+Number(raw)*1000:
    /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(raw)?Date.parse(raw):NaN;
  return Number.isFinite(date)?Math.max(now+100,date):now+10000;
}
function flowerCancelStartupPhoto(img){
  const job=flowerStartupJobs.get(img);
  if(!job)return;
  clearTimeout(job.retry);
  job.abort?.abort();
  job.finish();
}
function flowerLoadStartupPhoto(img) {
  if(!img || img.getAttribute('src') || flowerStartupJobs.has(img))return;
  const url=img.dataset.photoUrl;
  const job={retry:0,attempts:0,sawRate:false,abort:null,finish};
  flowerStartupPending.set(url,(flowerStartupPending.get(url)||0)+1);
  flowerStartupJobs.set(img,job);
  function showPlaceholder(){
    delete img.dataset.startupPending;
    img.src=window.FlowerPrototype?.photoPlaceholder || './flower/no-photo.svg?v=1';
  }
  function finish(){
    if(flowerStartupJobs.get(img)!==job)return;
    flowerStartupJobs.delete(img);
    const count=flowerStartupPending.get(url)||0;
    if(count<=1)flowerStartupPending.delete(url);else flowerStartupPending.set(url,count-1);
  }
  async function load(){
    if(flowerStartupJobs.get(img)!==job)return;
    const controller=new AbortController();
    job.abort=controller;
    const timer=setTimeout(()=>controller.abort(),8000);
    try {
      const result=await navigator.locks.request('flower-photo-startup:' + url,{signal:controller.signal},async()=>{
        let cache;
        try{cache=await caches.open('flower-product-images-v1');}catch{}
        let response=await cache?.match(url).catch(()=>null);
        const readable=r=>r?.ok&&r.type!=='opaque'&&/^image\//i.test(r.headers.get('Content-Type')||'');
        let stored=Promise.resolve();
        if(!readable(response)){
          const now=Date.now();
          const shared=response?.status===429?Number(response.headers.get('X-Flower-Photo-Retry-At'))||0:0;
          const until=Math.max(shared,flowerStartupRate.get(url)||0);
          if(until>now)return {until};
          flowerStartupRate.delete(url);
          job.attempts++;
          response=await fetch(url,{mode:'cors',credentials:'omit',signal:controller.signal});
          if(response.status===429){
            const until=flowerRetryAfterAt(response);
            job.sawRate=true;
            if(flowerStartupRate.size>=512)
              for(const [key,due] of flowerStartupRate)if(due<=now)flowerStartupRate.delete(key);
            if(flowerStartupRate.size<512)flowerStartupRate.set(url,until);
            try{await cache?.put(url,new Response(null,{status:429,
              headers:{'X-Flower-Photo-Retry-At':String(until)}}));}catch{}
            return {until};
          }
          if(!readable(response))throw Error('photo unavailable');
          try{stored=cache?.put(url,response.clone()).catch(()=>undefined)||Promise.resolve();}catch{}
        }
        const data=await response.blob();
        if(flowerStartupJobs.get(img)===job){
          const blob=URL.createObjectURL(data);
          const revoke=()=>{URL.revokeObjectURL(blob);img.removeEventListener('load',revoke);img.removeEventListener('error',revoke);};
          img.addEventListener('load',revoke);img.addEventListener('error',revoke);
          img.dataset.startupBlob=blob;
          delete img.dataset.startupPending;
          img.src=blob;
        }
        await stored;
        return {};
      });
      if(flowerStartupJobs.get(img)!==job)return;
      if(result.until){
        job.sawRate=true;
        showPlaceholder(); // Release the preparation overlay; only this tile is waiting.
        if(job.attempts<2)
          job.retry=setTimeout(()=>{if(img.isConnected)void load();else finish();},Math.min(2147483000,Math.max(1,result.until-Date.now())));
        else {
          finish();
          // Controlled background recovery already has bounded retry and rate handling.
          if(navigator.serviceWorker?.controller)requestCatalogPhotoRecovery(url);
        }
      } else finish();
    }catch{
      if(flowerStartupJobs.get(img)===job){
        delete img.dataset.startupPending;
        if(!job.sawRate)img.src=url; // Preserve ordinary 503/network/CORS recovery.
        else {showPlaceholder();if(navigator.serviceWorker?.controller)requestCatalogPhotoRecovery(url);}
        finish();
      }
    }finally{
      clearTimeout(timer);
    }
  }
  img.dataset.startupPending='1';
  void load();
}

function flowerPhotoFallback(img, original, placeholder) {
  const current = img.getAttribute('src');
  if (!current || current === placeholder) return;
  const variants = flowerPhotoVariants(original);
  if (variants) {
    if (current !== variants.medium) img.src = variants.medium;
    else if (placeholder) img.src = placeholder;
    return;
  }
  const full = flowerPhotoUrl(original);
  if (full && current !== full) img.src = full;
  else if (placeholder) img.src = placeholder;
}

/* ========== 06. flower-ui.js ========== */
/* Only flower grouping, table import and tile-to-original-popup controls. */
(() => {
  let category = '', subtype = '', currentProducts = [], activeCard = null, purchaseObserver = null;
  let popupPhotoGeneration = 0, popupPhotoLoader = null;
  let popupPhotoUpgrade = null, popupPhotoEntranceReady = false;
  function flushPopupPhotoUpgrade() {
    if (!popupPhotoUpgrade || $('popup').classList.contains('popup-closing')) return;
    const upgrade = popupPhotoUpgrade;
    popupPhotoUpgrade = null;
    if (upgrade.generation === popupPhotoGeneration) $('popupImage').src = upgrade.src;
  }
  function finishProductEntrance() {
    popupPhotoEntranceReady = true;
    flushPopupPhotoUpgrade();
  }
  function cancelPopupPhoto() {
    popupPhotoGeneration++;
    popupPhotoUpgrade = null; popupPhotoEntranceReady = false;
    if (popupPhotoLoader) { popupPhotoLoader.onload = popupPhotoLoader.onerror = null; popupPhotoLoader.removeAttribute('src'); popupPhotoLoader = null; }
  }
  const $ = id => document.getElementById(id);
  const model = window.FlowerCatalog;
  // Переносим одну и ту же кнопку, сохраняя её обработчик и счётчик.
  function positionSavedOrdersBanner(wide) {
    const header = document.querySelector('.header');
    const banner = $('savedOrdersBanner');
    if (!header || !banner) return;
    if (wide && banner.parentElement !== header) header.append(banner);
    if (!wide && banner.parentElement === header) header.after(banner);
  }
  const wideHeader = window.matchMedia?.('(min-width: 700px)');
  if (wideHeader) {
    positionSavedOrdersBanner(wideHeader.matches);
    wideHeader.addEventListener?.('change', event => positionSavedOrdersBanner(event.matches));
  }
  let panelPressPending = null;
  const immediatePanelIds = new Set([
    "openCartBtn", "flowerMiniCartButton", "checkoutBtn", "infoToggle",
    "flowerCategoryToggle", "savedOrdersBanner",
  ]);
  const immediatePanelPresses = new WeakSet();
  function afterPanelPress(control, action, stillCurrent) {
    if (!control || typeof action !== 'function') return;
    const available = () => control.isConnected !== false && !control.disabled && !control.hidden &&
      control.getAttribute?.('aria-disabled') !== 'true' &&
      (!control.getClientRects || control.getClientRects().length > 0);
    if (panelPressPending || !available()) return;
    const mobile = window.matchMedia?.('(pointer: coarse), (max-width: 700px)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!mobile || reduced) { action(0); return; }
    const duration = 100;
    if (immediatePanelIds.has(control.id) || control.matches?.(".flower-filter, .saved-order-row")) {
      if (immediatePanelPresses.has(control) || (typeof stillCurrent === "function" && !stillCurrent())) return;
      immediatePanelPresses.add(control);
      control.classList.add('flower-panel-press');
      setTimeout(() => {
        immediatePanelPresses.delete(control);
        control.classList.remove('flower-panel-press');
      }, duration);
      action(0);
      return;
    }
    panelPressPending = control;
    control.classList.add('flower-panel-press');
    setTimeout(() => {
      panelPressPending = null;
      control.classList.remove('flower-panel-press');
      if (typeof stillCurrent === 'function' ? stillCurrent() : available()) action(duration);
    }, duration);
  }
  function buttons(container, values, active, select) {
    const fragment = document.createDocumentFragment();
    for (const value of ['', ...values]) {
      const button = document.createElement('button');
      button.type = 'button';
      const label = document.createElement('span');
      label.textContent = value || 'Все';
      button.append(label);
      button.setAttribute('aria-pressed', String(value === active));
      button.setAttribute('aria-label', value || 'Все цветы');
      button.title = value || 'Все цветы';
      button.className = 'flower-filter' + (!value ? ' flower-filter-all' : '') + (value === active ? ' active' : '');
      button.addEventListener('click', () => select(value, button));
      fragment.appendChild(button);
    }
    container.replaceChildren(fragment);
  }
  function formatTileTitle(title) {
    if (title.querySelector('.flower-replacement')) return;
    const words = [...title.querySelectorAll('.product-title-word')];
    const replacementAt = words.findIndex(word => /^замена:?$/iu.test(word.textContent.trim()));
    if (replacementAt <= 0 || replacementAt >= words.length - 1) return;
    const suffix = document.createElement('span');
    suffix.className = 'flower-replacement';
    suffix.textContent = words.slice(replacementAt).map(word => word.textContent).join(' ');
    words.slice(replacementAt).forEach(word => word.remove());
    title.appendChild(suffix);
  }
  // Порядок фильтров не зависит от расположения строк в Google Таблице.
  const FLOWER_SECTION_ORDER = Object.freeze([
    'Петунии',
    'Калибрахоа',
    'Колеусы',
    'Пеларгонии',
    'Бегонии',
    'Хризантемы',
    'Фуксии',
    'Вербены',
    'Немезии',
    'Остеоспермумы',
    'Бакопы',
    'Георгины',
    'Алиссумы',
    'Лантаны',
    'Ангелонии',
    'Лобелии',
    'Биденсы',
    'Диасции',
    'Сцеволы',
    'Гвоздики',
    'Гелиотропы',
    'Джеймсбриттении',
    'Аргирантемумы',
    'Декоративно-лиственные',
    'Суккуленты',
    'Пряные и ароматные',
    'Другие цветущие',
  ]);
  const sectionRank = new Map(FLOWER_SECTION_ORDER.map((name, index) => [name, index]));
  function sortCategories(values) {
    const otherRank = sectionRank.get('Другие цветущие');
    const rank = name => sectionRank.get(name) ?? otherRank - 0.5;
    return [...values].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'ru'));
  }
  function renderCategories(rows = currentProducts) {
    currentProducts = rows;
    const categories = sortCategories(model.getCategories(rows).filter(Boolean));
    if (!categories.includes(category)) category = '';
    subtype = '';
    buttons($('flowerCategories'), categories, category, (value, control) => {
      afterPanelPress(control, () => {
        category = value; subtype = ''; renderCategories(); applyProductSearch();
        const menu = $('flowerCategoryMenu'), toggle = $('flowerCategoryToggle');
        if (menu?.open) {
          menu.open = false;
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus({preventScroll: true});
        }
      });
    });
    $('flowerCategoryLabel').textContent = category;
    $('flowerCategoryLabel').hidden = !category;
    $('flowerSubtypes').replaceChildren();
    $('flowerSubtypes').hidden = true;
    document.querySelectorAll('.product-title').forEach(formatTileTitle);
  }
  function syncPurchase() {
    if (!activeCard?.isConnected) return;
    const source = activeCard.querySelector('.product-right');
    const clone = source.cloneNode(true);
    clone.classList.add('flower-popup-controls');
    const unavailable = activeCard.dataset.available === 'false';
    const inCart = !unavailable && getCartQuantity(activeCard.dataset.productId) > 0;
    $('popup').classList.toggle('flower-popup-in-cart', inCart);
    clone.querySelector('.controls').hidden = !inCart;
    const addButton = clone.querySelector('.add-btn');
    addButton.hidden = inCart;
    if (unavailable) {
      addButton.textContent = 'НЕТ В НАЛИЧИИ';
      addButton.setAttribute('aria-label', 'Нет в наличии');
      addButton.disabled = true;
    }
    for (const name of ['minus', 'plus', 'add-btn']) {
      clone.querySelector('.' + name).addEventListener('click', event => {
        event.stopPropagation();
        activeCard.querySelector('.' + name).click();
        syncPurchase();
      });
    }
    $('flowerPurchase').replaceChildren(clone);
  }
  function openProduct(product, card) {
    purchaseObserver?.disconnect();
    activeCard = card;
    $('popup').dataset.available = card.dataset.available;
    const replacement = card.querySelector('.flower-replacement');
    if (replacement) {
      const mainTitle = [...card.querySelectorAll('.product-title-word')].map(word => word.textContent).join(' ');
      $('popupTitle').replaceChildren(document.createTextNode(mainTitle + ' '), replacement.cloneNode(true));
    }
    const image = $('popupImage');
    cancelPopupPhoto();
    const generation = popupPhotoGeneration;
    image.alt = product.title;
    const original = flowerPhotoUrl(product.image);
    const medium = flowerPhotoUrl(original, '800x0');
    const thumb = flowerPhotoUrl(original, '400x0');
    const placeholder = window.FlowerPrototype?.photoPlaceholder;
    const tile = card.querySelector('.product-image img');
    const preview = tile?.complete && tile.naturalWidth > 0 && tile.getAttribute('src') !== placeholder
      ? tile.getAttribute('src') : '';
    image.onerror = () => flowerPhotoFallback(image, original, placeholder);
    image.src = preview || medium || placeholder;
    if (preview && medium !== preview) {
      const loader = popupPhotoLoader = new Image();
      loader.decoding = 'async';
      loader.fetchPriority = 'high';
      loader.onload = async () => {
        if (typeof loader.decode === 'function') await loader.decode().catch(() => undefined);
        if (generation !== popupPhotoGeneration) return;
        popupPhotoUpgrade = {generation, src:medium};
        popupPhotoLoader = null;
        // Never replace a visible photo in the middle of the entrance.
        if (popupPhotoEntranceReady) flushPopupPhotoUpgrade();
      };
      loader.onerror = () => { if (generation === popupPhotoGeneration) popupPhotoLoader = null; };
      loader.src = medium;
    }
    syncPurchase();
    purchaseObserver = new MutationObserver(syncPurchase);
    purchaseObserver.observe(card.querySelector('.product-right'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'aria-label', 'class'] });
  }
  let infoEntrance=null;
  function openData(origin=null) {
    const from=origin?.isConnected ? origin.getBoundingClientRect() : null;
    const online = window.FlowerPrototype?.isOnline === true;
    $('flowerDataTitle').textContent = online ? 'Важная информация' : 'Таблица каталога';
    $('flowerDemoDataActions').hidden = online;
    $('flowerDataStatus').hidden = online;
    const dialog=$('flowerDataDialog');
    dialog.showModal();
    infoEntrance?.cancel();
    infoEntrance=animateFlowerLauncherPanel(dialog,from);
  }
  $('flowerDataDialog').addEventListener('close',()=>{
    if(!$('flowerDataDialog').open){infoEntrance?.cancel();infoEntrance=null;}
  });
  function refreshAfterImport(rows) {
    category = ''; subtype = '';
    $('searchInput').value = '';
    applyCatalogProducts(rows);
    renderCategories(rows);
    applyProductSearch();
    updateCart();
  }
  $('closeFlowerData').addEventListener('click', () => {
    if ($('flowerDataDialog').open) $('flowerDataDialog').close();
  });
  $('flowerDataDialog').addEventListener('click', event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close();
  });
  $('downloadFlowerCSV').addEventListener('click', () => {
    const quote = value => '"' + String(value).replace(/"/g, '""') + '"';
    const rows = [['ID', 'Раздел', 'Подвид', 'Название', 'Фото'], ...currentProducts.map(p => [p.id, p.category, p.subtype, p.title, p.image])];
    const text = '\ufeff' + rows.map(row => row.map(quote).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'Каталог Цветов.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('flowerCSV').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    const status = $('flowerDataStatus'); status.classList.remove('error');
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Таблица должна быть меньше 5 МБ.');
      const rows = model.parseCatalogCSV(await file.text());
      refreshAfterImport(window.FlowerPrototype.replace(rows));
      status.textContent = `Загружено: ${rows.length}. Разделы и подвиды обновлены.`;
    } catch (error) { status.textContent = error.message; status.classList.add('error'); }
    event.target.value = '';
  });
  $('restoreFlowerDemo').addEventListener('click', () => {
    refreshAfterImport(window.FlowerPrototype.restore());
    $('flowerDataStatus').classList.remove('error');
    $('flowerDataStatus').textContent = 'Пример восстановлен.';
  });
  document.addEventListener('keydown', event => {
    if (event.target.classList?.contains('product') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault(); event.target.click();
    }
  });
  window.FlowerUI = { renderCategories, formatTileTitle, openProduct, openData, afterPanelPress, flushPopupPhotoUpgrade, finishProductEntrance,
    closeProduct: () => { cancelPopupPhoto(); purchaseObserver?.disconnect(); purchaseObserver = null; activeCard = null; },
    matches: card => (!category || card.dataset.flowerCategory === category) && (!subtype || card.dataset.flowerSubtype === subtype),
    matchesProduct: product => (!category || product.category === category) && (!subtype || product.subtype === subtype),
    hasSelection: () => Boolean(category || subtype),
    resetFilters: () => { category = ''; subtype = ''; renderCategories(); },
  };
})();
;

/* ========== 07. flower-orders.js ========== */
/* Отдельная запись заказов цветов; публичный A:F остаётся в flower-prototype.js. */
(() => {
  'use strict';
  const source = 'flowers-catalog-20444989-v2';
  const ordersSource = 'flowers-orders-20444989-v1';
  const seasonId = 'flowers-2026-2027';
  const endpoint = String(window.FLOWER_CATALOG_ENDPOINT || '').trim();
  const actions = new Set(['order_submit','order_lookup','order_contact_channel','chat_summaries','chat_activate','chat_payment_details',
    'chat_history','chat_send','chat_read','chat_recover','chat_attachment','chat_verify_access','realtime_session','chat_push_subscribe','chat3_session','chat3_sessions','chat3_activation','chat3_recover']);
  const orderIdPattern = /^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/;
  const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const statuses = new Set(['unpaid','debt','paid','issued']);
  const temporaryReadCodes = new Set(['CHAT3_UNAVAILABLE','CHAT3_ACTIVATION_STALE','CHAT3_BASELINE_REQUIRED','SERVER_UNAVAILABLE','CHAT_UNAVAILABLE','ORDERS_CONFIG_UNAVAILABLE','BUSY','REQUEST_TIMEOUT','NETWORK_ERROR']);
  let cachedConfig = null, configAt = 0, configRequest = null, configLease = null, chatAuthority=null;
  const nativeAuthority=()=>chatAuthority==='pocketbase-v3';

  function failure(message, code = 'FLOWER_ORDER_API') {
    return Object.assign(new Error(message), {code});
  }
  // Season Reset 3.0: the storage generation is immutable for a loaded page.
  // A new server generation opens a new namespace; old pending orders and chats remain archived locally.
  const checkoutMarker='flowerOnlineCheckoutGenerationV1:'+seasonId;
  try{sessionStorage.removeItem(checkoutMarker+':notice');}catch{}
  const checkoutPattern=/^reset3-[0-9]{13}-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const normalizeCheckoutGeneration=value=>value===undefined||value===''?'':typeof value==='string'&&checkoutPattern.test(value)?value:null;
  function storedCheckoutGeneration(){try{return normalizeCheckoutGeneration(localStorage.getItem(checkoutMarker)??'')??'';}catch{return '';}}
  let pageCheckoutGeneration=storedCheckoutGeneration();
  const checkoutGeneration=()=>pageCheckoutGeneration;
  // Read-only fence for background catalogue responses; never trigger a reload.
  const checkoutScopeCurrent=()=>storedCheckoutGeneration()===pageCheckoutGeneration&&!checkoutReloadPending&&!checkoutRejected()&&!clientCacheRetired();
  const checkoutScopedKey=key=>pageCheckoutGeneration?key+':checkout:'+pageCheckoutGeneration:key;
  let rejectedCheckoutKey=checkoutScopedKey(checkoutMarker+':rejected');
  let checkoutReloadPending=false;
  // Buyer-only calendar: deadlines are authoritative config, bound to this immutable checkout generation.
  let windowKey=checkoutScopedKey('flowerClientWindowV1:'+seasonId);
  let retiredKey=checkoutScopedKey('flowerClientCacheRetiredV1:'+seasonId);
  let attachmentNamesKey=checkoutScopedKey('flowerChatAttachmentCacheNamesV1');
  let scopeSuffix=pageCheckoutGeneration?':checkout:'+pageCheckoutGeneration:'';
  const exactOrderKeys=new Set(['flowerOnlineSavedOrdersV1','flowerOnlineOrderDraftV1','flowerOnlinePendingOrderV1',
    'flowerOnlinePendingSheetV1','flower:payment-view:v1','flowerChatAttachmentCacheNamesV1','flowerOnlineChatHistoryLruV1:'+seasonId]);
  const orderPrefixes=['flowerOnlineChatHistoryV1:'+seasonId+':','flowerChatReadV1:'+seasonId+':',
    'flowerOnlinePendingChatV1:','flowerChannelIntentV1:','flowerChatPushWelcomeDismissedV2:'];
  // Empty device only. Existing orders, pending sends, proof caches or a retired
  // generation must keep the original reload boundary, never migrate to a new scope.
  function emptyOrderNamespace(allowTypedDraft=false){
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i)||'';
        if(key==='flowerOnlineOrderDraftV1'&&allowTypedDraft)continue;
        if(key.includes(':checkout:')||key.startsWith(checkoutMarker)||
           key.startsWith('flowerClientWindowV1:')||key.startsWith('flowerClientCacheRetiredV1:')||
           exactOrderKeys.has(key)||orderPrefixes.some(prefix=>key.startsWith(prefix)))return false;
      }
      return true;
    }catch{return false;}
  }
  const cleanAtBoot=!pageCheckoutGeneration&&emptyOrderNamespace();
  function adoptFirstCheckout(next){
    if(!next||pageCheckoutGeneration||!cleanAtBoot||cachedConfig||checkoutReloadPending||
       storedCheckoutGeneration()||!emptyOrderNamespace(true))return false;
    try{
      localStorage.setItem(checkoutMarker,next);
      if(localStorage.getItem(checkoutMarker)!==next)return false;
    }catch{return false;}
    pageCheckoutGeneration=next;
    rejectedCheckoutKey=checkoutScopedKey(checkoutMarker+':rejected');
    windowKey=checkoutScopedKey('flowerClientWindowV1:'+seasonId);
    retiredKey=checkoutScopedKey('flowerClientCacheRetiredV1:'+seasonId);
    attachmentNamesKey=checkoutScopedKey('flowerChatAttachmentCacheNamesV1');
    scopeSuffix=':checkout:'+next;
    clientWindow=readClientWindow();
    window.dispatchEvent(new Event('flower-first-checkout-scope'));
    return true;
  }
  const dateMs=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/.test(x)&&Number.isFinite(Date.parse(x))?Date.parse(x):0;
  function ownOrderKey(key){
    if(typeof key!=='string')return false;
    if(scopeSuffix){if(!key.endsWith(scopeSuffix))return false;key=key.slice(0,-scopeSuffix.length);}
    else if(/:checkout:reset3-[0-9]{13}-[0-9a-f-]{36}$/i.test(key))return false;
    return exactOrderKeys.has(key)||orderPrefixes.some(prefix=>key.startsWith(prefix));
  }
  function readClientWindow(){
    try{
      const data=JSON.parse(localStorage.getItem(windowKey)||'null');
      if(!data||data.generation!==pageCheckoutGeneration)return {};
      return {generation:pageCheckoutGeneration,chatAt:dateMs(data.chatAt)?data.chatAt:'',
        cacheAt:dateMs(data.cacheAt)?data.cacheAt:'',chatServerClosed:data.chatServerClosed===true,
        cacheServerRetired:data.cacheServerRetired===true};
    }catch{return {};}
  }
  let clientWindow=readClientWindow(),deadlineTimer=null,windowReady=false,retiredLocal=false,lastChatClosed=false,retireCleanupPromise=Promise.resolve();
  const hasRetiredMark=()=>{try{return localStorage.getItem(retiredKey)==='1';}catch{return false;}};
  const due=(stamp,server)=>!!dateMs(stamp)&&(server===true||Date.now()>=dateMs(stamp));
  const clientCacheRetired=()=>retiredLocal||hasRetiredMark()||due(clientWindow.cacheAt,clientWindow.cacheServerRetired);
  const clientChatClosed=()=>clientCacheRetired()||due(clientWindow.chatAt,clientWindow.chatServerClosed);
  function clientCacheFailure(){return failure('Сезон завершён. Старые заказы удалены из приложения. Корзина сохранена.','CLIENT_CACHE_RETIRED');}
  function clientChatFailure(){return failure('Срок переписки этого сезона закончился.','CHAT_SEASON_CLOSED');}
  function assertClientCacheActive(){if(clientCacheRetired())throw clientCacheFailure();}
  function assertClientChatOpen(){assertClientCacheActive();if(clientChatClosed())throw clientChatFailure();}
  function validAttachmentName(name){return typeof name==='string'&&/^flower-chat-attachments-v1-[0-9a-f]{64}$/.test(name);}
  function rememberAttachmentCacheName(name){
    if(!validAttachmentName(name)||clientCacheRetired())return;
    try{
      const old=JSON.parse(localStorage.getItem(attachmentNamesKey)||'[]');
      const names=Array.isArray(old)?old.filter(validAttachmentName):[];
      if(!names.includes(name))localStorage.setItem(attachmentNamesKey,JSON.stringify([...names,name]));
    }catch{}
  }
  // Existing attachment names are hashes of the order proof and generation. Never
  // delete all CacheStorage or even all attachment caches; another generation may have opened.
  async function deleteRetiredAttachments(names,proofs,retiredNamesKey){
    if(!globalThis.caches)return;
    try{
      if(globalThis.crypto?.subtle)for(const proof of proofs){
        const scope=JSON.stringify([seasonId,proof.orderId,proof.chatToken,...(pageCheckoutGeneration?[pageCheckoutGeneration]:[])]);
        const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(scope));
        names.add('flower-chat-attachments-v1-'+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join(''));
      }
      try{if(names.size)localStorage.setItem(retiredNamesKey,JSON.stringify([...names]));}catch{}
      await Promise.all([...names].filter(validAttachmentName).map(name=>caches.delete(name).catch(()=>false)));
    }catch{}
  }
  function purgeRetiredClientCache(){
    if(storedCheckoutGeneration()!==pageCheckoutGeneration)return false;
    retiredLocal=true;
    const keys=[],names=new Set(),proofs=new Map();
    function collect(value){
      if(!value||typeof value!=='object')return;
      if(Array.isArray(value)){for(const row of value)collect(row);return;}
      if(orderIdPattern.test(String(value.orderId||''))&&tokenPattern.test(String(value.chatToken||'')))
        proofs.set(value.orderId+'|'+value.chatToken,{orderId:value.orderId,chatToken:value.chatToken});
    }
    try{
      // Fence before clearing so other tabs cannot resurrect this generation.
      localStorage.setItem(retiredKey,'1');
      for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(ownOrderKey(key))keys.push(key);}
      for(const key of keys){
        try{
          const data=JSON.parse(localStorage.getItem(key)||'null');
          if(key===attachmentNamesKey&&Array.isArray(data)){for(const name of data)if(validAttachmentName(name))names.add(name);}
          else collect(data);
          if(key===checkoutScopedKey('flowerOnlineSavedOrdersV1')||key.startsWith('flowerOnlineChatHistoryV1:'))collect(data);
        }catch{}
      }
      for(const key of keys)localStorage.removeItem(key);
      // Start exact-name deletion immediately; durable inventory survives a reload
      // until async cache deletion has had a chance to finish.
      const retiredNamesKey=retiredKey+':attachments';
      try{
        const previous=JSON.parse(localStorage.getItem(retiredNamesKey)||'[]');
        if(Array.isArray(previous))for(const name of previous)if(validAttachmentName(name))names.add(name);
      }catch{}
      // Inventory names are cached hashes, not access tokens. Compute the legacy
      // names before clearing the durable inventory; retained proofs are memory-only.
      if(names.size)localStorage.setItem(retiredNamesKey,JSON.stringify([...names]));
      retireCleanupPromise=deleteRetiredAttachments(names,proofs.values(),retiredNamesKey).then(()=>{
        try{localStorage.removeItem(retiredNamesKey);}catch{}
      });
      return localStorage.getItem(retiredKey)==='1';
    }catch{return false;}
  }
  function refreshClientWindow(reload=true){
    if(!endpoint||storedCheckoutGeneration()!==pageCheckoutGeneration)return;
    const alreadyRetired=retiredLocal;
    let durable=true;
    if(clientCacheRetired()&&!alreadyRetired)durable=purgeRetiredClientCache();
    const closed=clientChatClosed();
    if(deadlineTimer!==null){clearTimeout(deadlineTimer);deadlineTimer=null;}
    if(!clientCacheRetired()){
      const upcoming=[dateMs(clientWindow.chatAt),dateMs(clientWindow.cacheAt)].filter(at=>at>Date.now());
      if(upcoming.length)deadlineTimer=setTimeout(()=>refreshClientWindow(),Math.min(2147483000,Math.max(1,Math.min(...upcoming)-Date.now())));
    }
    const changed=closed!==lastChatClosed||(!alreadyRetired&&retiredLocal);
    lastChatClosed=closed;
    if(windowReady&&reload&&changed&&durable){
      // A single reload discards all open card/chat DOM and in-memory outboxes.
      // Let the exact attachment cleanup settle before leaving the page.
      if(retiredLocal)void Promise.race([retireCleanupPromise,new Promise(resolve=>setTimeout(resolve,1500))]).then(()=>{if(storedCheckoutGeneration()===pageCheckoutGeneration)window.location.reload();});
      else window.location.reload();
    }
  }
  function updateClientWindow(data){
    const resetGeneration=normalizeCheckoutGeneration(data.clientCacheResetGeneration);
    const next={...clientWindow,generation:pageCheckoutGeneration};
    let changes=false;
    // Ignore unsupported old server response; a valid blank explicitly removes an
    // unexecuted schedule, never revokes an already executed retirement.
    if(typeof data.clientCacheResetAt==='string'&&typeof data.clientCacheResetGeneration==='string'){
      if(data.clientCacheResetAt===''&&data.clientCacheResetGeneration===''){
        next.cacheAt='';next.cacheServerRetired=false;changes=true;
      }else if(resetGeneration===pageCheckoutGeneration&&dateMs(data.clientCacheResetAt)){
        next.cacheAt=data.clientCacheResetAt;next.cacheServerRetired=data.clientCacheRetired===true;changes=true;
      }
    }
    if(typeof data.clientChatCloseAt==='string'&&(data.clientChatCloseAt===''||dateMs(data.clientChatCloseAt))){
      next.chatAt=data.clientChatCloseAt;next.chatServerClosed=!!next.chatAt&&data.clientChatClosed===true;changes=true;
    }
    if(changes){
      clientWindow=next;
      let durable=false;try{localStorage.setItem(windowKey,JSON.stringify(next));durable=true;}catch{}
      refreshClientWindow(durable);
    }
  }
  function receiveClientRetirement(result){
    if(result?.checkoutGeneration!==pageCheckoutGeneration)return;
    if(dateMs(clientWindow.cacheAt)){
      clientWindow={...clientWindow,cacheServerRetired:true};
      try{localStorage.setItem(windowKey,JSON.stringify(clientWindow));}catch{}
      refreshClientWindow();
    }
  }
  function readWindowFromOtherTab(event){
    if(storedCheckoutGeneration()!==pageCheckoutGeneration)return;
    if(event.key===windowKey){clientWindow=readClientWindow();refreshClientWindow();}
    else if(event.key===retiredKey)refreshClientWindow();
    else if(clientCacheRetired()&&event.newValue!==null&&ownOrderKey(event.key)){
      // An old, in-flight callback cannot bring an expired order back.
      try{localStorage.removeItem(event.key);}catch{}
    }
  }
  window.addEventListener('storage',readWindowFromOtherTab);
  window.addEventListener('pageshow',()=>refreshClientWindow());
  window.addEventListener('focus',()=>refreshClientWindow());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshClientWindow();});
  refreshClientWindow(false);windowReady=true;
  function seasonUpdated(){return failure('Прежняя отправка не будет повторена. Корзина сохранена. Откройте каталог заново.','SEASON_UPDATED');}
  function newerCheckoutGeneration(next,previous){
    return !!next&&next!==previous&&(!previous||Number(next.slice(7,20))>Number(previous.slice(7,20)));
  }
  function reloadForCheckoutGeneration(next){
    if(checkoutReloadPending)return;
    checkoutReloadPending=true;
    if(!newerCheckoutGeneration(next,pageCheckoutGeneration))return; // Fail closed on a rollback, ambiguity or missing generation.
    try{
      const known=storedCheckoutGeneration();
      if(known&&known!==next&&!newerCheckoutGeneration(next,known)){
        if(!newerCheckoutGeneration(known,pageCheckoutGeneration))return;
        next=known;
      }
      if(storedCheckoutGeneration()!==next)localStorage.setItem(checkoutMarker,next);
      if(storedCheckoutGeneration()!==next)return;
      window.location.reload();
    }catch{} // Without durable storage never accept the stale generation or reload in a loop.
  }
  function assertCheckoutScope(){
    const known=storedCheckoutGeneration();
    if(newerCheckoutGeneration(known,pageCheckoutGeneration))reloadForCheckoutGeneration(known);
    if(checkoutReloadPending)throw seasonUpdated();
  }
  function verifyServerCheckoutGeneration(value){
    const received=normalizeCheckoutGeneration(value);
    if(received===null)throw failure('Не удалось проверить поколение оформления.','ORDERS_CONFIG_UNAVAILABLE');
    assertCheckoutScope();
    if(received!==pageCheckoutGeneration&&!adoptFirstCheckout(received)){reloadForCheckoutGeneration(received);throw seasonUpdated();}
    return received;
  }
  function rememberRejectedCheckout(){try{localStorage.setItem(rejectedCheckoutKey,'1');}catch{}}
  function checkoutRejected(){try{return localStorage.getItem(rejectedCheckoutKey)==='1';}catch{return false;}}
  window.addEventListener('storage',event=>{
    if(event.key!==checkoutMarker)return;
    const next=normalizeCheckoutGeneration(event.newValue??'');
    if(next&&newerCheckoutGeneration(next,pageCheckoutGeneration))reloadForCheckoutGeneration(next);
  });
  async function rejectStaleCheckout(lookupDeadline=0){
    rememberRejectedCheckout();
    // This GET is performed only after a stale checkout response, never a polling loop.
    try{if(!lookupDeadline||Date.now()<lookupDeadline)await getConfig({fresh:true,lookupDeadline});}catch{}
    checkoutReloadPending=true;throw seasonUpdated();
  }
  function isTemporaryReadFailure(error) {
    return temporaryReadCodes.has(typeof error==='string'?error:error?.code);
  }
  function serverUrl() {
    let url;
    try { url = new URL(endpoint); } catch { throw failure('Оформление в макете недоступно.', 'ORDERS_OFFLINE'); }
    if (url.origin !== 'https://script.google.com' ||
        !/^\/(?:macros\/s|a\/macros\/[^/]+\/s)\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) ||
        url.username || url.password || url.search || url.hash) {
      throw failure('Нужен адрес отдельного веб-приложения цветов.');
    }
    return url;
  }
  // A checkout lookup is read-only. Its deadline never extends a mutation or a chat request.
  const lookupBudgetMs=75000, lookupConfigMs=32000;
  function lookupRemaining(deadline,limit) {
    const ms=Math.min(limit,deadline-Date.now());
    if(ms<=0)throw failure('Сервер отвечает слишком долго.','REQUEST_TIMEOUT');
    return ms;
  }
  function lookupWait(work,deadline){
    // A caller may join a config request that other consumers still need. Stop
    // waiting at its own deadline without cancelling the shared background read.
    let ms;
    try{ms=lookupRemaining(deadline,lookupBudgetMs);}
    catch(error){void work.catch(()=>{});throw error;} // Observe even a flight that lost its caller's last millisecond.
    let timer;
    return Promise.race([work,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(failure('Сервер отвечает слишком долго.','REQUEST_TIMEOUT')),ms);
    })]).finally(()=>clearTimeout(timer));
  }
  async function readJson(url, options, timeoutMs, checkoutRead=false, lease=null) {
    const controller = new AbortController();
    const abort=()=>controller.abort();
    let timer=setTimeout(abort,timeoutMs);
    if(lease){
      let until=performance.now()+timeoutMs;
      lease.extend=ms=>{
        const next=performance.now()+ms;
        if(next<=until||controller.signal.aborted)return;
        until=next;clearTimeout(timer);timer=setTimeout(abort,ms);
      };
    }
    try {
      const response = await fetch(url.href, {
        ...options, signal:controller.signal, credentials:'omit', redirect:'follow',
        cache:'no-store', referrerPolicy:'no-referrer',
      });
      if (!response.ok) throw Object.assign(failure('Сервис заказов временно недоступен.','NETWORK_ERROR'), {httpStatus:response.status});
      try{return await response.json();}
      catch(error){
        if(checkoutRead&&error?.name==='SyntaxError')throw failure('Сервис вернул некорректный ответ.','LOOKUP_RESPONSE_INVALID');
        if(options.method==='GET'&&error?.name==='SyntaxError')throw Object.assign(failure(error.message,'NETWORK_ERROR'),{invalidJson:true});
        throw error;
      }
    } catch (error) {
      if (error?.name === 'AbortError') throw failure('Сервер отвечает слишком долго.', 'REQUEST_TIMEOUT');
      if(error?.code)throw error;
      throw failure(error?.message||'Не удалось получить ответ сервера цветов.','NETWORK_ERROR');
    } finally {
      clearTimeout(timer);
    }
  }
  async function getConfig({fresh = false, lookupDeadline=0, checkoutRead=false} = {}) {
    assertCheckoutScope();
    if (!fresh && cachedConfig && Date.now() - configAt < 15000) return cachedConfig;
    const callerDeadline=lookupDeadline||Date.now()+12000;
    lookupRemaining(callerDeadline,lookupBudgetMs); // Expired caller: do not create a shared GET.
    if (configRequest) {
      // Extend the physical GET, not the original caller's deadline.
      if(checkoutRead)configLease.extend?.(lookupRemaining(callerDeadline,30000));
      return lookupWait(configRequest,callerDeadline);
    }
    const url = serverUrl();
    url.searchParams.set('chat','1');
    url.searchParams.set('action','config');
    const lease={};configLease=lease;
    configRequest = (async () => {
      const data = await readJson(url,{method:'GET'},lookupDeadline?lookupRemaining(lookupDeadline,lookupConfigMs):12000,!!lookupDeadline,lease);
      if(data?.source===source&&data.success===false&&data.code==='ORDERS_CONFIG_UNAVAILABLE')
        throw failure(data.message||data.error||'Настройки временно недоступны.','ORDERS_CONFIG_UNAVAILABLE');
      if (data?.source !== source || data.ordersSource !== ordersSource ||
          data.apiVersion !== ordersSource || data.seasonId !== seasonId || data.success !== true ||
          typeof data.prepared !== 'boolean' || typeof data.ordersEnabled !== 'boolean' ||
          typeof data.chatEnabled !== 'boolean') {
        throw failure('Сервер не относится к этому сезону каталога цветов.');
      }
      const generation=verifyServerCheckoutGeneration(data.checkoutGeneration);
      updateClientWindow(data);
      if(data.chatAuthority==='pocketbase-v3')chatAuthority='pocketbase-v3';else if(data.chatAuthority==null||data.chatAuthority==='legacy'){if(chatAuthority===null)chatAuthority='legacy';}else throw failure('Неизвестный режим чата.','CHAT3_UNAVAILABLE');
      cachedConfig = Object.freeze({...data,checkoutGeneration:generation});
      configAt = Date.now();
      if(!data.prepared||!data.ordersEnabled)lastOpenLookupAt=0;
      return cachedConfig;
    })().finally(()=>{configRequest=null;configLease=null;});
    // A short/background waiter can time out while checkout still owns the GET.
    return lookupWait(configRequest,callerDeadline);
  }

  // Candidate Chat3 transport. Grants never leave this page's memory.
  const nativeActions=new Set(['chat_history','chat_send','chat_read','chat_attachment','chat_summaries','chat_activate','chat_payment_details','chat_recover','realtime_session']);
  const nativeOrigin='https://server-flower.duckdns.org',nativeGrants=new Map(),nativeInflight=new Map();
  const nativeKey=p=>p.orderId+':'+p.chatToken;
  const nativeEpoch=p=>nativeGrants.get(nativeKey(p))?.epoch||'';
  const nativeError=(code='CHAT3_UNAVAILABLE',message='Чат временно недоступен. Повторите запрос.')=>failure(message,code);
  function checkedGrant(g,p){
    if(g?.success===false)throw nativeError(g.code,g.message||g.error);
    if(!(g?.success===true&&g.chatAuthority==='pocketbase-v3'&&g.role==='client'&&g.apiBase===nativeOrigin&&
      g.seasonId===seasonId&&g.orderId===p.orderId&&g.expiresIn===900&&isToken(p.chatToken)&&
      /^[A-Za-z0-9._:-]{8,64}$/.test(g.epoch)&&/^[a-z0-9]{15}$/.test(g.threadRecordId)&&
      typeof g.orderBirth==='string'&&Number.isFinite(Date.parse(g.orderBirth))&&typeof g.token==='string'&&g.token.length>40&&!/\s/.test(g.token)))throw nativeError();
    const cache={...g,until:Date.now()+840000},old=nativeGrants.get(nativeKey(p));
    if(old?.epoch===cache.epoch&&old.orderBirth===cache.orderBirth&&old.sourceVersion>cache.sourceVersion&&old.until>Date.now()+30000)return old;
    nativeGrants.set(nativeKey(p),cache);return cache;
  }
  // Foreground chat uses the already-in-flight proof whenever possible. A pending batch can promote one proof without duplicating it.
  let grantBatch=[],grantBatchTimer=null;
  const grantWork=new Map(), foregroundGrants=new Map();
  const slowBulkMinimum=4, foregroundGraceMs=350;
  function sheetSingleGrant(p){
    return sheetPost('chat3_session',{orderId:p.orderId,chatToken:p.chatToken},{timeoutMs:35000});
  }
  function scheduledGrant(p){
    return new Promise((resolve,reject)=>{
      const entry={p,key:nativeKey(p),resolve,reject,bulkSize:0,winner:null};
      grantWork.set(entry.key,entry);
      grantBatch.push(entry);
      if(grantBatchTimer===null)grantBatchTimer=setTimeout(flushGrantBatch,0);
    });
  }
  function clearGrantWork(entry){
    if(grantWork.get(entry.key)===entry)grantWork.delete(entry.key);
  }
  async function fulfillSingleGrant(entry){
    try{entry.resolve(checkedGrant(await sheetSingleGrant(entry.p),entry.p));}
    catch(error){entry.reject(error);}finally{clearGrantWork(entry);}
  }
  async function flushGrantBatch(){
    grantBatchTimer=null;const batch=grantBatch.splice(0,10);
    if(grantBatch.length)grantBatchTimer=setTimeout(flushGrantBatch,0);
    if(!batch.length)return;
    if(batch.length===1){await fulfillSingleGrant(batch[0]);return;}
    for(const entry of batch)entry.bulkSize=batch.length;
    try{
      const response=await sheetPost('chat3_sessions',{orders:batch.map(({p})=>({orderId:p.orderId,chatToken:p.chatToken}))},{timeoutMs:35000});
      if(response?.success!==true||response.seasonId!==seasonId||!Array.isArray(response.sessions)||!Array.isArray(response.summaryFailures))throw nativeError();
      for(const entry of batch){try{
        const {p,resolve}=entry;
        // A validated foreground receipt already satisfied the shared proof. Do not cache the older bulk response.
        if(entry.winner){resolve(entry.winner);continue;}
        const matched=response.sessions.filter(g=>g.orderId===p.orderId),errors=response.summaryFailures.filter(e=>e.orderId===p.orderId);
        if(matched.length!==1||errors.length)throw nativeError(errors.length===1?errors[0].code:'CHAT3_UNAVAILABLE');
        resolve(checkedGrant(matched[0],p));
      }catch(error){entry.reject(error);}}
    }catch(error){for(const {reject} of batch)reject(error);}
    finally{for(const entry of batch)clearGrantWork(entry);}
  }
  function prioritizeSlowBulk(p,key,waiting,entry){
    // This bounded escape hatch is only for an actual send waiting on a large, already-dispatched bulk request.
    // If bulk finishes promptly, don't send any extra request. The message itself is never retried here.
    let settled=false,started=false,bulkFailed=false,foregroundFailed=false,foregroundError;
    const task=new Promise((resolve,reject)=>{
      const timer=setTimeout(async()=>{
        if(settled||document.hidden||navigator.onLine===false)return;
        started=true;
        try{
          const response=await sheetSingleGrant(p);
          if(settled)return;
          const grant=checkedGrant(response,p);
          entry.winner=grant;
          entry.resolve(grant); // Also release history / realtime waiters for this exact access proof.
          settled=true;resolve(grant);
        }catch(error){
          foregroundFailed=true;foregroundError=error;
          if(!settled&&bulkFailed){settled=true;reject(error);}
        }
      },foregroundGraceMs);
      void waiting.then(grant=>{
        if(!settled){settled=true;clearTimeout(timer);resolve(grant);}
      },error=>{
        bulkFailed=true;
        if(!settled&&(!started||foregroundFailed)){settled=true;clearTimeout(timer);reject(foregroundFailed?foregroundError:error);}
      });
    }).finally(()=>{if(foregroundGrants.get(key)===task)foregroundGrants.delete(key);});
    foregroundGrants.set(key,task);return task;
  }
  async function nativeGrant(p,force=false,priority=''){
    if(!isOrderId(p?.orderId)||!isToken(p?.chatToken))throw nativeError('CHAT_ACCESS_DENIED');
    const key=nativeKey(p),cached=nativeGrants.get(key);
    if(!force&&cached?.until>Date.now()+30000)return cached;
    if(foregroundGrants.has(key))return foregroundGrants.get(key);
    const waiting=nativeInflight.get(key);
    if(waiting){
      if(!force&&priority){
        const entry=grantWork.get(key),queued=entry?grantBatch.indexOf(entry):-1;
        if(queued!==-1){grantBatch.splice(queued,1);void fulfillSingleGrant(entry);}
        else if(priority==='send'&&entry?.bulkSize>=slowBulkMinimum)return prioritizeSlowBulk(p,key,waiting,entry);
      }
      return waiting;
    }
    const task=force||priority?sheetSingleGrant(p).then(g=>checkedGrant(g,p)):scheduledGrant(p);
    nativeInflight.set(key,task);try{return await task;}finally{if(nativeInflight.get(key)===task)nativeInflight.delete(key);}
  }
  async function prewarmChatAccess(p,stillOpen=()=>true){
    if(document.hidden||navigator.onLine===false||!stillOpen())return;
    if(chatAuthority===null)await getConfig();
    if(nativeAuthority()&&!document.hidden&&navigator.onLine!==false&&stillOpen())await nativeGrant(p,false,'open');
  }
  async function nativeCall(path,grant,payload){
    assertCheckoutScope();
    if(!['history','send','read','attachment','summaries'].includes(path))throw nativeError();
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(nativeOrigin+'/api/flowers/chat3/'+path,{method:'POST',credentials:'omit',
        redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,
        headers:{Authorization:grant.token,'Content-Type':'application/json'},
        body:JSON.stringify({orderId:grant.orderId,birth:grant.orderBirth,...payload})});
      const data=await response.json().catch(()=>null);
      if(!response.ok||data?.success!==true){
        const code=typeof data?.code==='string'?data.code:'CHAT3_UNAVAILABLE';
        throw Object.assign(nativeError(code,data?.message||data?.error),{httpStatus:response.status});
      }
      if(path==='history'||path==='send'||path==='summaries'){
        if((path!=='summaries'&&data.epoch!==grant.epoch)||data.order?.orderId!==grant.orderId||data.order?.createdAt!==grant.orderBirth||data.order?.seasonId!==seasonId||
          data.summary?.orderId!==grant.orderId)throw nativeError();
      }else if(data.orderId!==grant.orderId||(path==='read'&&data.orderCreatedAt!==grant.orderBirth))throw nativeError();
      if(data.messages&&(!Array.isArray(data.messages)||data.messages.some(m=>m.orderBirth!==grant.orderBirth||
        m.orderId!==grant.orderId||m.seasonId!==seasonId)))throw nativeError();
      if(path==='send'&&(!data.message||data.message.orderBirth!==grant.orderBirth||data.message.orderId!==grant.orderId||data.message.seasonId!==seasonId||data.message.sender!=='client'||data.message.clientMessageId!==payload.clientMessageId))throw nativeError();
      return data;
    } catch(error){if(error?.code)throw error;throw nativeError(error?.name==='AbortError'?'REQUEST_TIMEOUT':'NETWORK_ERROR');}
    finally{clearTimeout(timer);}
  }
  async function nativeRequest(path,p,payload,grant=null){
    grant=grant||await nativeGrant(p);
    try{return await nativeCall(path,grant,payload);}
    catch(error){
      if(error.httpStatus!==401&&error.httpStatus!==403&&error.code!=='CHAT3_ACTIVATION_STALE')throw error;
      const refreshed=await nativeGrant(p,true);
      if(refreshed.orderBirth!==grant.orderBirth||refreshed.epoch!==grant.epoch)throw nativeError('CHAT_ACCESS_DENIED');
      return nativeCall(path,refreshed,payload);
    }
  }
  async function nativeHistory(p,cursor='',first=null,grant=null){
    let result=first;
    if(!result){
      try{result=await nativeRequest('history',p,cursor?{afterMessageId:cursor}:{},grant);}
      catch(error){if(error.code!=='INVALID_CURSOR'||!cursor)throw error;result=await nativeRequest('history',p,{},grant);}
    }
    const mode=result.messagesMode,rows=[...result.messages],seen=new Set(rows.map(m=>m.messageId));
    let pages=0,tail=result.historyCursor;
    while(result.more){
      if(!tail||++pages>40)throw nativeError();
      const next=await nativeRequest('history',p,{afterMessageId:tail},grant);
      if(!next.historyCursor||next.historyCursor===tail||next.messages.some(m=>seen.has(m.messageId)))throw nativeError();
      for(const row of next.messages){rows.push(row);seen.add(row.messageId);}
      tail=next.historyCursor;result={...result,...next};
    }
    return {...first,...result,messagesMode:mode,messages:rows,historyCursor:tail,more:false,
      ...(first?.message?{message:first.message,duplicate:first.duplicate}:{})};
  }
  // Match a server-issued card to the current authenticated order facts. Never manufacture a local card.
  function paymentSatisfied(r,legacy=false){
    const o=r?.order;if(!o||!Number.isFinite(o.debt)||o.debt<0)return false;
    return o.debt===0||Array.isArray(r.messages)&&r.messages.some(m=>m.type==='payment_card'&&['seller','system'].includes(m.sender)&&
      m.snapshot?.orderId===o.orderId&&m.snapshot?.seasonId===o.seasonId&&
      (m.snapshot.createdAt===o.createdAt||(m.snapshot.createdAt===undefined&&(legacy?
        Number.isFinite(Date.parse(m.createdAt))&&Date.parse(m.createdAt)>=Date.parse(o.createdAt):m.orderBirth===o.createdAt)))&&
      m.snapshot?.debt===o.debt&&m.snapshot?.total===o.total&&m.snapshot?.prepayment===o.prepayment);
  }
  const activationAcks=new Map(); // Only ephemeral grants, never durable storage.
  async function nativePost(action,p,options){
    if(action==='chat_summaries'){
      const orders=(p.orders||[]).slice(0,10),summaries=[],summaryFailures=[];
      await Promise.all(orders.map(async proof=>{
        try{summaries.push(await nativeRequest('summaries',proof,{}));}
        catch(error){summaryFailures.push({orderId:proof.orderId,code:error?.code||'CHAT3_UNAVAILABLE'});}
      }));
      return {success:true,seasonId,summaries,summaryFailures};
    }
    if(action==='realtime_session')return nativeGrant(p);
    if(action==='chat_recover'){
      const g=await sheetPost('chat3_recover',{orderId:p.orderId,phone:p.phone});
      const proof={orderId:p.orderId,chatToken:g.chatToken},grant=checkedGrant(g,proof);
      const history=await nativeHistory(proof,'',null,grant);
      if(history.order?.createdAt!==g.orderBirth||history.order?.orderId!==p.orderId)throw nativeError();
      return {...history,chatToken:proof.chatToken,...(g.contactChannel==='max'?{contactChannel:'max'}:{})};
    }
    if(action==='chat_activate'||action==='chat_payment_details'){
      const mode=action==='chat_payment_details'?'details':'explicit';
      const activation={orderId:p.orderId,chatToken:p.chatToken,activationMode:mode,
        ...(p.operationId?{operationId:p.operationId,orderBirth:p.orderBirth,checkoutGeneration:p.checkoutGeneration}:{}),
        ...(p.addonReceipt?{addonReceipt:p.addonReceipt}:{}),...(Number.isInteger(p.greetingHour)?{greetingHour:p.greetingHour}:{})};
      const ackKey=p.operationId?nativeKey(p)+':'+p.operationId:'';
      const prior=ackKey&&activationAcks.get(ackKey);
      let g,grant,result;
      if(prior&&prior.grant.until>Date.now()+30000){g=prior.g;grant=prior.grant;}
      // Only a transient transport failure gets one retry. A confirmed grant is retained:
      // losing the following PB history cannot re-issue the activation write.
      for(let attempt=0;;attempt++){
        try{
          if(!grant){
            g=await sheetPost('chat3_activation',activation);grant=checkedGrant(g,p);
            if(p.operationId){if(g.operationId!==p.operationId||g.orderBirth!==p.orderBirth||g.checkoutGeneration!==p.checkoutGeneration)throw nativeError('CHAT_ACTIVATION_UNCONFIRMED');
              activationAcks.set(ackKey,{g,grant});if(activationAcks.size>16)activationAcks.delete(activationAcks.keys().next().value);}
          }
          result=await nativeHistory(p,p.chatEpoch===grant.epoch?p.afterMessageId||'':'',null,grant);
          break;
        }catch(error){
          const transport=error?.httpStatus!=null?[408,425,429,500,502,503,504].includes(error.httpStatus):
            ['NETWORK_ERROR','REQUEST_TIMEOUT'].includes(error?.code);
          if(p.operationId||action!=='chat_payment_details'||attempt||!transport||document.hidden||navigator.onLine===false)throw error;
          console.warn('Flower chat: temporary activation transport',grant?'history':'activation',error?.code||'NETWORK_ERROR');
          await new Promise(resolve=>setTimeout(resolve,300));
          assertCheckoutScope();assertClientChatOpen();
          if(document.hidden||navigator.onLine===false)throw error;
        }
      }
      // Preserve approved 3-second typing animation only for a newly committed, actual starter group.
      // An existing chat or a retry must not replay the animation.
      const created=g.activationRequested===true&&typeof g.activationEventId==='string'&&g.activationEventId.startsWith('start_')&&
        result.messages.some(row=>row.eventId===g.activationEventId&&row.messageId===g.activationEventId+'_0'&&row.sender==='client');
      if(p.operationId&&!paymentSatisfied(result)){
        // A first ordinary text can activate the thread before the starter. Active alone proves no card.
        const ack=await sheetPost('chat3_activation',{...activation,ensurePayment:true});
        const fixed=checkedGrant(ack,p);
        if(ack.paymentReconciled!==true||ack.operationId!==p.operationId||ack.orderBirth!==p.orderBirth||
           ack.checkoutGeneration!==p.checkoutGeneration||fixed.epoch!==grant.epoch)throw nativeError('CHAT_PAYMENT_UNCONFIRMED');
        result=await nativeHistory(p,'',null,fixed);
        if(!paymentSatisfied(result))throw nativeError('CHAT_PAYMENT_UNCONFIRMED','Сервер не подтвердил карточку оплаты. Заказ сохранён.');
      }
      if(ackKey)activationAcks.delete(ackKey);
      return {...result,operationId:g.operationId,orderBirth:g.orderBirth,checkoutGeneration:g.checkoutGeneration,duplicate:!created,_starterEventId:created?g.activationEventId:'',
        addonDelivered:g.addonDelivered===true,addonRequestId:g.addonRequestId,
        // Existing GS receipt field, for presentation only. It never authorizes chat or unsent facts.
        _addonEventId:g.addonDelivered===true&&g.addonRequestId===p.addonReceipt?.requestId?g.addonEventId:''};
    }
    if(action==='chat_history'){
      const grant=await nativeGrant(p);return nativeHistory(p,p.chatEpoch===grant.epoch?p.afterMessageId||'':'',null,grant);
    }
    if(action==='chat_read'){
      if(typeof p.throughMessageId!=='string'||!p.throughMessageId)throw nativeError('INVALID_CURSOR');
      return nativeRequest('read',p,{throughMessageId:p.throughMessageId});
    }
    if(action==='chat_attachment')return nativeRequest('attachment',p,{attachmentId:p.attachmentId});
    if(action==='chat_send'){
      const grant=await nativeGrant(p,false,options?.foreground===true?'send':'');
      const body={clientMessageId:p.clientMessageId,text:p.text,...(p.attachment?{attachment:p.attachment}:{}),
        ...(p.chatEpoch===grant.epoch&&p.afterMessageId?{afterMessageId:p.afterMessageId}:{})};
      let result;
      try{result=await nativeRequest('send',p,body,grant);}
      catch(error){if(error.code!=='INVALID_CURSOR'||!body.afterMessageId)throw error;delete body.afterMessageId;result=await nativeRequest('send',p,body,grant);}
      return nativeHistory(p,'',result,grant);
    }
    throw nativeError();
  }
  async function post(action,payload,options={}){
    assertCheckoutScope();
    if(nativeActions.has(action)){
      if(chatAuthority===null)await getConfig();
      assertClientChatOpen();
      if(nativeAuthority()){const result=await nativePost(action,payload,options);assertCheckoutScope();assertClientChatOpen();return result;}
    }
    const result=await sheetPost(action,payload,options);
    if(nativeActions.has(action))assertClientChatOpen();
    if(nativeActions.has(action)&&result?.success===false&&result.code==='CHAT3_CLIENT_REQUIRED'){
      await getConfig({fresh:true});
      if(nativeAuthority()){const native=await nativePost(action,payload,options);assertCheckoutScope();assertClientChatOpen();return native;}
    }
    if(payload?.operationId&&['chat_activate','chat_payment_details'].includes(action)&&result?.success===true){
      const scoped=x=>x?.success===true&&x.operationId===payload.operationId&&x.checkoutGeneration===payload.checkoutGeneration&&
        x.orderBirth===payload.orderBirth&&x.order?.createdAt===payload.orderBirth&&x.order?.orderId===payload.orderId&&
        x.order?.seasonId===seasonId&&x.summary?.orderId===payload.orderId&&x.summary?.isActive===true&&x.messagesMode==='full';
      if(!scoped(result))throw nativeError('CHAT_ACTIVATION_UNCONFIRMED');
      if(!paymentSatisfied(result,true)){
        const fixed=await sheetPost(action,{...payload,ensurePayment:true},options);
        assertCheckoutScope();assertClientChatOpen();
        if(fixed?.success===false)return fixed;
        if(!scoped(fixed)||fixed.paymentReconciled!==true||!paymentSatisfied(fixed,true))throw nativeError('CHAT_PAYMENT_UNCONFIRMED');
        return fixed;
      }
    }
    return result;
  }

  let lastOpenLookupAt=0, lastOpenLookupPhone='';
  function checkoutHint(phone){
    const age=Date.now()-lastOpenLookupAt;
    return !checkoutReloadPending&&!checkoutRejected()&&pageCheckoutGeneration&&
      storedCheckoutGeneration()===pageCheckoutGeneration&&lastOpenLookupAt>0&&age>=0&&age<120000&&
      lastOpenLookupPhone!==''&&lastOpenLookupPhone===normalizeComparablePhone(phone);
  }
  // Fast known-device checkout: an actual open lookup or the original 15s
  // CONFIG cache can cover the client-side preflight. The normal server still
  // checks preparation, checkout generation, F1, identity and basket.
  function knownNormalConfigHint(phone,generation,proof){
    if(!pageCheckoutGeneration||generation!==pageCheckoutGeneration||!checkoutScopeCurrent()||
       !isOrderId(proof?.orderId)||!isToken(proof?.chatToken))return false;
    if(cachedConfig&&(!cachedConfig.prepared||!cachedConfig.ordersEnabled))return false;
    const age=Date.now()-configAt;
    return checkoutHint(phone)||Boolean(cachedConfig?.prepared===true&&cachedConfig?.ordersEnabled===true&&
      cachedConfig.checkoutGeneration===generation&&age>=0&&age<15000);
  }
  // Both attempts can promote an already-running short read; no parallel config GET.
  // Never retry an invalid contract, unknown authority or a closed season.
  async function checkoutConfig(){
    for(let attempt=0;;attempt++){
      assertCheckoutScope();assertClientCacheActive();
      const fresh=!!(checkoutRejected()||(cachedConfig&&(!cachedConfig.prepared||!cachedConfig.ordersEnabled)));
      try{
        return await getConfig({fresh,lookupDeadline:Date.now()+30000,checkoutRead:true});
      }catch(error){
        const temporary=!error?.invalidJson&&(error?.httpStatus!=null?lookupTemporary(error):
          ['NETWORK_ERROR','REQUEST_TIMEOUT','ORDERS_CONFIG_UNAVAILABLE'].includes(error?.code));
        if(attempt||!temporary||document.hidden||navigator.onLine===false)throw error;
        await new Promise(resolve=>setTimeout(resolve,1200));
        if(document.hidden||navigator.onLine===false)throw error;
      }
    }
  }
  async function sheetPost(action, payload, {timeoutMs = 30000, retry = false, lookupDeadline=0, lookupCurrent=null, knownNormal=false} = {}) {
    if (!actions.has(action)) throw failure('Неизвестное действие каталога цветов.');
    // Chat / realtime requests are authenticated and checked by Apps Script.
    // A separate public settings request must not delay every chat operation.
    const scopedCheckout=action==='order_submit'||action==='order_lookup';
    let wirePayload=payload;
    if (scopedCheckout) {
      let config;
      try {
        // Both actual server routes enforce preparation, generation and retirement.
        // Look up a known scope without a redundant config GET. A retry of the
        // exact durable request must be able to retrieve its receipt even if F1 closed.
        // Legacy (empty) / rejected scopes still use the full authoritative config.
        const pinned=pageCheckoutGeneration&&storedCheckoutGeneration()===pageCheckoutGeneration&&!checkoutRejected();
        config=pinned&&(action==='order_lookup'||retry||checkoutHint(payload?.phone)||
          (action==='order_submit'&&knownNormal===true&&payload.mode==='normal'&&
           knownNormalConfigHint(payload.phone,payload.checkoutGeneration,payload.customerOrderProof)))
          ? {prepared:true,ordersEnabled:action==='order_submit',checkoutGeneration:pageCheckoutGeneration}
          : action==='order_submit' ? await checkoutConfig() : await getConfig({fresh:checkoutRejected(),lookupDeadline,checkoutRead:action==='order_lookup'});
        if(action==='order_lookup')lastOpenLookupAt=0;
        if(checkoutRejected())throw seasonUpdated();
        assertClientCacheActive();
        if (!config.prepared) throw failure('Владелец ещё не подготовил заказы цветов.', 'ORDERS_NOT_PREPARED');
      } catch (error) {
        if (action === 'order_lookup') throw lookupFailure(error, 'CONFIG');
        throw error;
      }
      const supplied=normalizeCheckoutGeneration(payload?.checkoutGeneration);
      if(action==='order_submit'||payload?.checkoutGeneration!==undefined){
        if(supplied===null||supplied!==config.checkoutGeneration)throw seasonUpdated();
      }
      if(action==='order_lookup'&&config.checkoutGeneration)wirePayload={...payload,checkoutGeneration:config.checkoutGeneration};
      if (action === 'order_submit') {
        if (!config.ordersEnabled && !retry) throw failure('Каталог закрыт.', 'ORDERS_PAUSED');
        if (!uuidPattern.test(String(payload?.clientRequestId || ''))) throw failure('Не удалось сохранить идентификатор отправки.');
      }
    }
    try {
      assertCheckoutScope();
      if(action==='order_lookup'&&lookupDeadline){
        if(document.hidden){await pauseLookupRetry(0,lookupDeadline);if(document.hidden)throw failure('Проверка приостановлена.','LOOKUP_PAUSED');}
        lookupRemaining(lookupDeadline,lookupBudgetMs);
      }
      if(action==='order_lookup'&&lookupCurrent&&!lookupCurrent())throw failure('Номер изменён.','LOOKUP_PHONE_CHANGED');
      const result = await readJson(serverUrl(), {
        method:'POST', body:JSON.stringify({...wirePayload, source:ordersSource, action}),
      }, lookupDeadline&&action==='order_lookup'?lookupRemaining(lookupDeadline,timeoutMs):timeoutMs,action==='order_lookup');
      if(action==='order_lookup'&&lookupDeadline){
        if(document.hidden){await pauseLookupRetry(0,lookupDeadline);if(document.hidden)throw failure('Проверка приостановлена.','LOOKUP_PAUSED');}
        lookupRemaining(lookupDeadline,lookupBudgetMs);
      }
      if(action==='order_lookup'&&lookupCurrent&&!lookupCurrent())throw failure('Номер изменён.','LOOKUP_PHONE_CHANGED');
      if (result?.source !== source || result.ordersSource !== ordersSource || typeof result.success !== 'boolean') {
        throw failure('Не получено подтверждение от сервера цветов.');
      }
      if(scopedCheckout){
        // Never apply a late receipt or lookup to another checkout generation.
        if(result?.success===false&&result.code==='CLIENT_CACHE_RETIRED'){
          receiveClientRetirement(result);try{if(!lookupDeadline||Date.now()<lookupDeadline)await getConfig({fresh:true,lookupDeadline});}catch{}throw clientCacheFailure();
        }
        if(result?.success===false&&result.code==='SEASON_UPDATED')return await rejectStaleCheckout(lookupDeadline);
        assertClientCacheActive();
        assertCheckoutScope();
        if(result?.success===true&&normalizeCheckoutGeneration(result.checkoutGeneration)!==pageCheckoutGeneration)return await rejectStaleCheckout(lookupDeadline);
        if(action==='order_lookup'&&result?.success===true&&result.lookupVersion==='flowers-orders-v1'&&result.checkoutOpen===true){
          lastOpenLookupPhone=normalizeComparablePhone(payload?.phone);lastOpenLookupAt=Date.now();
        }
      }
      return result;
    } catch (error) {
      if (action === 'order_lookup') throw lookupFailure(error, 'LOOKUP');
      throw error;
    }
  }
  /* Botanical Order Reliability 1.0 — only the read-only checkout lookup retries. */
  function lookupFailure(error, stage) {
    const code = error?.code === 'FLOWER_ORDER_API' ? stage + '_RESPONSE' : safeLookupCode(error?.code);
    return Object.assign(failure('Не удалось проверить номер.', code), {
      lookupStage:stage, httpStatus:Number.isInteger(error?.httpStatus) ? error.httpStatus : undefined,
    });
  }
  function safeLookupCode(value) {
    return typeof value === 'string' && /^[A-Z][A-Z0-9_]{0,59}$/.test(value) ? value : 'LOOKUP_UNEXPECTED';
  }
  function lookupTemporary(error) {
    if (error?.httpStatus != null) {
      return [408, 425, 429].includes(error.httpStatus) || (error.httpStatus >= 500 && error.httpStatus <= 599);
    }
    return isTemporaryReadFailure(error);
  }
  async function pauseLookupRetry(ms,deadline) {
    const ready=()=>!document.hidden&&navigator.onLine!==false;
    if(ready())await new Promise(resolve=>setTimeout(resolve,Math.min(ms,lookupRemaining(deadline,lookupBudgetMs))));
    if(ready()||Date.now()>=deadline)return;
    // No silent retries from a background/offline tab. A short real visibility
    // or online transition can resume this one user action without polling.
    await new Promise(resolve=>{
      let timer;const finish=()=>{clearTimeout(timer);window.removeEventListener('online',check);document.removeEventListener('visibilitychange',check);resolve();};
      const check=()=>{if(ready())finish();};
      timer=setTimeout(finish,Math.min(8000,lookupRemaining(deadline,lookupBudgetMs)));
      window.addEventListener('online',check);document.addEventListener('visibilitychange',check);check();
    });
  }
  async function lookup(payload,{onRetry,stillCurrent=()=>true}={}) {
    const deadline=Date.now()+lookupBudgetMs;
    for(let attempt=1;attempt<=3;attempt++){
      const started=Date.now();
      try{
        if(!stillCurrent())throw failure('Номер изменён.','LOOKUP_PHONE_CHANGED');
        // One in-flight read. Authenticated POSTs carry the same generation,
        // phone and proofs on retry; this function never calls order_submit.
        const result=await post('order_lookup',payload,{timeoutMs:30000,lookupDeadline:deadline,lookupCurrent:stillCurrent});
        if(!stillCurrent())throw failure('Номер изменён.','LOOKUP_PHONE_CHANGED');
        if(result.success===false&&!result.seasonClosed&&result.code!=='SEASON_CLOSED'&&result.status!=='season_closed')
          throw lookupFailure({code:result.code},'LOOKUP');
        if(attempt>1)console.info('FLOWER_ORDER_LOOKUP_RECOVERED',JSON.stringify({attempt,elapsedMs:Date.now()-deadline+lookupBudgetMs}));
        return result;
      }catch(error){
        const detail=error?.lookupStage?error:lookupFailure(error,'LOOKUP');
        detail.lookupAttempt=attempt;
        // Primitive string stays readable in exported WebKit/Chromium console logs.
        console.warn('FLOWER_ORDER_LOOKUP_FAILED',JSON.stringify({stage:detail.lookupStage,code:detail.code,httpStatus:detail.httpStatus,attempt,elapsedMs:Date.now()-started}));
        if(!stillCurrent())throw lookupFailure(failure('Номер изменён.','LOOKUP_PHONE_CHANGED'),'LOOKUP');
        if(attempt===3||!lookupTemporary(detail)||Date.now()>=deadline)throw detail;
        if(typeof onRetry==='function')onRetry();
        await pauseLookupRetry(attempt===1?1000:2400,deadline);
        if(document.hidden||navigator.onLine===false||Date.now()>=deadline)throw detail;
      }
    }
  }
  function requestId() {
    if (typeof window.crypto?.randomUUID === 'function') return window.crypto.randomUUID();
    if (typeof window.crypto?.getRandomValues !== 'function') throw failure('Браузер не поддерживает безопасное оформление.');
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  function isOrderId(value) { return typeof value === 'string' && orderIdPattern.test(value); }
  function normalizeOrderId(value) {
    let id=String(value||'').trim().toUpperCase();
    if (/^27\d{3,9}$/.test(id)) id='#'+id;
    return isOrderId(id)?id:'';
  }
  function isToken(value) { return typeof value === 'string' && tokenPattern.test(value); }
  function proof(order) {
    if (clientCacheRetired() || order?.seasonId !== seasonId || !isOrderId(order.orderId) || !isToken(order.chatToken)) return null;
    return {orderId:order.orderId,chatToken:order.chatToken};
  }
  function proofs(orders) { return (orders || []).map(proof).filter(Boolean).slice(0,10); }
  function normalizeItems(items) {
    if (!Array.isArray(items)) throw failure('Не получен состав заказа.');
    const seen = new Set();
    return items.map(item => {
      if (!item || typeof item.id !== 'string' || !/^[1-9]\d*$/.test(item.id) || seen.has(item.id) ||
          typeof item.title !== 'string' || !item.title.trim() ||
          typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0 ||
          !Number.isSafeInteger(item.qty) || item.qty <= 0) throw failure('Некорректный состав заказа.');
      seen.add(item.id);
      return {id:item.id,title:item.title,price:item.price,qty:item.qty};
    });
  }
  function receivingCity(value) {
    const text=typeof value==='string'?value.trim().replace(/\s+/g,' '):'';
    if (/^Самовывоз$/i.test(text)) return '';
    return text.replace(/^Отправка(?:\s*[•·:–—-]\s*|\s+|$)/i,'').trim();
  }
  function orderPayload(payload) {
    const generation=normalizeCheckoutGeneration(payload.checkoutGeneration);
    if(generation===null)throw seasonUpdated();
    const addon = payload.mode === 'addon';
    const items = normalizeItems((payload.items || []).map(item => ({
      id:String(item.id),title:String(item.title || ''),price:Number(item.price),qty:Number(item.qty)
    }))).sort((a,b) => Number(a.id) - Number(b.id));
    if (!items.length || items.some(item => item.qty > 999)) throw failure('Проверьте количество цветов в заказе.');
    // Этот формат используется и для проверки уже записанной квитанции.
    // Старое тело отправляем без изменений; новая форма уже передаёт город.
    const common = {name:String(payload.name || ''),phone:String(payload.phone || ''),
      pickup:String(payload.pickup || ''),orderLabel:String(payload.orderLabel || ''),
      mode:addon?'addon':'normal',selectedOrderId:addon?payload.selectedOrderId:'',items};
    if (addon) {
      if (!isOrderId(payload.selectedOrderId)) throw failure('Выберите заказ для дозаказа.');
      if (payload.phoneAddon === true) {
        if (!/^(?:7|8)?\d{10}$/.test(common.phone.replace(/\D/g,'')) || payload.chatToken)
          throw failure('Проверьте телефон для дозаказа.');
        common.phoneAddon = true;
      } else {
        if (!isToken(payload.chatToken)) throw failure('Нет подтверждённого доступа к выбранному заказу.');
        common.chatToken = payload.chatToken;
      }
    } else if (payload.customerOrderProof) {
      const {orderId,chatToken}=payload.customerOrderProof;
      if(!isOrderId(orderId)||!isToken(chatToken))throw failure('Нет подтверждённого доступа к сохранённому заказу.');
      common.customerOrderProof={orderId,chatToken};
    }
    // Empty before 3.0: keep legacy JSON signatures byte-identical for old pending submissions.
    if(generation)common.checkoutGeneration=generation;
    return common;
  }
  function normalizeSnapshot(order) {
    const money = key => typeof order?.[key] === 'number' && Number.isFinite(order[key]) && order[key]>=0;
    if (order?.seasonId !== seasonId || !isOrderId(order.orderId) ||
        !Number.isFinite(Date.parse(order.revision)) || !Number.isFinite(Date.parse(order.createdAt)) ||
        typeof order.name !== 'string' || !order.name.trim() || typeof order.pickup !== 'string' ||
        !statuses.has(order.status) || typeof order.statusLabel !== 'string' ||
        typeof order.issued !== 'boolean' || !money('total') || !money('prepayment') || !money('debt')) {
      throw failure('Не получена полная подтверждённая карточка заказа.');
    }
    const items = normalizeItems(order.items);
    if (order.itemCount !== items.reduce((sum,item)=>sum+item.qty,0) || order.varietyCount !== items.length ||
        Math.abs(order.total-items.reduce((sum,item)=>sum+Math.round(item.price*100)*item.qty,0)/100)>0.011) {
      throw failure('Получен неполный состав заказа.');
    }
    return {seasonId,orderId:order.orderId,title:'ЗАКАЗ '+order.orderId,mode:'normal',
      name:order.name,pickup:receivingCity(order.pickup),orderLabel:String(order.orderLabel || ''),
      createdAt:order.createdAt,revision:order.revision,items,total:order.total,totalItems:order.itemCount,
      prepayment:order.prepayment,debt:order.debt,issued:order.issued,status:order.status,statusLabel:order.statusLabel,
      syncState:'confirmed'};
  }
  function savedItemsMatchSnapshot(cached, incoming) {
    if (!Array.isArray(cached) || cached.length !== incoming.length) return false;
    const remaining = new Map(incoming.map(item => [item.id, item]));
    return cached.every(item => {
      const match = remaining.get(item?.id);
      if (!match || item.title !== match.title || item.price !== match.price || item.qty !== match.qty) return false;
      remaining.delete(item.id);
      return true;
    });
  }
  // Native order facts and the chat projection have independent clocks. A newer
  // Sheets lookup must not veto an authenticated, strictly advancing chat cursor.
  function nativeChatAdvances(old, summary) {
    if (!nativeAuthority() || !old || old.seasonId!==seasonId || old.syncState==='unavailable' ||
        summary?.orderId!==old.orderId || summary.unreadVerified!==true || typeof summary.isActive!=='boolean' ||
        !Number.isSafeInteger(summary.unread) || summary.unread<0 || !Number.isSafeInteger(summary.readSeq) || summary.readSeq<0 ||
        typeof summary.lastMessage!=='string' || typeof summary.lastMessageId!=='string' ||
        typeof summary.lastAt!=='string' || !Number.isFinite(Date.parse(summary.lastAt)) ||
        typeof summary.clientReadAt!=='string' || (summary.clientReadAt!=='' && !Number.isFinite(Date.parse(summary.clientReadAt)))) return false;
    const last=Date.parse(summary.lastAt),read=Date.parse(summary.clientReadAt)||0;
    const prevLast=Date.parse(old.lastAt)||0,prevRead=Date.parse(old.clientReadAt)||0;
    return last>=prevLast && read>=prevRead && (last>prevLast || read>prevRead);
  }
  function mergeOrder(orders, snapshot, {chatToken, phone, requestId, summary, contactChannel, reconfirmSaved = false, chatOnly = false} = {}) {
    const confirmed = normalizeSnapshot(snapshot);
    if (!isToken(chatToken)) throw failure('Не получен ключ доступа к заказу.');
    const index = orders.findIndex(order => order.orderId === confirmed.orderId);
    const old = index>=0?orders[index]:null;
    if (old && old.chatToken !== chatToken) throw failure('Заказ принадлежит другому ключу.');
    if (old && old.createdAt !== confirmed.createdAt) throw failure('Получен ответ для другого заказа.');
    const revision=Date.parse(confirmed.revision),previousRevision=Date.parse(old?.revision);
    const samePayment=!old || (confirmed.status===old.status && confirmed.prepayment===old.prepayment &&
      confirmed.total===old.total && confirmed.debt===old.debt);
    const newer = !old || revision>previousRevision || (revision===previousRevision && samePayment);
    // A replayed Sheets receipt may record a later read time than the latest
    // PocketBase revision. Only a scoped, full summary with the SAME facts
    // may reconfirm a stale card; never replace the newer cached revision.
    const reconfirm = reconfirmSaved && old?.syncState === 'stale' && revision < previousRevision &&
      samePayment && old.seasonId === confirmed.seasonId && old.name === confirmed.name &&
      old.pickup === confirmed.pickup && old.orderLabel === confirmed.orderLabel &&
      old.totalItems === confirmed.totalItems && old.issued === confirmed.issued &&
      old.statusLabel === confirmed.statusLabel && savedItemsMatchSnapshot(old.items, confirmed.items);
    const next = {...old,...(newer&&!chatOnly?{...confirmed,cachedStatusUnverified:false}:
      reconfirm?{syncState:'confirmed',cachedStatusUnverified:false}:{}),schemaVersion:3,chatToken,
      phone:phone || old?.phone || '',requestIds:Array.from(new Set([...(old?.requestIds || []),...(requestId?[requestId]:[])]))};
    if ((newer&&!chatOnly || nativeChatAdvances(old,summary)) && summary && summary.orderId === next.orderId &&
        (Date.parse(summary.lastAt)||0)>=(Date.parse(old?.lastAt)||0) &&
        (Date.parse(summary.clientReadAt)||0)>=(Date.parse(old?.clientReadAt)||0)) {
      next.clientReadAt=summary.clientReadAt||'';
      next.chatActive = summary.isActive === true;
      next.unread = Math.max(0, Number(summary.unread) || 0);
      next.unreadTechnical = summary.unreadTechnical === true;
      next.unreadEvents = Array.isArray(summary.unreadEvents)
        ? summary.unreadEvents.slice(-64).filter(row=>Array.isArray(row)&&row.length===3&&
          row.every(x=>typeof x==='string'&&x.length>0&&x.length<=180)&&Number.isFinite(Date.parse(row[2]))) : [];
      next.lastMessage = typeof summary.lastMessage === 'string' ? summary.lastMessage : '';
      next.lastAt = typeof summary.lastAt === 'string' ? summary.lastAt : '';
      next.lastMessageId=typeof summary.lastMessageId==='string'?summary.lastMessageId:'';
      next.lastIncomingAt=typeof summary.lastIncomingAt==='string'?summary.lastIncomingAt:next.lastAt;
      next.lastIncomingMessageId=typeof summary.lastIncomingMessageId==='string'?summary.lastIncomingMessageId:'';
      if(Number.isFinite(summary.attachmentRemainingBytes)&&summary.attachmentRemainingBytes>=0)
        next.attachmentRemainingBytes=summary.attachmentRemainingBytes;
      if(Number.isFinite(summary.attachmentBytes)&&summary.attachmentBytes>=0)
        next.attachmentBytes=summary.attachmentBytes;
    }
    if(contactChannel==='max'){next.contactChannel='max';next.contactChannelSynced=true;}
    const result = [...orders];
    if (index >= 0) result[index] = next;
    else result.unshift(next);
    return result;
  }
  function reconcileSummaries(orders, requested, response) {
    if (response?.success===false && isTemporaryReadFailure(response.code))
      throw failure(response.message||response.error||'Не удалось обновить заказы.',response.code);
    if (response?.success !== true || response.seasonId !== seasonId ||
        !Array.isArray(response.summaries) || !Array.isArray(response.summaryFailures)) {
      throw failure('Не удалось подтвердить состояние заказов.');
    }
    let updated = [...orders];
    for (const old of requested) {
      const current = updated.find(order=>order.orderId===old.orderId);
      if (!current || !proof(old)) continue;
      // SSE may have replaced the object while this request was in flight.
      // Only a newer complete response for the same access can supersede it.
      if (current !== old && (current.syncState==='unavailable' ||
          current.chatToken!==old.chatToken || current.createdAt!==old.createdAt)) continue;
      const matches = response.summaries.filter(entry=>entry?.order?.orderId===old.orderId);
      const errors = response.summaryFailures.filter(entry=>entry?.orderId===old.orderId);
      const chatOnly=current!==old && matches.length===1 && !(Date.parse(matches[0].order.revision)>Date.parse(current.revision));
      if (current!==old && (matches.length!==1 || errors.length ||
          matches[0].order.createdAt!==current.createdAt || matches[0].summary?.orderId!==current.orderId ||
          (chatOnly && !nativeChatAdvances(current,matches[0].summary)))) continue;
      if (matches.length===1 && !errors.length) {
        try {
          if (matches[0].summary?.orderId !== old.orderId) throw failure('Несовпадение заказа.');
          updated=mergeOrder(updated,matches[0].order,{chatToken:old.chatToken,summary:matches[0].summary,reconfirmSaved:!chatOnly,chatOnly});
          continue;
        } catch { if(current!==old)continue; /* Неполный ответ не подтверждает состояние. */ }
      }
      // Как в томатах: только явное подтверждение Sheets, без противоречивой
      // карточки в том же ответе, удаляет локальное сохранение заказа.
      if (!matches.length && errors.length===1 && errors[0].code==='ORDER_NOT_FOUND') {
        updated=updated.filter(order=>order!==current);
        continue;
      }
      // Как в исходном каталоге: временный сбой не отменяет последний
      // подтверждённый снимок и не создаёт новую ревизию заказа.
      if(!matches.length&&errors.length===1&&isTemporaryReadFailure(errors[0].code))continue;
      const permanent = !matches.length && errors.length===1 && errors[0].code==='CHAT_ACCESS_DENIED';
      updated=updated.map(order=>order===current?{...order,syncState:permanent?'unavailable':'stale'}:order);
    }
    return updated;
  }
  function statusText(order) {
    if (order.syncState === 'unavailable') return 'ЗАКАЗ НЕДОСТУПЕН';
    // Fulfillment is retained; display independently verified payment facts.
    if(order.status==='issued'&&Number.isFinite(order.total)&&Number.isFinite(order.prepayment)&&Number.isFinite(order.debt)&&order.debt===Math.max(0,Math.round((order.total-order.prepayment)*100)/100)){
      return 'ВЫДАНО · '+(order.debt===0?'ОПЛАЧЕНО':order.prepayment>0?'ДОПЛАТА '+order.debt.toLocaleString('ru-RU')+' ₽':'НЕ ОПЛАЧЕНО');
    }
    return order.statusLabel || '';
  }
  window.FlowerOrders=Object.freeze({isOnline:!!endpoint,source,ordersSource,seasonId,getConfig,checkoutConfig,checkoutHint,knownNormalConfigHint,post,lookup,requestId,
    orderPayload,mergeOrder,reconcileSummaries,proof,proofs,isOrderId,normalizeOrderId,isToken,statusText,receivingCity,isTemporaryReadFailure,nativeAuthority,nativeEpoch,paymentSatisfied,prewarmChatAccess,checkoutGeneration,checkoutScopeCurrent,checkoutScopedKey,clientCacheRetired,clientChatClosed,rememberAttachmentCacheName,assertClientCacheActive});
})();
;

/* ========== 08. flower-photo-cache.js ========== */
/* Persistent cache for public product photographs only. */
(() => {
  const serviceWorker = navigator.serviceWorker;
  if (!serviceWorker || !window.isSecureContext) return;
  let urls = [], lastPublishedController = null, lastPublishedUrls = null;

  function publicPhoto(value) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && url.origin !== location.origin &&
          !url.username && !url.password && !url.searchParams.has('__vpn_test')) return url.href;
    } catch { /* Missing photo / local placeholder. */ }
    return '';
  }

  function publish(warm = false) {
    const controller = serviceWorker.controller;
    if (!controller) return false;
    try { controller.postMessage({ type: 'flower-product-photos', urls, warm, startupUrls:typeof flowerStartupPending==='undefined'?[]:[...flowerStartupPending.keys()], adaptive:1, diagnostics:Boolean(window.BotanicalPerf) }); }
    catch { return false; }
    lastPublishedController = controller; lastPublishedUrls = urls;
    return true;
  }

  function invalidatePhoto(value) {
    const url = publicPhoto(value);
    if (urls.includes(url) || urls.includes(publicPhoto(flowerPhotoUrl(url)))) {
      try { serviceWorker.controller?.postMessage({ type: 'flower-photo-invalid', url }); }
      catch { /* The browser may have already replaced the worker. */ }
    }
  }

  const pendingPhotoPorts=new Set();
  window.FlowerPhotoCache = {
    loadStartupPhoto:typeof flowerLoadStartupPhoto==="function"?flowerLoadStartupPhoto:undefined,
    releaseInterruptedAfterPause(flow){
      if(!flow?.until)return;
      for(const ticket of pendingPhotoPorts)if(ticket.started<=flow.updated)ticket.shorten(flow.until+1800);
    },
    updateProducts(products) {
      const next = [...new Set(products.flatMap(product => {
        const v = flowerPhotoVariants(product.image);
        return v ? [v.small, v.medium] : [flowerPhotoUrl(product.image)];
      }).map(publicPhoto).filter(Boolean))];
      if (next.length === urls.length && next.every((url, index) => url === urls[index])) return;
      urls = next;
      publish(false);
    },
    invalidatePhoto,
    async prefetch(batch, refresh = false, republished=false) {
      const controller = serviceWorker.controller;
      if (!controller || typeof MessageChannel !== 'function') return null;
      // Messages are FIFO from this client: publish the exact public allowlist first.
      if ((lastPublishedController !== controller || lastPublishedUrls !== urls) && !publish(false)) return null;
      const result=await new Promise(resolve=>{
        const channel=new MessageChannel(),started=Date.now();
        let deadline=started+45000,timer;
        const finish=value=>{clearTimeout(timer);pendingPhotoPorts.delete(ticket);channel.port1.close();resolve(value);};
        const ticket={started,shorten(due){
          if(due>=deadline)return;
          deadline=due;clearTimeout(timer);
          timer=setTimeout(()=>finish({interrupted:true}),Math.max(1,due-Date.now()));
        }};
        pendingPhotoPorts.add(ticket);
        timer=setTimeout(()=>finish(null),45000);
        channel.port1.onmessage=event=>finish(event.data?.protocol===3?event.data:null);
        try {controller.postMessage({type:'flower-photo-prefetch',protocol:3,adaptive:1,pacedHeaders:1,urls:batch,refresh},[channel.port2]);}
        catch {channel.port2.close();finish(null);}
      });
      if(result?.needPhotoCatalog&&!republished&&controller===serviceWorker.controller&&publish(false))
        return window.FlowerPhotoCache.prefetch(batch,refresh,true);
      if(result?.interrupted)return batch.map(url=>({url,ok:false,reason:'interrupted'}));
      return Array.isArray(result?.results)?result.results:null;
    },
  };

  serviceWorker.addEventListener('controllerchange', () => {
    window.BotanicalPhotoFlow=null;
    publish(false);
    if (warmRemainingProductImages.state) warmRemainingProductImages();
  });
  serviceWorker.addEventListener('message', event => {
    if (event.data?.type === 'flower-photo-observed') {
      window.BotanicalPerf?.cacheObserved?.(event.data);
      if(event.source===serviceWorker.controller)updateBotanicalPhotoFlow(event.data.flow);
    }
    if(event.source===serviceWorker.controller&&event.data?.type==='flower-photo-flow')
      updateBotanicalPhotoFlow(event.data.flow,true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {publish();resumeBotanicalPhotoFlow();}
  });
  window.addEventListener('online',resumeBotanicalPhotoFlow);
  window.addEventListener('pageshow',event=>{if(event.persisted)resumeBotanicalPhotoFlow();});
  serviceWorker.register('./sw.js?v=20261213-photo-integrity31-push-open1-20261215-photo-flow12-rc1-20261218-balance20-combined-client-balance20-rc2-combined-client-startup-recovery-r1-polish1-target1-notification-nav1', { scope: './' }).catch(() => undefined);


})();
;

/* ========== 09. script.js ========== */
function vibrate(ms = 20) {
  if ("vibrate" in navigator) {
    navigator.vibrate(ms);
  }
}

let products = [];

const CATALOG_API_URL =
  "./flower-prototype-api";
const CATALOG_CACHE_KEY = window.FlowerPrototype?.cacheKey || "flowerCatalogCacheV1";
const CART_STORAGE_KEY = window.FlowerPrototype?.cartKey || "flowerCart";
const CATALOG_CLIENT_LOOKUP_VERSION = "flowers-orders-v1";
const CATALOG_CACHE_TTL = 60 * 1000;
const CATALOG_VISIBLE_REFRESH_INTERVAL = 60 * 1000;
const CATALOG_AVAILABILITY_REFRESH_INTERVAL = 60 * 1000;
const CATALOG_REQUEST_TIMEOUT = 30 * 1000;
const CATALOG_AVAILABILITY_REQUEST_TIMEOUT = 6500;
const CATALOG_RESUME_REFRESH_AFTER = 0;
// The Apps Script stores the idempotent receipt before it starts the slower
// chat/Firestore relay.  Stop waiting for that relay after 12 seconds and ask
// for the same clientRequestId again: the retry returns the stored receipt and
// can never create a second order or add-on.
const ORDER_SUBMIT_REQUEST_TIMEOUT = 12 * 1000;
const ADDON_SUBMIT_REQUEST_TIMEOUT = 30 * 1000;
const ORDER_RECOVERY_REQUEST_TIMEOUT = 30 * 1000;

let catalogReady = false;
let catalogLastSuccessfulRefreshAt = 0;
let catalogRefreshPromise = null;
let catalogAvailabilityRefreshPromise = null;
let catalogFullAppliedEpoch = 0;
let catalogAvailabilityRefreshInterval = CATALOG_AVAILABILITY_REFRESH_INTERVAL;
let catalogAvailabilityRefreshTimer = null;
let catalogFullRefreshInterval = CATALOG_VISIBLE_REFRESH_INTERVAL;
let catalogFullRefreshTimer = null;
let catalogRefreshDeferredForChat = false;
let catalogAfterOrderRefresh = null; // latest exact confirmed receipt, one full refresh per page/receipt
let catalogLastLoadSource = "none";

const ONLINE_ORDERS = window.FlowerOrders?.isOnline === true;
let SAVED_ORDERS_KEY = ONLINE_ORDERS ? window.FlowerOrders.checkoutScopedKey("flowerOnlineSavedOrdersV1") : "flowerSavedOrders";
const DEMO_SAVED_ORDERS_LIMIT = 10; // Only the offline layout demo.
const SAVED_ORDER_SYNC_LIMIT = 10; // Wire/foreground window, never a storage limit.
const SAVED_CHAT_CACHE_LIMIT = 8, SAVED_CHAT_CACHE_CHARS = 750000;
const SAVED_CHAT_CACHE_PREFIX = 'flowerOnlineChatHistoryV1:'+window.FlowerOrders.seasonId+':';
let SAVED_CHAT_CACHE_INDEX = window.FlowerOrders.checkoutScopedKey('flowerOnlineChatHistoryLruV1:'+window.FlowerOrders.seasonId);
let SAVED_CHAT_CACHE_SUFFIX = window.FlowerOrders.checkoutScopedKey('');
let savedChatCacheIndex;
function ownSavedChatCacheKey(key) {
  if(typeof key!=='string'||!key.startsWith(SAVED_CHAT_CACHE_PREFIX))return false;
  const scope=SAVED_CHAT_CACHE_SUFFIX;
  if(scope&&!key.endsWith(scope))return false;
  const id=key.slice(SAVED_CHAT_CACHE_PREFIX.length,scope?-scope.length:undefined);
  return window.FlowerOrders.isOrderId(id);
}
function getSavedChatCacheIndex() {
  if(savedChatCacheIndex)return savedChatCacheIndex;
  const entries=new Map();
  try{
    const previous=JSON.parse(localStorage.getItem(SAVED_CHAT_CACHE_INDEX)||'[]');
    for(const entry of Array.isArray(previous)?previous:[]){
      if(Array.isArray(entry)&&entry.length===3&&ownSavedChatCacheKey(entry[0])&&
         Number.isSafeInteger(entry[1])&&entry[1]>0&&Number.isFinite(entry[2]))
        entries.set(entry[0],{size:entry[1],at:entry[2]});
    }
  }catch{}
  // Adopt former versions' per-chat caches; order proofs live elsewhere.
  try{
    const actual=new Set();
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!ownSavedChatCacheKey(key))continue;
      actual.add(key);
      if(!entries.has(key))entries.set(key,{size:localStorage.getItem(key)?.length||0,at:0});
    }
    for(const key of entries.keys())if(!actual.has(key))entries.delete(key);
  }catch{}
  return savedChatCacheIndex=entries;
}
function saveSavedChatCacheIndex(entries) {
  try{localStorage.setItem(SAVED_CHAT_CACHE_INDEX,JSON.stringify([...entries].map(([key,{size,at}])=>[key,size,at])));}catch{}
}
function trimSavedChatCache(entries, maxCount, maxChars, keep='') {
  let total=[...entries.values()].reduce((sum,entry)=>sum+entry.size,0);
  for(const [key,entry] of [...entries].sort((a,b)=>a[1].at-b[1].at)){
    if(entries.size<=maxCount&&total<=maxChars)break;
    if(key===keep)continue;
    localStorage.removeItem(key);entries.delete(key);total-=entry.size;
  }
}
function noteSavedChatCacheRead(key) {
  const entries=getSavedChatCacheIndex(),entry=entries.get(key);
  if(entry&&Date.now()-entry.at>=60000){entry.at=Date.now();saveSavedChatCacheIndex(entries);}
}
function removeSavedChatCache(key) {
  if(!ownSavedChatCacheKey(key))return;
  localStorage.removeItem(key);
  const entries=getSavedChatCacheIndex();if(entries.delete(key))saveSavedChatCacheIndex(entries);
}
function writeSavedChatCache(key,value) {
  if(!ownSavedChatCacheKey(key))return;
  const entries=getSavedChatCacheIndex();
  entries.delete(key);
  trimSavedChatCache(entries,SAVED_CHAT_CACHE_LIMIT-1,SAVED_CHAT_CACHE_CHARS-value.length);
  try{localStorage.setItem(key,value);entries.set(key,{size:value.length,at:Date.now()});}
  finally{saveSavedChatCacheIndex(entries);}
}
function writeSavedOrderStorage(key,value) {
  try{localStorage.setItem(key,value);return;}
  catch(error){
    if(error?.name!=='QuotaExceededError'&&error?.name!=='NS_ERROR_DOM_QUOTA_REACHED'&&error?.code!==22&&error?.code!==1014){
      throw Object.assign(new Error('Браузер не разрешил сохранить данные заказа на устройстве.'),{code:'ORDER_STORAGE_UNAVAILABLE'});
    }
  }
  // Recover space only from re-fetchable history of the same generation. Never
  // displace any order/card/proof, draft, outbox, other season or cart.
  try{
    savedChatCacheIndex=null;
    const entries=getSavedChatCacheIndex();
    trimSavedChatCache(entries,0,0);
    saveSavedChatCacheIndex(entries);
    localStorage.setItem(key,value);
  }catch{
    throw Object.assign(new Error('В браузере нет места для сохранения заказа. Существующие карточки не удалены.'),{code:'ORDER_STORAGE_UNAVAILABLE'});
  }
}
window.addEventListener('storage',event=>{
  if(event.key===SAVED_CHAT_CACHE_INDEX||ownSavedChatCacheKey(event.key))savedChatCacheIndex=null;
});
let ORDER_DRAFT_KEY = ONLINE_ORDERS ? window.FlowerOrders.checkoutScopedKey("flowerOnlineOrderDraftV1") : "flowerOrderDraft";
let PENDING_ORDER_REQUEST_KEY = ONLINE_ORDERS ? window.FlowerOrders.checkoutScopedKey("flowerOnlinePendingOrderV1") : "flowerPendingOrderRequest";
let PENDING_SHEET_KEY = ONLINE_ORDERS ? window.FlowerOrders.checkoutScopedKey("flowerOnlinePendingSheetV1") : "flowerPendingSheet";
window.addEventListener('flower-first-checkout-scope',()=>{
  if(!ONLINE_ORDERS||!window.FlowerOrders.checkoutGeneration())return;
  const scoped=window.FlowerOrders.checkoutScopedKey;
  // Only an unsent form typed during this pristine page may move. No proofs,
  // saved orders, pending bodies or prior-generation receipts are ever copied.
  const oldDraftKey=ORDER_DRAFT_KEY;
  SAVED_ORDERS_KEY=scoped("flowerOnlineSavedOrdersV1");
  SAVED_CHAT_CACHE_INDEX=scoped('flowerOnlineChatHistoryLruV1:'+window.FlowerOrders.seasonId);
  SAVED_CHAT_CACHE_SUFFIX=scoped('');
  ORDER_DRAFT_KEY=scoped("flowerOnlineOrderDraftV1");
  PENDING_ORDER_REQUEST_KEY=scoped("flowerOnlinePendingOrderV1");
  PENDING_SHEET_KEY=scoped("flowerOnlinePendingSheetV1");
  savedChatCacheIndex=null;
  try{const draft=localStorage.getItem(oldDraftKey);
    if(oldDraftKey!==ORDER_DRAFT_KEY&&draft&&!localStorage.getItem(ORDER_DRAFT_KEY)){
      localStorage.setItem(ORDER_DRAFT_KEY,draft);
      localStorage.removeItem(oldDraftKey);
    }
  }catch{}
});
const CART_REMOVALS_KEY = window.FlowerPrototype?.cartRemovalsKey || "flowerCartRemovalsV1";
let rejectedOrderItems = [];
const RESET_VERSIONS_KEY = "flowerAppliedResetVersionsV2";
const LEGACY_RESET_VERSION_KEY = "flowerResetVersion";
const STORAGE_RESET_SCHEDULE = [
  {
    version: "2026-season-start",
    date: new Date("2026-09-19T00:00:00+03:00").getTime(),
  },
  {
    version: "2027-06-01",
    date: new Date("2027-06-01T00:00:00+03:00").getTime(),
  },
];

function readAppliedResetVersions() {
  const applied = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(RESET_VERSIONS_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach((version) => applied.add(String(version)));
  } catch (error) {
    localStorage.removeItem(RESET_VERSIONS_KEY);
  }

  const legacyVersion = localStorage.getItem(LEGACY_RESET_VERSION_KEY);
  if (legacyVersion) applied.add(legacyVersion);
  return applied;
}

function runScheduledStorageReset(now = Date.now()) {
  // Доступ к оформленному заказу и неподтверждённая отправка не истекают
  // по календарю локального демонстрационного макета.
  if (ONLINE_ORDERS) return false;
  const applied = readAppliedResetVersions();
  const due = STORAGE_RESET_SCHEDULE.filter(
    (reset) => now >= reset.date && !applied.has(reset.version),
  );
  if (!due.length) return false;

  due.forEach((reset) => applied.add(reset.version));
  try {
    localStorage.setItem(RESET_VERSIONS_KEY, JSON.stringify(Array.from(applied)));
  } catch (error) {
    return false;
  }

  [
    SAVED_ORDERS_KEY,
    CART_STORAGE_KEY,
    ORDER_DRAFT_KEY,
    PENDING_SHEET_KEY,
    PENDING_ORDER_REQUEST_KEY,
    CART_REMOVALS_KEY,
    LEGACY_RESET_VERSION_KEY,
  ].forEach((key) => localStorage.removeItem(key));

  if ("caches" in window) {
    void caches.delete("flower-order-png-v1");
  }

  return true;
}

runScheduledStorageReset();

let finishMobileChatLayout;
function lockBody() {
  document.body.style.overflow = "hidden";
}

function unlockBody() {
  document.body.style.overflow = "";
}

function formatPhoneInput(phone) {
  let value = String(phone || "").replace(/\D/g, "");
  if (value.length === 2 && value[1] === "7" && value[0] !== "7") {
    value = "7" + value[0];
  }
  if (value.startsWith("8")) value = "7" + value.slice(1);
  if (!value.startsWith("7")) value = "7" + value;
  value = value.substring(0, 11);
  let result = "+7";
  if (value.length > 1) result += " (" + value.substring(1, 4);
  if (value.length >= 5) result += ") " + value.substring(4, 7);
  if (value.length >= 8) result += "-" + value.substring(7, 9);
  if (value.length >= 10) result += "-" + value.substring(9, 11);
  return result;
}

function formatPhone(phone) {
  const digits = phone.replace(/\D/g, "");

  if (digits.length !== 11) return phone;

  return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
}

function normalizeSearchText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
}

const EN_KEYBOARD_LAYOUT = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const RU_KEYBOARD_LAYOUT = "йцукенгшщзхъфывапролджэячсмитьбю";

function convertKeyboardLayout(value) {
  return Array.from(String(value || "").toLowerCase())
    .map((character) => {
      let index = EN_KEYBOARD_LAYOUT.indexOf(character);
      if (index !== -1) return RU_KEYBOARD_LAYOUT[index];

      index = RU_KEYBOARD_LAYOUT.indexOf(character);
      if (index !== -1) return EN_KEYBOARD_LAYOUT[index];

      return character;
    })
    .join("");
}

function getSearchVariants(value) {
  const normalized = normalizeSearchText(value);
  const converted = normalizeSearchText(convertKeyboardLayout(normalized));

  return Array.from(new Set([normalized, converted])).filter(Boolean);
}

function formatVarietyCount(count) {
  const mod100 = count % 100;
  const mod10 = count % 10;

  if (mod100 >= 11 && mod100 <= 14) return count + " сортов";
  if (mod10 === 1) return count + " сорт";
  if (mod10 >= 2 && mod10 <= 4) return count + " сорта";
  return count + " сортов";
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

let savedOrdersStoredRaw;
function loadSavedOrders({ fromOtherTab = false } = {}) {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return [];
  try {
    const raw=localStorage.getItem(SAVED_ORDERS_KEY),value=JSON.parse(raw||"[]");
    if (!Array.isArray(value)) return [];
    savedOrdersStoredRaw=raw;

    const rows=value.filter((order) => order && order.orderId && Array.isArray(order.items) &&
      (!ONLINE_ORDERS || window.FlowerOrders.proof(order)));
    return ONLINE_ORDERS ? rows.map(order => ({...order,pickup:window.FlowerOrders.receivingCity(order.pickup),
      cachedStatusUnverified:order.syncState==="unavailable"||order.cachedStatusUnverified===true,
      syncState:fromOtherTab&&order.syncState==="confirmed"?"confirmed":"stale"})) : rows.slice(0,DEMO_SAVED_ORDERS_LIMIT);
  } catch {
    // Preserve the original storage bytes for recovery rather than deleting the keys.
    return [];
  }
}

let savedOrders = loadSavedOrders();

function persistSavedOrders() {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  localStorage.setItem(
    SAVED_ORDERS_KEY,
    JSON.stringify(ONLINE_ORDERS?savedOrders:savedOrders.slice(0,DEMO_SAVED_ORDERS_LIMIT)),
  );
}

function replaceOnlineSavedOrders(nextOrders, { persist = true } = {}) {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  // Real-time projections carry no new access key. Do not have both tabs
  // rewrite the shared saved-order cache on the same event.
  if(persist){
    const raw=localStorage.getItem(SAVED_ORDERS_KEY);
    if(raw!==savedOrdersStoredRaw){
      let latest;
      try{latest=JSON.parse(raw||'[]');if(!Array.isArray(latest))throw Error();}
      catch{throw Object.assign(new Error('Сохранённые карточки не удалось прочитать. Они не перезаписаны.'),{code:'ORDER_STORAGE_UNAVAILABLE'});}
      // Preserve a fresh card added by the other tab while this tab's request
      // was pending. An authoritative deletion still applies to a known card.
      const known=new Set([...savedOrders,...nextOrders].map(order=>order.orderId));
      const extra=[];
      for(const row of latest)if(window.FlowerOrders.proof(row)&&!known.has(row.orderId)&&Array.isArray(row.items)){
        known.add(row.orderId);extra.push({...row,syncState:'stale'});
      }
      if(extra.length)nextOrders=[...nextOrders,...extra].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
    }
    const value=JSON.stringify(nextOrders);
    if(raw!==value)writeSavedOrderStorage(SAVED_ORDERS_KEY,value);
    savedOrdersStoredRaw=value;
  }
  savedOrders = nextOrders;
  renderSavedOrdersSummary();
  if (typeof window.onFlowerOrdersUpdated_ === "function") window.onFlowerOrdersUpdated_();
}

function mergeSavedOrderItems(currentItems, addedItems) {
  const merged = new Map();

  [...currentItems, ...addedItems].forEach((item) => {
    const key = String(item.id);
    const previous = merged.get(key);

    if (previous) {
      previous.qty += Number(item.qty) || 0;
      if (item.title) previous.title = item.title;
      if (Number.isFinite(Number(item.price))) previous.price = Number(item.price);
    } else {
      merged.set(key, {
        id: item.id,
        title: String(item.title || ""),
        price: Number(item.price) || 0,
        qty: Number(item.qty) || 0,
      });
    }
  });

  return Array.from(merged.values()).filter((item) => item.qty > 0);
}

function saveOrderSnapshot(snapshot) {
  if (ONLINE_ORDERS) {
    if (!snapshot.serverOrder || snapshot.serverOrder.orderId !== snapshot.orderId)
      throw new Error("Не получена подтверждённая карточка заказа");
    replaceOnlineSavedOrders(window.FlowerOrders.mergeOrder(savedOrders, snapshot.serverOrder, {
      chatToken:snapshot.chatToken, phone:snapshot.phone, requestId:snapshot.clientRequestId,
    }));
    return;
  }
  const orderId = String(snapshot.orderId || "").trim();
  if (!orderId) return;

  const requestId = String(snapshot.clientRequestId || "").trim();
  const existingIndex = savedOrders.findIndex(
    (order) => String(order.orderId) === orderId,
  );

  let nextOrder = {
    schemaVersion: 2,
    seasonId: String(snapshot.seasonId || ""),
    orderId,
    title: String(snapshot.title || "ЗАКАЗ " + orderId),
    mode: snapshot.mode === "addon" ? "addon" : "normal",
    orderLabel: String(snapshot.orderLabel || ""),
    name: String(snapshot.name || ""),
    phone: String(snapshot.phone || ""),
    pickup: String(snapshot.pickup || ""),
    createdAt: snapshot.createdAt || new Date().toISOString(),
    dateLabel: String(snapshot.dateLabel || ""),
    total: Number(snapshot.total) || 0,
    totalItems: Number(snapshot.totalItems) || 0,
    items: (snapshot.items || []).map((item) => ({
      id: item.id,
      title: String(item.title || ""),
      price: Number(item.price) || 0,
      qty: Number(item.qty) || 0,
    })),
    lastSubmissionMode: snapshot.mode === "addon" ? "addon" : "normal",
    lastSubmissionRequestId: requestId,
    lastSubmissionTotal: Number(snapshot.total) || 0,
    lastSubmissionItems: (snapshot.items || []).map((item) => ({
      id: item.id,
      title: String(item.title || ""),
      price: Number(item.price) || 0,
      qty: Number(item.qty) || 0,
    })),
    requestIds: requestId ? [requestId] : [],
  };

  const confirmedNewOrder = snapshot.confirmedNewOrder === true && snapshot.mode !== "addon";
  if (confirmedNewOrder) {
    Object.assign(nextOrder, { status: "unpaid", statusLabel: "НЕ ОПЛАЧЕНО",
      prepayment: 0, debt: nextOrder.total, issued: false });
  }

  if (existingIndex !== -1) {
    const existing = savedOrders[existingIndex];
    const requestIds = Array.isArray(existing.requestIds)
      ? existing.requestIds.map(String)
      : [];

    if (requestId && requestIds.includes(requestId)) return;

    if (nextOrder.mode === "addon") {
      const confirmedOrderTotal = snapshot.orderTotal == null
        ? NaN : Number(snapshot.orderTotal);
      nextOrder = {
        ...existing,
        ...nextOrder,
        title: existing.title || "ЗАКАЗ " + orderId,
        mode: "normal",
        total: Number.isFinite(confirmedOrderTotal)
          ? confirmedOrderTotal
          : (Number(existing.total) || 0) + nextOrder.total,
        totalItems: (Number(existing.totalItems) || 0) + nextOrder.totalItems,
        items: mergeSavedOrderItems(existing.items || [], nextOrder.items),
        requestIds: requestId
          ? Array.from(new Set([...requestIds, requestId]))
          : requestIds,
      };
    }

    savedOrders.splice(existingIndex, 1);
  }

  savedOrders.unshift(nextOrder);
  savedOrders = savedOrders.slice(0, DEMO_SAVED_ORDERS_LIMIT);
  persistSavedOrders();
  renderSavedOrdersSummary();
  if (confirmedNewOrder && typeof window.initializeSubmittedOrderStatus_ === "function") {
    window.initializeSubmittedOrderStatus_(nextOrder);
  }
  if (snapshot.mode === "addon" && typeof window.refreshChatSummaries_ === "function") {
    // The server has confirmed the add-on: refresh the payment status now,
    // instead of waiting for the next background polling interval.
    void window.refreshChatSummaries_();
  }
}

function createClientRequestId() {
  if (ONLINE_ORDERS) return window.FlowerOrders.requestId();
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return (
    Date.now().toString(36) +
    "-" +
    Math.random().toString(36).slice(2) +
    "-" +
    Math.random().toString(36).slice(2)
  );
}

function getOrderRequestSignature(payload) {
  if (ONLINE_ORDERS) return JSON.stringify(window.FlowerOrders.orderPayload(payload));
  return JSON.stringify({
    name: payload.name,
    phone: payload.phone,
    pickup: payload.pickup,
    mode: payload.mode,
    selectedOrderId: payload.selectedOrderId || "",
    selectedOrderColumn: payload.selectedOrderColumn || "",
    orderLabel: payload.orderLabel || "",
    items: (payload.items || [])
      .map((item) => ({ id: String(item.id), qty: Number(item.qty) || 0 }))
      .sort((a, b) => a.id.localeCompare(b.id, "ru", { numeric: true })),
  });
}

function readPendingOrderRequest() {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return null;
  try {
    const pending = JSON.parse(
      localStorage.getItem(PENDING_ORDER_REQUEST_KEY) || "null",
    );

    return pending && pending.id ? pending : ONLINE_ORDERS && pending ? {invalid:true} : null;
  } catch (error) {
    if (ONLINE_ORDERS) return {invalid:true};
    localStorage.removeItem(PENDING_ORDER_REQUEST_KEY);
    return null;
  }
}

function getPendingOrderPayload(pending) {
  if (!pending) return null;
  if (ONLINE_ORDERS) {
    try {
      if (!pending.id || !pending.payload ||
          getOrderRequestSignature(pending.payload) !== pending.signature) return null;
      const payload=window.FlowerOrders.orderPayload(pending.payload);
      return (payload.checkoutGeneration||'')===window.FlowerOrders.checkoutGeneration()?payload:null;
    } catch { return null; }
  }

  if (pending.payload && typeof pending.payload === "object") {
    return pending.payload;
  }

  try {
    const payload = JSON.parse(String(pending.signature || ""));
    return payload && typeof payload === "object" ? payload : null;
  } catch (error) {
    return null;
  }
}

function getComparableOrderItems(items) {
  return (items || [])
    .map((item) => ({ id: String(item.id), qty: Number(item.qty) || 0 }))
    .filter((item) => item.id && item.qty > 0)
    .sort((a, b) => a.id.localeCompare(b.id, "ru", { numeric: true }));
}

function normalizeComparablePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function getRetryablePendingOrderRequest(phone, items) {
  const pending = readPendingOrderRequest();
  const payload = getPendingOrderPayload(pending);

  if (!pending || !payload) return null;
  if (
    normalizeComparablePhone(payload.phone) !== normalizeComparablePhone(phone)
  ) {
    return null;
  }

  const pendingItems = JSON.stringify(getComparableOrderItems(payload.items));
  const currentItems = JSON.stringify(getComparableOrderItems(items));

  return pendingItems === currentItems ? { ...pending, payload } : null;
}

function getOrCreateClientRequestId(payload, displayItems = []) {
  if(ONLINE_ORDERS)window.FlowerOrders.assertClientCacheActive();
  const signature = getOrderRequestSignature(payload);

  const pending = readPendingOrderRequest();
  if (pending && pending.signature === signature) {
    return String(pending.id);
  }
  if (ONLINE_ORDERS && pending) throw new Error("Сначала проверьте прежнюю отправку.");

  const id = createClientRequestId();
  const savedDisplayItems = (displayItems || []).map((item) => ({
    id: item.id,
    title: String(item.title || ""),
    price: Number(item.price) || 0,
    qty: Number(item.qty) || 0,
  }));
  writeSavedOrderStorage(
    PENDING_ORDER_REQUEST_KEY,
    JSON.stringify({
      id,
      signature,
      payload: JSON.parse(signature),
      displayItems: savedDisplayItems,
      createdAt: new Date().toISOString(),
    }),
  );
  if (ONLINE_ORDERS) {
    renderSavedOrdersSummary();
    window.onFlowerOrdersUpdated_?.();
  }
  return id;
}

function commitConfirmedOrderCart(currentCart, submittedItems, requestId) {
  const itemKey = item => ONLINE_ORDERS ? JSON.stringify([String(item.id),String(item.title || "")]) : String(item.id);
  const submittedById = new Map();
  (submittedItems || []).forEach((item) => {
    const key = itemKey(item);
    submittedById.set(key, (submittedById.get(key) || 0) + (Number(item.qty) || 0));
  });

  let remaining = (currentCart || []).map((item) => {
    const submittedQty = submittedById.get(itemKey(item)) || 0;
    return { ...item, qty: Math.max(0, (Number(item.qty) || 0) - submittedQty) };
  }).filter((item) => item.qty > 0);

  if (ONLINE_ORDERS) {
    const pending = readPendingOrderRequest();
    if (!pending || pending.id !== requestId) return currentCart;
    const before = JSON.stringify(currentCart || []);
    if (pending.cartCommit) {
      // Если ответ уже обрабатывался до перезагрузки, не вычитаем позиции
      // повторно и не перезаписываем последующие изменения корзины.
      remaining = pending.cartCommit.before === before ? pending.cartCommit.after : currentCart;
    } else {
      writeSavedOrderStorage(PENDING_ORDER_REQUEST_KEY,JSON.stringify({...pending,cartCommit:{before,after:remaining}}));
    }
  }
  if (remaining.length) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(remaining));
  } else {
    localStorage.removeItem(CART_STORAGE_KEY);
  }
  clearClientRequestId(requestId);
  return remaining;
}

function clearClientRequestId(requestId) {
  try {
    const pending = JSON.parse(
      localStorage.getItem(PENDING_ORDER_REQUEST_KEY) || "null",
    );

    if (!pending || String(pending.id) === String(requestId)) {
      localStorage.removeItem(PENDING_ORDER_REQUEST_KEY);
    }
  } catch (error) {
    localStorage.removeItem(PENDING_ORDER_REQUEST_KEY);
  }
  if (ONLINE_ORDERS) {
    renderSavedOrdersSummary();
    window.onFlowerOrdersUpdated_?.();
  }
}
function getClientLookupUrl(phone, requestTime = Date.now()) {
  return (
    CATALOG_API_URL +
    "?phone=" + encodeURIComponent(phone) +
    "&_=" + encodeURIComponent(String(requestTime))
  );
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 12000) {
  if (window.FlowerPrototype) return window.FlowerPrototype.readRequest(url, options, timeoutMs);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    return await response.json();
  } catch (error) {
    if (error && error.name === "AbortError") {
      const timeoutError = new Error("Сервер отвечает слишком долго");
      timeoutError.code = "REQUEST_TIMEOUT";
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function sendOrderWithRecovery(orderPayload, onRecovery, retry = false, knownNormal = false) {
  const requestBody = JSON.stringify(orderPayload);
  const requestOptions = {
    method: "POST",
    body: requestBody,
  };
  const initialTimeout = String(orderPayload?.mode || "").toLowerCase() === "addon"
    ? ADDON_SUBMIT_REQUEST_TIMEOUT
    : ORDER_SUBMIT_REQUEST_TIMEOUT;
  if (ONLINE_ORDERS) {
    // Повторяем только временные сбои, с неизменным телом и ID.
    const temporary = code => ["REQUEST_TIMEOUT", "NETWORK_ERROR", "BUSY",
      "SERVER_UNAVAILABLE", "ORDERS_CONFIG_UNAVAILABLE", "CHAT_UNAVAILABLE"].includes(code);
    let result;
    try {
      result = await window.FlowerOrders.post("order_submit", orderPayload, {timeoutMs:initialTimeout,retry,knownNormal});
      // The Sheets transaction may already have committed. Verify by replaying
      // the same persisted request once; a different ID could duplicate it.
      const uncertainWrite = result?.success === false &&
        result.code === "ORDER_WRITE_UNKNOWN" && result.writeState === "unknown";
      if (result?.success !== false || (!temporary(result.code) && !uncertainWrite)) return result;
    } catch (error) {
      if (!temporary(error?.code)) throw error;
    }
    if (typeof onRecovery === "function") onRecovery();
    if (navigator.onLine === false || document.hidden) {
      throw Object.assign(new Error("Ожидаем восстановления связи"), {code:"NETWORK_ERROR"});
    }
    return window.FlowerOrders.post("order_submit", orderPayload, {
      timeoutMs:ORDER_RECOVERY_REQUEST_TIMEOUT,retry:true,
    });
  }

  try {
    return await fetchJsonWithTimeout(
      CATALOG_API_URL,
      requestOptions,
      initialTimeout,
    );
  } catch (error) {
    if (error?.code !== "REQUEST_TIMEOUT") throw error;
    if (typeof onRecovery === "function") onRecovery();
    // Повторяем тот же запрос с тем же clientRequestId. Сервер вернёт уже
    // сохранённый результат и не создаст второй заказ или второй дозаказ.
    return fetchJsonWithTimeout(
      CATALOG_API_URL,
      requestOptions,
      ORDER_RECOVERY_REQUEST_TIMEOUT,
    );
  }
}

function getOrderResultError(result) {
  if (result?.success === true && result.orderId) return null;
  const error = new Error(result?.error || "Сервер не вернул номер заказа");
  if(result?.success===false&&["SEASON_UPDATED","CLIENT_CACHE_RETIRED"].includes(result.code)){error.code=result.code;return error;}
  if (result?.success === false && result.writeState === "not_written") {
    error.code = "ORDER_NOT_WRITTEN";
    error.serverCode = result.code;
    error.unavailableItems = Array.isArray(result.unavailableItems)
      ? result.unavailableItems.filter((item) => item && typeof item.id === "string")
      : [];
  }
  return error;
}

function readCatalogCache(allowExpired = false) {
  try {
    const cached = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || "null");
    if (!cached || !cached.savedAt || !cached.data) return null;
    if (window.FlowerPrototype?.isOnline && cached.data.source !== window.FlowerPrototype.source) return null;

    const isFresh = Date.now() - cached.savedAt < CATALOG_CACHE_TTL;
    return isFresh || allowExpired ? cached.data : null;
  } catch (error) {
    localStorage.removeItem(CATALOG_CACHE_KEY);
    return null;
  }
}

function writeCatalogCache(data) {
  try {
    if (isSeasonClosedResponse(data)) {
      localStorage.removeItem(CATALOG_CACHE_KEY);
      return;
    }

    localStorage.setItem(
      CATALOG_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), data }),
    );
  } catch (error) {
    console.warn("Каталог не удалось сохранить в кэш", error);
  }
}

async function loadCatalogData({ forceNetwork = false, cacheResult = true } = {}) {
  if (!forceNetwork) {
    const freshCache = readCatalogCache();
    if (freshCache) {
      catalogLastLoadSource = "fresh-cache";
      return freshCache;
    }
  }

  try {
    const refreshUrl = forceNetwork
      ? `${CATALOG_API_URL}?refresh=${Date.now()}`
      : CATALOG_API_URL;
    const data = await fetchJsonWithTimeout(
      refreshUrl,
      forceNetwork ? { cache: "no-store" } : {},
      CATALOG_REQUEST_TIMEOUT,
    );
    catalogLastLoadSource = "network";
    if (cacheResult) writeCatalogCache(data);
    return data;
  } catch (error) {
    if (forceNetwork) throw error;

    const fallbackCache = readCatalogCache(true);
    if (fallbackCache) {
      catalogLastLoadSource = "fallback-cache";
      return fallbackCache;
    }
    throw error;
  }
}

/* ELEMENTS */

const catalog = document.getElementById("catalog");

const cartItems = document.getElementById("cartItems");

const sheetItems = document.getElementById("sheetItems");

const cartModal = document.getElementById("cartModal");

const checkoutModal = document.getElementById("checkoutModal");

const sheetModal = document.getElementById("sheetModal");

const popup = document.getElementById("popup");

const popupBox = document.querySelector(".popup-box");

// Botanical Smooth Entrance 1.0 — prepare geometry before the first visible frame.
let popupEntranceTimer = null, popupEntranceFrame = null;
function clearPopupEntrance() {
  if (popupEntranceTimer !== null) clearTimeout(popupEntranceTimer);
  if (popupEntranceFrame !== null) cancelAnimationFrame(popupEntranceFrame);
  popupEntranceTimer = popupEntranceFrame = null;
  popup.classList.remove("popup-preparing", "popup-opening");
  popupBox.classList.remove("modal-open-soft");
}
function finishPopupEntrance() {
  if (!popup.classList.contains("popup-opening") || popup.classList.contains("popup-closing")) return;
  clearPopupEntrance();
  window.FlowerUI?.finishProductEntrance?.();
}
popup.addEventListener("transitionend", event => {
  if (event.target === popup && event.propertyName === "opacity") finishPopupEntrance();
});
function revealProductPopup() {
  clearPopupEntrance();
  popup.classList.add("popup-preparing");
  popup.style.display = "flex";
  popupBox.scrollTop = 0;
  catalogPopupPending = false;
  const startEntrance = (framesDeferred = false) => {
    if (!popup.classList.contains("popup-preparing") ||
        !isDialogVisible(popup) || popup.classList.contains("popup-closing")) return;
    if (popupEntranceTimer !== null) clearTimeout(popupEntranceTimer);
    if (popupEntranceFrame !== null) cancelAnimationFrame(popupEntranceFrame);
    popupEntranceTimer = popupEntranceFrame = null;
    window.FlowerUI?.flushPopupPhotoUpgrade?.();
    // Commit the initial transparent state and final geometry in this frame.
    void popup.offsetWidth;
    if (framesDeferred || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      clearPopupEntrance();
      window.FlowerUI?.finishProductEntrance?.();
      return;
    }
    popup.classList.replace("popup-preparing", "popup-opening");
    popupEntranceTimer = setTimeout(finishPopupEntrance, 700);
  };
  // Prefer two ordinary frames, but never leave a transparent, untouchable
  // dialog waiting for a deferred WebKit frame.
  popupEntranceTimer = setTimeout(() => startEntrance(true), 240);
  popupEntranceFrame = requestAnimationFrame(() => {
    popupEntranceFrame = requestAnimationFrame(() => startEntrance());
  });
}

const cartBox = document.querySelector(".cart-box");

const checkoutBox = document.querySelector(".checkout-box");

const sheetBox = document.querySelector(".sheet-box");

const accessibleDialogs = [
  "cartModal",
  "checkoutModal",
  "clientModal",
  "orderSelectModal",
  "orderLabelModal",
  "savedOrdersModal",
  "sheetModal",
  "popup",
  "shareChannelModal",
  "orderChatModal",
  "restoreOrderModal",
]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const dialogFocusReturn = new WeakMap();
let activeAccessibleDialog = null;

function isDialogVisible(dialog) {
  return !dialog.hidden && getComputedStyle(dialog).display !== "none";
}

function getTopVisibleDialog() {
  return accessibleDialogs.filter(isDialogVisible).at(-1) || null;
}

function getDialogFocusables(dialog) {
  return Array.from(
    dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"]), [role="button"]',
    ),
  ).filter((element) => {
    const style = getComputedStyle(element);
    return !element.hidden && style.display !== "none" && style.visibility !== "hidden";
  });
}

function getPreferredDialogFocus(dialog) {
  const preferredById = {
    cartModal: "cartBackBtn",
    checkoutModal: "checkoutBackBtn",
    clientModal: "newOrderBtn",
    orderSelectModal: "closeOrderSelectBtn",
    orderLabelModal: "orderLabelInput",
    savedOrdersModal: "closeSavedOrdersBtn",
    sheetModal: "saveBtn",
    popup: "popupBack",
    shareChannelModal: "closeShareChannel",
    orderChatModal: "closeOrderChat",
    restoreOrderModal: "closeRestoreOrder",
  };

  const preferred = document.getElementById(preferredById[dialog.id]);
  if (preferred && getComputedStyle(preferred).display !== "none") return preferred;
  return getDialogFocusables(dialog)[0] || dialog;
}

function syncDialogAccessibility() {
  const topDialog = getTopVisibleDialog();

  accessibleDialogs.forEach((dialog) => {
    dialog.setAttribute("aria-hidden", isDialogVisible(dialog) ? "false" : "true");
  });

  if (topDialog === activeAccessibleDialog) return;

  const previousDialog = activeAccessibleDialog;
  activeAccessibleDialog = topDialog;

  if (topDialog) {
    if (!dialogFocusReturn.has(topDialog)) {
      dialogFocusReturn.set(topDialog, document.activeElement);
    }

    requestAnimationFrame(() => {
      if (getTopVisibleDialog() !== topDialog) return;
      // Do not steal focus if the user already tapped a field during opening.
      if ((topDialog === checkoutModal || topDialog === cartModal) && topDialog.contains(document.activeElement)) return;
      const target = getPreferredDialogFocus(topDialog);
      if (topDialog === checkoutModal || topDialog === cartModal || topDialog === popup || topDialog.id === "savedOrdersModal") target?.focus({preventScroll:true});
      else target?.focus();
    });
    return;
  }

  if (previousDialog) {
    const returnTarget = dialogFocusReturn.get(previousDialog);
    dialogFocusReturn.delete(previousDialog);
    const fallback = document.getElementById("openCartBtn");
    requestAnimationFrame(() => {
      const target = returnTarget && document.contains(returnTarget)
        ? returnTarget
        : fallback;
      if (previousDialog === popup || previousDialog?.id === 'savedOrdersModal') target?.focus({preventScroll:true});
      else target?.focus();
    });
  }
}

function closeTopDialogFromKeyboard(dialog) {
  if (dialog.id === "cartModal") document.getElementById("cartBackBtn").click();
  else if (dialog.id === "checkoutModal") document.getElementById("checkoutBackBtn").click();
  else if (dialog.id === "popup") document.getElementById("popupBack").click();
  else if (dialog.id === "savedOrdersModal") document.getElementById("closeSavedOrdersBtn").click();
  else if (dialog.id === "orderSelectModal") document.getElementById("closeOrderSelectBtn").click();
  else if (dialog.id === "orderLabelModal") document.getElementById("closeOrderLabelModal").click();
  else if (dialog.id === "shareChannelModal") document.getElementById("closeShareChannel").click();
  else if (dialog.id === "orderChatModal") document.getElementById("closeOrderChat").click();
  else if (dialog.id === "restoreOrderModal") document.getElementById("closeRestoreOrder").click();
  else if (dialog.id === "clientModal") {
    knownCheckoutChoice=null;
    dialog.style.display = "none";
    checkoutModal.style.display = "flex";
    lockBody();
  } else if (dialog.id === "sheetModal") {
    if (savedSheetMode) document.getElementById("closeSavedOrderCardBtn").click();
    else if (phoneAddonReceiptVisible) document.getElementById("saveBtn").click();
  }
}

document.addEventListener("keydown", (event) => {
  const dialog = getTopVisibleDialog();
  if (!dialog) return;
  if (dialog.classList.contains("flower-overlay-closing")) {
    if (["Escape", "Tab", "Enter", " "].includes(event.key)) event.preventDefault();
    return;
  }

  if (event.key === "Escape") {
    if (orderSending && !(dialog.id==="checkoutModal"&&activePhoneLookup)) return;
    event.preventDefault();
    closeTopDialogFromKeyboard(dialog);
    return;
  }

  if (event.key !== "Tab") return;
  const focusables = getDialogFocusables(dialog);

  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const dialogObserver = new MutationObserver(() => {
  syncDialogAccessibility();
  // Apply a fetched snapshot when a transient popup/restore panel disappears.
  // This is the existing dialog observer, not another refresh timer.
  if(catalogAfterOrderRefresh?.state==='staged'&&catalogAfterOrderCanApply_())void refreshCatalogInBackground();
});
accessibleDialogs.forEach((dialog) => {
  dialogObserver.observe(dialog, {
    attributes: true,
    attributeFilter: ["style", "hidden"],
  });
});
syncDialogAccessibility();

function isSeasonClosedResponse(data) {
  return Boolean(
    data &&
      !Array.isArray(data) &&
      (data.seasonClosed === true ||
        data.code === "SEASON_CLOSED" ||
        data.status === "season_closed"),
  );
}

function showCatalogSeasonClosed(fromSubmission = false, preserveReceiptChat = false) {
  document.getElementById("catalog").style.display = "none";
  document.getElementById("catalogClosed").style.display = "block";
  document.getElementById("loadingScreen")?.remove();
  document.querySelector(".header")?.classList.add("season-closed");
  document.getElementById("loadingBlocker")?.remove();

  // An authoritative closure must gate the catalogue immediately, but the
  // already confirmed receipt/chat remains available and keeps its body lock.
  if(preserveReceiptChat)return;
  [
    "cartModal",
    "checkoutModal",
    "clientModal",
    "orderSelectModal",
    "orderLabelModal",
  ].forEach((id) => {
    const modal = document.getElementById(id);
    if (modal) modal.style.display = "none";
  });

  orderSending = false;
  unlockBody();

  if (fromSubmission) {
    showToast("Сезон закрыт. Заказ не был отправлен");
  }
}

function showCatalogSeasonOpen() {
  document.getElementById("catalog").style.removeProperty("display");
  document.getElementById("catalogClosed").style.display = "none";
  document.querySelector(".header")?.classList.remove("season-closed");
  scheduleCatalogWindow();
}

const catalogPdfLink = document.getElementById("catalogPdfLink");

catalogPdfLink?.addEventListener("click", (event) => {
  if (catalogPdfLink.getAttribute("href") === "#") {
    event.preventDefault();
    showToast("PDF-каталог будет добавлен позже");
  }
});

/* CART */

let cart = [];

let catalogScrollPosition = 0;

const savedCart = localStorage.getItem(CART_STORAGE_KEY);

if (savedCart) {
  try {
    const parsedCart = JSON.parse(savedCart);
    cart = Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    localStorage.removeItem(CART_STORAGE_KEY);
  }
}

function getCartQuantity(productId) {
  const item = cart.find((cartItem) => String(cartItem.id) === String(productId));
  return item ? Number(item.qty) || 0 : 0;
}

function changeCartQuantity(productId, delta) {
  const index = cart.findIndex(
    (item) => String(item.id) === String(productId),
  );

  if (index === -1) return false;

  cart[index].qty = Math.max(0, (Number(cart[index].qty) || 0) + delta);

  if (cart[index].qty === 0) {
    cart.splice(index, 1);
  }

  updateCart();
  return true;
}

function syncProductCardsFromCart() {
  const quantities = new Map(cart.map(item => [String(item.id), Number(item.qty) || 0]));
  document.querySelectorAll(".product").forEach((card) => {
    const inCart = quantities.get(String(card.dataset.productId)) || 0;
    const previousCartQty = cardQuantitySnapshot.get(card);
    if (previousCartQty === inCart) return;
    const button = card.querySelector(".add-btn");
    const stamp = card.querySelector(".cart-stamp");

    if (!button || card.classList.contains("out-of-stock")) return;
    cardQuantitySnapshot.set(card, inCart);

    card.classList.toggle("in-cart", inCart > 0);
    if (previousCartQty === 0 && inCart > 0) step6RimMotion(card, "flash");
    else if (previousCartQty > 0 && inCart === 0) step6RimMotion(card, "return");
    button.classList.remove("added");
    button.textContent = inCart > 0 ? "+ Ещё" : "Добавить";
    const reflection = document.createElement("span");
    reflection.className = "qwen-button-reflection";
    reflection.setAttribute("aria-hidden", "true");
    button.append(reflection);
    button.setAttribute(
      "aria-label",
      inCart > 0 ? "Добавить ещё. В корзине " + inCart : "Добавить в корзину",
    );

    if (stamp) {
      stamp.textContent = inCart > 0 ? "Добавлено " + inCart : "";
      stamp.setAttribute("aria-hidden", inCart > 0 ? "false" : "true");
    }

    if (typeof card.setDisplayedQuantity === "function") {
      card.setDisplayedQuantity(inCart > 0 ? inCart : 1);
    }
  });
}

const cardQuantitySnapshot = new WeakMap();
function step6MotionAllowed() {
  return !document.hidden && !document.getElementById('loadingScreen') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function step6RimMotion(card, kind) {
  card.querySelector('.step6-rim-effect')?.remove();
  if (!step6MotionAllowed() || !card.isConnected || !CSS.supports('mask-composite','exclude') && !CSS.supports('-webkit-mask-composite','xor')) return;
  const layer=document.createElement('span');
  layer.className='step6-rim-effect step6-rim-'+kind;
  layer.setAttribute('aria-hidden','true');
  layer.addEventListener('animationend',()=>layer.remove(),{once:true});
  layer.addEventListener('animationcancel',()=>layer.remove(),{once:true});
  card.append(layer);
  setTimeout(()=>layer.remove(),700); // cleanup if animation is interrupted
}
function step6MessageTouch(banner,count) {
  if (!step6MotionAllowed() || banner.hidden || !banner.getClientRects().length) return;
  banner.querySelector('.step6-message-light')?.remove();
  const shine=document.createElement('span');
  shine.className='step6-message-light';shine.setAttribute('aria-hidden','true');
  shine.addEventListener('animationend',()=>shine.remove(),{once:true});
  shine.addEventListener('animationcancel',()=>shine.remove(),{once:true});
  banner.append(shine);setTimeout(()=>shine.remove(),1200);
  count.classList.remove('step6-message-pop');
  // Restart only on a changed unread count, never on a routine repaint.
  requestAnimationFrame(()=>{if(!count.hidden && step6MotionAllowed()){count.classList.add('step6-message-pop');count.addEventListener('animationend',()=>count.classList.remove('step6-message-pop'),{once:true});}});
}
// Pure visual state. Never persist or send it, and never replay an initial count.
let opticalIncomingPrevious = null;
function opticalRenderIncomingMotion(banner,count) {
  const snapshot = window.flowerOpticalIncomingSnapshot_?.();
  if (!snapshot) return;
  const previous = opticalIncomingPrevious;
  opticalIncomingPrevious = snapshot;
  let animate = false;
  for (const [id,next] of snapshot) {
    const old = previous?.get(id);
    const sameOrder = old && old.birth === next.birth;
    const seen = sameOrder ? new Set(old.seen || []) : new Set();
    const freshIdentity = !next.messageId || !seen.has(next.messageId);
    if (sameOrder && old.confirmed && next.confirmed && freshIdentity &&
        next.unread > old.unread && next.at > 0 &&
        (next.at > old.at || (next.at === old.at && next.messageId && next.messageId !== old.messageId))) animate = true;
    if(next.messageId)seen.add(next.messageId);
    while(seen.size>32)seen.delete(seen.values().next().value);
    next.seen = seen;
    // Older summaries and archival repeats cannot reset the visual high-water mark.
    if(sameOrder && old.at>next.at){next.at=old.at;next.messageId=old.messageId;}
  }
  if(animate && step6MotionAllowed()) step6MessageTouch(banner,count);
}
function getCatalogProductsFromResponse(data) {
  const rows = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : null;
  const placeholder = window.FlowerPrototype?.isOnline && window.FlowerPrototype.photoPlaceholder;
  if (!rows || !placeholder) return rows;
  // Старый снимок каталога остаётся пригодным, но локальная заглушка
  // отображается в новой версии без подписи.
  return rows.map(product => product?.image === "./flower/no-photo.svg?v=1"
    ? { ...product, image: placeholder } : product);
}

function getCatalogAvailabilityFromResponse(data) {
  const source = Array.isArray(data)
    ? data
    : data && Array.isArray(data.availability)
      ? data.availability
      : null;

  if (!source) return null;

  return new Map(
    source.map((item) => [String(item.id), item.available === true]),
  );
}

function normalizeCatalogAvailabilityRefreshSeconds(value, minimum = 30) {
  if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "") return null;
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  return seconds === 0 ? 0 : Math.min(2147483, Math.max(minimum, Math.ceil(seconds)));
}

function scheduleCatalogAvailabilityRefresh() {
  if (catalogAvailabilityRefreshTimer !== null) clearInterval(catalogAvailabilityRefreshTimer);
  catalogAvailabilityRefreshTimer = null;
  if (catalogAvailabilityRefreshInterval > 0) {
    catalogAvailabilityRefreshTimer = setInterval(() => {
      void refreshCatalogAvailabilityInBackground();
    }, catalogAvailabilityRefreshInterval);
  }
}

function configureCatalogAvailabilityRefresh(data) {
  if (!data || !Object.prototype.hasOwnProperty.call(data, "availabilityRefreshSeconds")) return;
  const seconds = normalizeCatalogAvailabilityRefreshSeconds(data.availabilityRefreshSeconds);
  if (seconds === null || seconds * 1000 === catalogAvailabilityRefreshInterval) return;
  catalogAvailabilityRefreshInterval = seconds * 1000;
  scheduleCatalogAvailabilityRefresh();
}

function scheduleCatalogFullRefresh() {
  if (catalogFullRefreshTimer !== null) clearInterval(catalogFullRefreshTimer);
  catalogFullRefreshTimer = null;
  if (catalogFullRefreshInterval > 0) {
    catalogFullRefreshTimer = setInterval(() => {
      void refreshCatalogInBackground();
    }, catalogFullRefreshInterval);
  }
}

function configureCatalogFullRefresh(data) {
  if (!data || !Object.prototype.hasOwnProperty.call(data, "catalogFullRefreshSeconds")) return;
  const seconds = normalizeCatalogAvailabilityRefreshSeconds(data.catalogFullRefreshSeconds, 60);
  if (seconds === null || seconds * 1000 === catalogFullRefreshInterval) return;
  catalogFullRefreshInterval = seconds * 1000;
  scheduleCatalogFullRefresh();
}

function catalogReceiptOrChatVisible_() {
  const chatModal = document.getElementById("orderChatModal");
  return Boolean((chatModal&&!chatModal.hidden)||(isDialogVisible(sheetModal)&&!savedSheetMode));
}

function catalogAfterOrderOutstanding_() {
  return ['queued','fetching','staged'].includes(catalogAfterOrderRefresh?.state);
}

function deferCatalogRefreshWhileChatOpen() {
  if(!catalogReceiptOrChatVisible_())return false;
  const recentReceiptRefresh=catalogAfterOrderRefresh?.state==='done'&&
    Date.now()-catalogLastSuccessfulRefreshAt<CATALOG_CACHE_TTL;
  if(!catalogAfterOrderOutstanding_()&&!recentReceiptRefresh)catalogRefreshDeferredForChat=true;
  return true;
}

// Only the confirmed receipt below may bypass the ordinary modal/network
// deferral. No old receipt or chat reopening starts a catalogue request.
function queueCatalogRefreshAfterConfirmedOrder_(orderId,requestId,generation) {
  if(!ONLINE_ORDERS||!requestId||generation!==window.FlowerOrders.checkoutGeneration()||
     !window.FlowerOrders.checkoutScopeCurrent())return;
  const previous=catalogAfterOrderRefresh;
  if(previous?.orderId===orderId&&previous.requestId===requestId&&previous.generation===generation){
    if(previous.state==='queued')void refreshCatalogInBackground();
    return;
  }
  catalogAfterOrderRefresh={orderId,requestId,generation,key:PENDING_SHEET_KEY,
    cart:JSON.stringify(cart),state:'queued'};
  catalogRefreshDeferredForChat=false;
  void refreshCatalogInBackground();
}

function validCatalogAfterOrderRefresh_(ticket) {
  if(ticket!==catalogAfterOrderRefresh||!['queued','fetching','staged'].includes(ticket.state)||ticket.key!==PENDING_SHEET_KEY||
     ticket.generation!==window.FlowerOrders.checkoutGeneration()||
     !window.FlowerOrders.checkoutScopeCurrent()||ticket.cart!==JSON.stringify(cart))return false;
  // A different receipt in another tab cannot be overwritten by this flight.
  try{
    const pending=JSON.parse(localStorage.getItem(ticket.key)||'null');
    return !pending||(pending.orderId===ticket.orderId&&pending.requestId===ticket.requestId);
  }catch{return false;}
}

function catalogAfterOrderCanApply_() {
  return !document.hidden&&!orderSending&&!checkoutOpening&&!readPendingOrderRequest()&&
    !catalogPopupPending&&!['cartModal','checkoutModal','clientModal','orderSelectModal','orderLabelModal','popup','restoreOrderModal']
      .some(id=>{const el=document.getElementById(id);return el&&isDialogVisible(el);});
}

async function refreshCatalogAvailabilityInBackground() {
  if (document.hidden || orderSending || !catalogReady || !products.length) {
    return null;
  }
  if (window.FlowerPrototype?.isOnline && (catalogPopupPending || isDialogVisible(popup))) return null;
  if (deferCatalogRefreshWhileChatOpen()) return null;
  if (catalogAfterOrderOutstanding_()) return refreshCatalogInBackground();
  if (catalogRefreshPromise) return catalogRefreshPromise;
  if (catalogAvailabilityRefreshPromise) {
    return catalogAvailabilityRefreshPromise;
  }

  const fullAtStart = catalogFullAppliedEpoch;
  const receiptAtStart=catalogAfterOrderRefresh;
  catalogAvailabilityRefreshPromise = (async () => {
    const url =
      `${CATALOG_API_URL}?availability=1&_=${encodeURIComponent(Date.now())}`;
    const data = await fetchJsonWithTimeout(
      url,
      { cache: "no-store" },
      CATALOG_AVAILABILITY_REQUEST_TIMEOUT,
    );
    // A confirmed full response can arrive while this older stock-only
    // request is in flight. Its stock must not be overwritten afterward.
    if (fullAtStart !== catalogFullAppliedEpoch||receiptAtStart!==catalogAfterOrderRefresh) return null;
    if (window.FlowerPrototype?.isOnline && (catalogPopupPending || isDialogVisible(popup))) return null;
    if (deferCatalogRefreshWhileChatOpen()) return null;

    if (isSeasonClosedResponse(data)) {
      catalogReady = false;
      showCatalogSeasonClosed();
      return null;
    }

    const availability = getCatalogAvailabilityFromResponse(data);
    if (!availability) {
      throw new Error("Сервер вернул некорректную доступность сортов");
    }

    const nextProducts = products.map((product) => {
      const id = String(product.id);
      return availability.has(id)
        ? { ...product, available: availability.get(id) }
        : product;
    });

    return applyCatalogProducts(nextProducts, {
      notify: true,
      preserveViewport: true,
    });
  })()
    .catch((error) => {
      // Этот короткий запрос лишь ускоряет фоновое обновление. Google Apps
      // Script иногда отвечает 404 после долгого редиректа или не укладывается
      // в срок. В таком случае оставляем уже подтверждённые данные: основной
      // минутный refresh продолжает работать и не засоряем консоль ожидаемой
      // сетевой ошибкой.
      if (
        error?.code !== "REQUEST_TIMEOUT" &&
        !/^HTTP (404|429|5\d\d)$/.test(String(error?.message || ""))
      ) {
        console.warn("Доступность сортов не обновилась", error);
      }
      return null;
    })
    .finally(() => {
      catalogAvailabilityRefreshPromise = null;
    });

  return catalogAvailabilityRefreshPromise;
}

function getCatalogSignature(list) {
  return JSON.stringify(
    (list || []).map((product) => [
      String(product.id),
      String(product.title || ""),
      String(product.description || ""),
      String(product.category || ""),
      String(product.subtype || ""),
      String(product.image || ""),
      Number(product.price) || 0,
      product.available === true,
      product.isHit === true,
      product.isNew === true,
    ]),
  );
}

let cartRemovalNotices = readCartRemovalNotices();

function readCartRemovalNotices() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_REMOVALS_KEY) || "[]");
    return Array.isArray(value)
      ? [...new Set(value.filter((name) => typeof name === "string" && name.trim()))]
      : [];
  } catch (error) {
    return [];
  }
}

function renderCartRemovalNotice() {
  const banner = document.getElementById("cartRemovalNotice");
  const list = document.getElementById("cartRemovalList");
  if (!banner || !list) return;
  list.replaceChildren();
  cartRemovalNotices.forEach((name) => {
    const item = document.createElement("li");
    item.textContent = name;
    list.appendChild(item);
  });
  banner.hidden = cartRemovalNotices.length === 0;
}

function rememberCartRemovals(names) {
  if (!names.length) return;
  cartRemovalNotices = [...new Set([...cartRemovalNotices, ...names])];
  try {
    localStorage.setItem(CART_REMOVALS_KEY, JSON.stringify(cartRemovalNotices));
  } catch (error) {
    console.warn("Уведомление корзины сохранено только до закрытия страницы", error);
  }
  renderCartRemovalNotice();
}

document.getElementById("dismissCartRemovalNotice")?.addEventListener("click", () => {
  cartRemovalNotices = [];
  try {
    localStorage.removeItem(CART_REMOVALS_KEY);
  } catch (error) {
    console.warn("Не удалось сохранить закрытие уведомления корзины", error);
  }
  renderCartRemovalNotice();
});
renderCartRemovalNotice();

function syncCartWithCatalog(nextProducts) {
  // Не меняем корзину, пока сервер подтверждает уже отправленный состав.
  if (readPendingOrderRequest() || rejectedOrderItems.length) {
    return { removed: [], priceChanges: [] };
  }
  const freshById = new Map(
    nextProducts.map((product) => [String(product.id), product]),
  );
  const removed = [];
  const priceChanges = [];

  const previousCart = JSON.stringify(cart);
  cart = cart.flatMap((item) => {
    const fresh = freshById.get(String(item.id));
    // Online row numbers may move when the owner inserts or sorts spreadsheet rows.
    // Never carry a quantity over to a different variety with the same number.
    const differentVariety = window.FlowerPrototype?.isOnline && fresh &&
      String(fresh.title || "").trim().toLowerCase() !== String(item.title || "").trim().toLowerCase();

    if (!fresh || fresh.available !== true || differentVariety) {
      removed.push(String(item.title || item.id));
      return [];
    }

    const previousPrice = Number(item.price) || 0;
    const nextPrice = Number(fresh.price) || 0;

    if (previousPrice !== nextPrice) {
      priceChanges.push({
        title: String(fresh.title || item.title || item.id),
        previousPrice,
        nextPrice,
      });
    }

    return [
      {
        ...fresh,
        qty: Math.max(1, Number(item.qty) || 1),
      },
    ];
  });

  rememberCartRemovals(removed);
  if (JSON.stringify(cart) !== previousCart) updateCart();
  return { removed, priceChanges };
}

function notifyCatalogCartChanges({ removed, priceChanges }) {
  const messages = [];

  if (removed.length === 1) {
    messages.push(`Сорт «${removed[0]}» закончился и удалён из корзины`);
  } else if (removed.length > 1) {
    messages.push(`Закончились сорта и удалены из корзины: ${removed.length}`);
  }

  if (priceChanges.length === 1) {
    const change = priceChanges[0];
    messages.push(
      `Цена «${change.title}» обновилась: ` +
        `${change.previousPrice.toLocaleString("ru-RU")} → ` +
        `${change.nextPrice.toLocaleString("ru-RU")} ₽`,
    );
  } else if (priceChanges.length > 1) {
    messages.push(`Цены в корзине обновились: ${priceChanges.length}`);
  }

  if (messages.length) showToast(`🌷 ${messages.join(". ")}`);
}

function captureCatalogViewport() {
  const firstVisibleCard = Array.from(document.querySelectorAll(".product")).find(
    (card) => {
      if (card.style.display === "none") return false;
      const rect = card.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    },
  );

  return {
    scrollY: window.scrollY,
    productId: firstVisibleCard?.dataset.productId || "",
    offsetTop: firstVisibleCard?.getBoundingClientRect().top || 0,
  };
}

function restoreCatalogViewport(viewport) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const anchor = viewport.productId
        ? Array.from(document.querySelectorAll(".product")).find(
            (card) => card.dataset.productId === viewport.productId,
          )
        : null;

      if (anchor && anchor.style.display !== "none") {
        const delta = anchor.getBoundingClientRect().top - viewport.offsetTop;
        window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "auto" });
        return;
      }

      window.scrollTo({ top: viewport.scrollY, behavior: "auto" });
    });
  });
}

function applyCatalogProducts(
  nextProducts,
  { notify = false, preserveViewport = false } = {},
) {
  const previousSignature = getCatalogSignature(products);
  const nextSignature = getCatalogSignature(nextProducts);
  const catalogChanged = previousSignature !== nextSignature;
  const viewport = preserveViewport && catalogChanged ? captureCatalogViewport() : null;

  if (catalogChanged) products = nextProducts;
  window.FlowerPhotoCache?.updateProducts(products);
  const cartChanges = syncCartWithCatalog(products);

  if (catalogChanged || !catalog.children.length) {
    renderProducts(viewport);
    applyProductSearch();
  }

  if (viewport && catalogChanged) restoreCatalogViewport(viewport);
  if (notify) notifyCatalogCartChanges(cartChanges);

  return {
    catalogChanged,
    availableCount: products.filter((product) => product.available === true).length,
    ...cartChanges,
  };
}

/* PRODUCTS */

function fitProductTitles(root = document) {
  const titles = root === document && titleFitObserver
    ? [...visibleTitleCards].flatMap(card => Array.from(card.querySelectorAll(".product-title")))
    : Array.from(root.querySelectorAll(".product-title"));
  const viewportWidth = window.innerWidth;
  const candidates = [];
  for (const title of titles) {
    const card = title.closest(".product");
    if (card && card.style.display === "none") continue;
    const availableWidth = title.clientWidth;
    const words = title.querySelectorAll(".product-title-word");
    if (!availableWidth || !words.length) continue;
    const previous = measuredTitleWidths.get(title);
    if (previous?.width === availableWidth && previous.viewportWidth === viewportWidth) continue;
    candidates.push({title,availableWidth,words});
  }
  // Сначала сбрасываем размеры всей видимой группы, затем читаем геометрию,
  // и только после всех измерений записываем новые размеры. Не чередуем
  // запись/принудительный пересчёт layout сотни раз на одном экране.
  for (const {title} of candidates) title.style.removeProperty("font-size");
  const fitted = [];
  for (const {title,availableWidth,words} of candidates) {
    const baseSize = Number.parseFloat(getComputedStyle(title).fontSize) || 16;
    let widestWord = 0;

    words.forEach((word) => {
      widestWord = Math.max(widestWord, word.getBoundingClientRect().width);
    });

    measuredTitleWidths.set(title,{width:availableWidth,viewportWidth});
    if (widestWord > availableWidth) {
      const fittedSize = Math.max(16,Math.floor((baseSize * availableWidth * 0.96) / widestWord * 10) / 10);
      fitted.push({title,fittedSize});
    }
  }
  for (const {title,fittedSize} of fitted) title.style.setProperty("font-size",fittedSize + "px","important");
}

let titleFitObserver = null;
const visibleTitleCards = new Set();
const measuredTitleWidths = new WeakMap();
let titleFitFrame = null;

function scheduleProductTitleFitting() {
  if (titleFitFrame !== null) return;
  titleFitFrame = requestAnimationFrame(() => {
    titleFitFrame = null;
    fitProductTitles();
  });
}

function observeProductTitleFitting(newCards) {
  if (newCards && titleFitObserver) {
    newCards.forEach(card => titleFitObserver.observe(card));
    return;
  }
  if (titleFitObserver) {
    titleFitObserver.disconnect();
  }
  titleFitObserver = null;
  visibleTitleCards.clear();

  if (!("IntersectionObserver" in window)) {
    fitProductTitles();
    return;
  }

  titleFitObserver = new IntersectionObserver(
    (entries, observer) => {
      if (observer !== titleFitObserver) return;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.isConnected) visibleTitleCards.add(entry.target);
        else visibleTitleCards.delete(entry.target);
      }
      if (visibleTitleCards.size) scheduleProductTitleFitting();
    },
    {
      rootMargin: "250px 0px",
    },
  );

  document.querySelectorAll(".product").forEach((card) => {
    titleFitObserver.observe(card);
  });
}

let titleResizeTimer = null;

window.addEventListener("resize", () => {
  clearTimeout(titleResizeTimer);

  titleResizeTimer = setTimeout(() => {
    scheduleProductTitleFitting();
  }, 100);
});


function testProductImageHost(productList, timeoutMs = 5000) {
  const testImageUrl = String(
    productList?.find((product) => product?.image)?.image || ""
  ).trim();

  if (!testImageUrl) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const image = new Image();
    let finished = false;

    const finish = (result) => {
      if (finished) return;
      finished = true;

      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;

      resolve(result);
    };

    const timer = setTimeout(() => {
      finish(false);
    }, timeoutMs);

    image.onload = () => finish(true);
    image.onerror = () => finish(false);

    const url = new URL(testImageUrl, window.location.href);

    // Реальная проверка сети, а не старой картинки из кэша
    url.searchParams.set("__vpn_test", Date.now().toString());

    image.src = url.href;
  });
}

/* Botanical Adaptive Prefetch — block user scroll during the preparation overlay. */
(() => {
  const root = document.documentElement;
  const screen = document.getElementById('loadingScreen');
  if (!screen) { root.classList.remove('flower-catalog-preparing'); return; }
  const stop = event => { if (screen.isConnected && event.cancelable) event.preventDefault(); };
  const stopKeys = event => {
    if (!screen.isConnected || event.target?.closest?.('button, input, textarea, select')) return;
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) event.preventDefault();
  };
  document.addEventListener('touchmove', stop, {passive:false, capture:true});
  document.addEventListener('wheel', stop, {passive:false, capture:true});
  document.addEventListener('keydown', stopKeys, true);
  const observer = new MutationObserver(() => {
    if (screen.isConnected) return;
    observer.disconnect();
    root.classList.remove('flower-catalog-preparing');
    document.removeEventListener('touchmove', stop, true);
    document.removeEventListener('wheel', stop, true);
    document.removeEventListener('keydown', stopKeys, true);
    // Continue the already-started cache queue after the overlay closes.
    if (catalogReady) warmRemainingProductImages();
  });
  observer.observe(screen.parentNode, {childList:true});
})();

function waitForInitialProductImages(limit = 24, timeoutMs = 8000) {
  const all = [...catalog.querySelectorAll('.product-image img')];
  const firstVisible = all.findIndex(image => {
    const r = image.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  });
  const start = Math.max(0, firstVisible);
  const images = all.slice(start, start + limit);
  // Recovered positions may be close to the end of the mounted window.
  for (let i = start - 1; i >= 0 && images.length < limit; i--) images.push(all[i]);
  images.forEach((image, i) => {
    image.loading = 'eager';
    const r = image.getBoundingClientRect();
    image.fetchPriority = (r.bottom > 0 && r.top < innerHeight) || i < 4 ? 'high' : 'auto';
  });
  return new Promise(resolve => {
    let timer, finished = false;
    const cleanup = [];
    const done = new Set(), decoding = new Set();
    const finish = timedOut => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup.forEach(fn => fn());
      const loaded = images.filter(img => img.complete && img.naturalWidth > 0 &&
        (img.getAttribute('src') !== window.FlowerPrototype?.photoPlaceholder ||
          img.dataset.photoUrl === window.FlowerPrototype?.photoPlaceholder || !window.FlowerPrototype?.isOnline)).length;
      resolve({total:images.length, loaded, failed:images.length-loaded, timedOut});
    };
    const check = () => { if (done.size === images.length) finish(false); };
    for (const img of images) {
      const settle = async () => {
        // The existing error handler may replace a failed thumbnail with its original.
        // Wait for that replacement rather than treating the first error as final.
        if (finished || img.dataset.startupPending || !img.complete || done.has(img) || decoding.has(img)) return;
        decoding.add(img);
        if (img.naturalWidth && typeof img.decode === 'function') await img.decode().catch(() => undefined);
        decoding.delete(img);
        if (finished || !img.complete) return;
        done.add(img); check();
      };
      const afterEvent = () => queueMicrotask(settle);
      img.addEventListener('load', afterEvent);
      img.addEventListener('error', afterEvent);
      cleanup.push(() => {img.removeEventListener('load', afterEvent);img.removeEventListener('error', afterEvent);});
      if (img.complete) queueMicrotask(settle);
    }
    timer = setTimeout(() => finish(true), timeoutMs);
    check();
  });
}

function showCatalogConnectionError(message) {
  const loadingScreen = document.getElementById("loadingScreen");
  const loadingText = loadingScreen?.querySelector(".loading-text");
  const loadingFlower = document.getElementById("loadingFlower");

  if (loadingScreen && loadingText) {
    loadingScreen.classList.remove("is-finishing");
    loadingText.classList.add("loading-error");
    loadingText.innerHTML =
      "<strong>Нет связи</strong>" +
      `<span>${escapeHtml(message)}</span>` +
      '<button type="button" onclick="location.reload()">Повторить</button>';

    if (loadingFlower) {
      loadingFlower.classList.remove("is-breathing");
    }
    return;
  }

  catalog.innerHTML =
    '<div class="catalog-load-error">' +
      '<div class="catalog-load-error-icon">🍅</div>' +
      "<strong>Нет связи</strong>" +
      `<span>${escapeHtml(message)}</span>` +
      '<button type="button" onclick="location.reload()">Повторить</button>' +
    "</div>";
}

// Botanical Smart Cache 1.1 — bounded recovery, independent of Smart Render.
// A slot is refilled immediately when its own cache write completes; no batch barrier.
// No new Image(), DOM nodes, or fixed delay between successful requests.
function updateBotanicalPhotoFlow(flow,wake=false) {
  if(!flow||!Number.isFinite(flow.updated)||!Number.isFinite(flow.until))return;
  const previous=window.BotanicalPhotoFlow;
  if(previous&&previous.updated>flow.updated)return;
  window.BotanicalPhotoFlow=flow;
  if(!previous||previous.updated!==flow.updated)window.FlowerPhotoCache?.releaseInterruptedAfterPause(flow);
  if(wake&&warmRemainingProductImages.state&&
     (!previous||previous.updated!==flow.updated||previous.terminal!==flow.terminal))warmRemainingProductImages();
}
function resumeBotanicalPhotoFlow(){
  try {navigator.serviceWorker?.controller?.postMessage({type:'flower-photo-flow-resume'});}catch{}
}
const SCROLL_PHOTO_LIMIT = 2;
const SCROLL_PHOTO_SETTLE = 280;
const SCROLL_PHOTO_RAMP_MS = 180;
const SCROLL_PHOTO_RECOVERY_MS = 4500;
function scrollPhotoAdmission(state,flow,now){
  if(!SCROLL_PHOTO_LIMIT||!flow?.until||flow.terminal||now<flow.until||now>=flow.until+SCROLL_PHOTO_RECOVERY_MS)
    return {limit:state.limit,until:0};
  const quietAt=state.photoScrollFastUntil||0;
  if(now<quietAt)return {limit:Math.min(state.limit,SCROLL_PHOTO_LIMIT),until:quietAt};
  if(quietAt&&now<quietAt+SCROLL_PHOTO_RAMP_MS)return {limit:Math.min(state.limit,SCROLL_PHOTO_LIMIT+2),until:quietAt+SCROLL_PHOTO_RAMP_MS};
  return {limit:state.limit,until:0};
}
function schedulePhotoQueue(state,due){
  if(Number.isFinite(due)&&(!state.retryTimer||state.retryDue!==due)){
    if(state.retryTimer)clearTimeout(state.retryTimer);
    state.retryDue=due;
    state.retryTimer=setTimeout(()=>{state.retryTimer=null;state.retryDue=0;warmRemainingProductImages();},Math.max(1,due-Date.now()));
  }else if(!Number.isFinite(due)&&state.retryTimer){
    clearTimeout(state.retryTimer);state.retryTimer=null;state.retryDue=0;
  }
}
function warmRemainingProductImages() {
  const state = warmRemainingProductImages.state ||= {
    ready:new Set(), attempts:new Map(), active:new Set(), scheduled:false,
    lastY:window.scrollY, direction:1, inactive:false, controller:null, photoScrollAt:0, photoScrollFastUntil:0, activeRecovery:0,
    blocked:null, limit:8, ceiling:12, epoch:null, previousRate:null,
    suspect:new Set(), recoveryAttempts:new Map(), retryAt:new Map(), retryTimer:null, retryDue:0, deferredRecovery:new Set(),
    legacy:new Set(), recovered:new Set(), recoveryWrites:0, reconciled:false, reconciling:false,
    list:[], signature:'', peak:0, failed:0, quotaFailures:0
  };
  if (state.scheduled) return;
  state.scheduled = true;
  queueMicrotask(() => {
    state.scheduled = false;
    if (!products.length || document.hidden || state.inactive || navigator.onLine === false ||
        document.querySelector('.header')?.classList.contains('season-closed') ||
        document.querySelector('#loadingScreen .loading-error')) return;
    const controller = navigator.serviceWorker?.controller;
    if (!controller || !window.FlowerPhotoCache) return; // Normal <img> loading remains available.
    if (state.controller !== controller) {
      state.controller = controller; state.blocked = null; state.attempts.clear();state.recoveryAttempts.clear();
      state.epoch = null; state.previousRate = null; state.limit=8; state.ceiling=12;
      state.reconciled=false; state.retryAt.clear(); state.legacy.clear();
    }
    const flow=window.BotanicalPhotoFlow, now=Date.now();
    if(state.blocked||flow?.terminal){schedulePhotoQueue(state,Infinity);return;}
    // The origin is closed to background work. Avoid rebuilding URL order and reading layout here.
    if(flow?.until>now){schedulePhotoQueue(state,flow.until);return;}
    const admission=scrollPhotoAdmission(state,flow,now);
    let backgroundActive=state.active.size-state.activeRecovery;
    if(admission.until&&backgroundActive>=admission.limit&&!state.suspect.size){
      schedulePhotoQueue(state,admission.until);return;
    }
    // A worker reply refills one photo slot; reuse resolved thumbnails across replies.
    // Weak keys follow this catalogue revision, without retaining retired products.
    const thumbs = state.thumbs ||= new WeakMap();
    function thumbFor(product) {
      const image = product.image, previous = thumbs.get(product);
      if (previous && previous.image === image) return previous.url;
      const url = flowerPhotoUrl(image, '400x0');
      thumbs.set(product, {image, url}); return url;
    }
    const all = [...new Set(products.map(thumbFor).filter(url=>
      /^https:\/\/server-flower\.duckdns\.org\/api\/files\/[^/?]+\/[^/?]+\/[^/?]+(?:\?.*)?$/.test(url)))];
    const signature = all.join('\n');
    if (signature !== state.signature) {
      state.signature = signature; state.list = all; state.reconciled=false;
      const allowed = new Set(all);
      for (const url of state.ready) if (!allowed.has(url)) state.ready.delete(url);
      for (const map of [state.attempts,state.recoveryAttempts,state.retryAt])
        for (const url of map.keys()) if (!allowed.has(url)) map.delete(url);
      for (const set of [state.suspect,state.legacy,state.recovered])
        for (const url of set) if (!allowed.has(url)) set.delete(url);
    }
    const list = catalogRenderedProducts;
    const visibleId = captureCatalogViewport().productId;
    const index = Math.max(0, list.findIndex(p=>String(p.id)===visibleId));
    const ordered = state.direction > 0
      ? [...list.slice(index), ...list.slice(0,index).reverse()]
      : [...list.slice(0,index+1).reverse(), ...list.slice(index+1)];
    const candidates = [...new Set([...ordered.map(thumbFor), ...all])];
    const eligible = new Set(all);
    function tune(result) {
      if (!result?.ok) {
        state.failed++;
        if (result?.reason==='quota' && ++state.quotaFailures>=2) state.blocked='quota';
        else if (result?.reason==='storage') state.blocked='storage';
        state.limit=Math.max(6,state.limit-2); state.epoch=null; state.previousRate=null;
        return;
      }
      if (result.source!=='network') return; // Cache hits cannot inflate network throughput.
      const now=performance.now();
      const epoch=state.epoch ||= {start:now,count:0,limit:state.limit};
      if (epoch.limit!==state.limit) {state.epoch=null;return;}
      if (++epoch.count<16 || now-epoch.start<500) return;
      const rate=(epoch.count-1)*1000/Math.max(1,now-epoch.start);
      if (state.previousRate!==null && rate<state.previousRate*0.9) {
        state.limit=Math.max(6,state.limit-2); state.ceiling=state.limit; state.previousRate=null;
      } else {
        state.previousRate=rate;
        if (state.limit<state.ceiling) state.limit=Math.min(state.ceiling,state.limit+2);
      }
      state.epoch=null;
    }
    let nextRetry = Infinity;
    const priority = state.suspect.size?[...new Set([...candidates.filter(url=>state.suspect.has(url)),...candidates])]:candidates;
    for (const url of priority) {
      if (state.active.size>=state.limit) break;
      if (!eligible.has(url) || state.ready.has(url) || state.active.has(url)) continue;
      const recovery=state.suspect.has(url);
      if (!recovery && state.legacy.has(url)) continue;
      if (recovery ? (state.recoveryAttempts.get(url)||0)>=2 : (state.attempts.get(url)||0)>=2) continue;
      const retryAt=state.retryAt.get(url)||0;
      if (retryAt>Date.now()) {nextRetry=Math.min(nextRetry,retryAt);continue;}
      if(!recovery&&admission.until&&backgroundActive>=admission.limit){
        nextRetry=Math.min(nextRetry,admission.until);continue;
      }
      state.retryAt.delete(url);
      if(recovery)state.activeRecovery++;else backgroundActive++;
      state.active.add(url); state.peak=Math.max(state.peak,state.active.size);
      window.BotanicalPerf?.prefetchStart(1);
      void (async () => {
        let result=null;
        try {
          const results=await window.FlowerPhotoCache.prefetch([url],recovery);
          result=results?.find(item=>item.url===url)||null;
          // A normal request already in flight cannot clear a subsequently reported decode error.
          if (controller===state.controller && state.list.includes(url)) {
            updateBotanicalPhotoFlow(result?.flow);
            if(recovery&&!result?.deferred){
              state.recoveryAttempts.set(url,(state.recoveryAttempts.get(url)||0)+1);
              state.deferredRecovery.delete(url);
            }
            const rate=result?.httpStatus===429||result?.deferred===true;
            const verified = result?.ok && !result.opaque;
            const legacy = !recovery && (result?.reason === 'unverified' || result?.opaque);
            if(rate){
              if(recovery)state.deferredRecovery.add(url);
              state.retryAt.set(url,Math.max(Date.now()+1,result.retryAt||0));
            } else if (legacy) {
              state.legacy.add(url);
            } else if (verified && (recovery || !state.suspect.has(url))) {
              state.ready.add(url); state.attempts.delete(url); state.retryAt.delete(url);
              if (recovery) {
                state.suspect.delete(url); state.legacy.delete(url); state.recovered.add(url); state.recoveryWrites++;
                const placeholder = window.FlowerPrototype?.photoPlaceholder;
                for (const img of catalog.querySelectorAll('.product-image img[data-photo-url]')) {
                  if (img.dataset.photoUrl === url && img.getAttribute('src') === placeholder) {
                    retryRecoveredCatalogPhoto(img);
                  }
                }
              }
            } else if (controller===navigator.serviceWorker?.controller) {
              if (!results) state.blocked='worker-unavailable';
              else if (!recovery && !state.suspect.has(url)) state.attempts.set(url,(state.attempts.get(url)||0)+1);
              if (!verified) state.retryAt.set(url,Date.now()+(recovery?1000:350));
            }
            if (!legacy&&!rate) tune(verified ? result : {...result,ok:false});
          }
          if (result) window.BotanicalPerf?.cacheObserved?.(result,true);
        } catch {
          const attempts=recovery?state.recoveryAttempts:state.attempts;
          attempts.set(url,(attempts.get(url)||0)+1);
          state.retryAt.set(url,Date.now()+1000);
        } finally {
          state.active.delete(url);
          if(recovery)state.activeRecovery--;
          window.BotanicalPerf?.prefetchEnd(1,result?.ok?1:0);
          warmRemainingProductImages();
        }
      })();
    }
    schedulePhotoQueue(state,nextRetry);
    // One final disk reconciliation per list/recovery cycle. No polling and no infinite retry.
    if (!state.active.size && !Number.isFinite(nextRetry) && !state.reconciled && !state.reconciling && !state.blocked) {
      state.reconciled=true; state.reconciling=true;
      const checkedSignature=state.signature;
      void (async()=>{
        try {
          const keys=new Set((await (await caches.open('flower-product-images-v1')).keys()).map(k=>k.url));
          if (state.signature!==checkedSignature || state.controller!==controller) return;
          // A legacy opaque entry may exist on disk without a successful response.
          for (const url of state.ready) if (!keys.has(url)) state.ready.delete(url);
        } catch { /* Optional storage; normal image loading still works. */ }
        finally {state.reconciling=false;warmRemainingProductImages();}
      })();
    }
  });
}
window.addEventListener('scroll', () => {
  const state = warmRemainingProductImages.state;
  if (!state) return;
  const y=window.scrollY;
  if (y!==state.lastY) {
    state.direction=y>state.lastY?1:-1;
    if(SCROLL_PHOTO_LIMIT){
      const flow=window.BotanicalPhotoFlow, now=Date.now();
      if(flow?.until&&!flow.terminal&&now<flow.until+SCROLL_PHOTO_RECOVERY_MS){
        const elapsed=Math.max(8,now-state.photoScrollAt);
        const distance=Math.abs(y-state.lastY);
        if(distance>=24&&(elapsed<=160||distance>=96)&&distance*1000/Math.min(elapsed,160)>=720)
          state.photoScrollFastUntil=now+SCROLL_PHOTO_SETTLE;
        state.photoScrollAt=now;
      }
    }
  }
  state.lastY=y;
  // Reprioritize the next free slot without cancelling in-flight requests.
  if (state.active.size<state.limit) warmRemainingProductImages();
}, {passive:true});
document.addEventListener('visibilitychange', () => {
  if (warmRemainingProductImages.state && !document.hidden) warmRemainingProductImages();
});
window.addEventListener('online', () => {
  const state=warmRemainingProductImages.state;
  if (state) {state.attempts.clear();state.recoveryAttempts.clear();state.retryAt.clear();state.reconciled=false; if(state.blocked==='worker-unavailable')state.blocked=null;warmRemainingProductImages();}
});
window.addEventListener('pagehide', () => {
  const state=warmRemainingProductImages.state; if(state)state.inactive=true;
});
window.addEventListener('pageshow', () => {
  const state=warmRemainingProductImages.state; if(state){state.inactive=false;warmRemainingProductImages();}
});
function retryRecoveredCatalogPhoto(img) {
  const state = warmRemainingProductImages.state;
  const url = img.dataset.photoUrl;
  if (!img.isConnected || img.dataset.photoRepairAttempted || !state?.recovered.has(url) ||
      !state.ready.has(url) || state.controller !== navigator.serviceWorker?.controller) return false;
  img.dataset.photoRepairAttempted = '1';
  img.src = url; // The service worker has already stored this exact URL.
  return true;
}

// Called only by the actual tile error handler, not by removed/retired image nodes.
// A fallback original remains visible while the thumbnail gets bounded recovery in the background.
function requestCatalogPhotoRecovery(url) {
  warmRemainingProductImages();
  const state=warmRemainingProductImages.state;
  if (!state || !url) return;
  if (!state.suspect.has(url)) {
    state.suspect.add(url); state.ready.delete(url); state.recovered.delete(url); state.reconciled=false;
    state.retryAt.set(url,Date.now()+350);
  }
  warmRemainingProductImages();
}
window.BotanicalCacheStatus = (cacheKeys = null) => {
  const s=warmRemainingProductImages.state;
  if(!s)return null;
  const keys=Array.isArray(cacheKeys)?new Set(cacheKeys):null;
  return {total:s.list.length,confirmed:s.list.filter(url=>s.ready.has(url)).length,
    actualCached:keys?s.list.filter(url=>keys.has(url)).length:null,
    inFlight:s.active.size,limit:s.limit,peak:s.peak,failed:s.failed,
    exhausted:s.list.filter(url=>!s.ready.has(url)&&(s.suspect.has(url)?(s.recoveryAttempts.get(url)||0)>=2:(s.attempts.get(url)||0)>=2)).length,
    suspect:s.list.filter(url=>s.suspect.has(url)).length,
    deferredRecovery:s.list.filter(url=>s.deferredRecovery.has(url)&&s.suspect.has(url)&&(s.recoveryAttempts.get(url)||0)<2).length,
    recoveryAttempts:[...s.recoveryAttempts.values()].reduce((a,b)=>a+b,0),
    recoveryWrites:s.recoveryWrites,recovered:s.recovered.size,reconciled:s.reconciled&&!s.reconciling,
    blocked:s.blocked,controlled:Boolean(navigator.serviceWorker?.controller)};
};

function renderProducts(viewport = null) {
  window.FlowerUI?.renderCategories?.(products);
  const selection = typeof searchInput === 'undefined'
    ? products : matchingCatalogProducts(normalizeSearchText(searchInput.value));
  if (!viewport || !refreshMountedCatalogProducts(selection)) resetCatalogTiles(selection, viewport);
}

const CATALOG_INITIAL_COUNT = 24;
let catalogRenderedProducts = [];
let catalogWindowStart = 0, catalogWindowEnd = 0;
let catalogColumns = 2, catalogRowGap = 9, catalogEstimate = 320;
let catalogRowHeights = new Map(), catalogCards = new Map();
let catalogTopSpacer = null, catalogBottomSpacer = null;
let catalogLayoutWidth = 0, catalogLastScroll = 0, catalogRenderFrame = 0;
let catalogPriorityStart = 0, catalogPriorityEnd = 8;
let catalogPopupPending = false;
const catalogSizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
  if (!catalogTopSpacer?.isConnected) return;
  measureCatalogRows();
}) : null;

const productSearchIndex = new WeakMap();

function productSearchText(product) {
  if (!productSearchIndex.has(product)) {
    productSearchIndex.set(product, normalizeSearchText(`
${product.id}
#${product.id}
№${product.id}
${product.title}
${product.description}
${product.category || ""}
${product.subtype || ""}
${product.available === true ? "" : "нет в наличии недоступен"}
`));
  }
  return productSearchIndex.get(product);
}

function catalogGeometry() {
  const style = getComputedStyle(catalog);
  const columns = style.gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length;
  const gap = parseFloat(style.rowGap) || 0;
  const width = catalog.clientWidth;
  return {columns: Math.max(1, Math.min(4, columns || (innerWidth >= 900 ? 4 : innerWidth >= 560 ? 3 : 2))), gap, width};
}
function configureCatalogGeometry() {
  const g = catalogGeometry();
  catalogColumns = g.columns;
  catalogRowGap = g.gap;
  catalogLayoutWidth = g.width;
  catalogEstimate = Math.max(230, (g.width - (g.columns - 1) * g.gap) / g.columns + 151);
}
function catalogRowCount() { return Math.ceil(catalogRenderedProducts.length / catalogColumns); }
function catalogRowHeight(row) { return catalogRowHeights.get(row) ?? catalogEstimate; }
function catalogOffset(row) {
  let height = 0;
  for (let i = 0; i < row; i++) height += catalogRowHeight(i) + catalogRowGap;
  return height;
}
function catalogContentTop() {
  return catalog.getBoundingClientRect().top + (parseFloat(getComputedStyle(catalog).paddingTop) || 0);
}
function catalogRowAt(offset) {
  const count = catalogRowCount();
  let y = 0;
  for (let row = 0; row < count; row++) {
    y += catalogRowHeight(row) + catalogRowGap;
    if (offset < y) return row;
  }
  return Math.max(0, count - 1);
}
function measureCatalogRows() {
  if (!catalogCards.size || !catalog.clientWidth) return;
  const heights = new Map();
  for (const [index, card] of catalogCards) {
    const row = Math.floor(index / catalogColumns);
    const height = card.offsetHeight;
    if (height > 0) heights.set(row, Math.max(height, heights.get(row) || 0));
  }
  for (const [row, height] of heights) catalogRowHeights.set(row, height);
}
function makeCatalogSpacer() {
  const spacer = document.createElement('div');
  spacer.className = 'catalog-smart-spacer';
  spacer.setAttribute('aria-hidden', 'true');
  spacer.hidden = true;
  return spacer;
}
function sizeCatalogSpacers(start, end) {
  const firstRow = Math.floor(start / catalogColumns);
  const lastRow = Math.ceil(end / catalogColumns);
  const totalRows = catalogRowCount();
  const top = firstRow ? Math.max(0, catalogOffset(firstRow) - catalogRowGap) : 0;
  const bottom = lastRow < totalRows ? Math.max(0, catalogOffset(totalRows) - catalogOffset(lastRow) - catalogRowGap) : 0;
  catalogTopSpacer.hidden = firstRow === 0;
  catalogTopSpacer.style.height = top + 'px';
  catalogBottomSpacer.hidden = lastRow >= totalRows;
  catalogBottomSpacer.style.height = bottom + 'px';
}
function releaseCatalogCard(card) {
  titleFitObserver?.unobserve(card);
  visibleTitleCards.delete(card);
  catalogSizeObserver?.unobserve(card);
  const image = card.querySelector('.product-image img');
  if (image) { flowerCancelStartupPhoto(image); image.removeAttribute('src'); image.removeAttribute('srcset'); }
  card.remove();
}
function mountCatalogWindow(startRow, endRow, preserve = true) {
  const start = startRow * catalogColumns;
  const end = Math.min(catalogRenderedProducts.length, endRow * catalogColumns);
  if (start === catalogWindowStart && end === catalogWindowEnd && catalogTopSpacer?.isConnected) return;
  measureCatalogRows();
  // Retain already-visible DOM nodes, including loaded pictures and controls.
  const anchor = preserve ? [...catalogCards.entries()].find(([index, card]) => {
    if (index < start || index >= end) return false;
    const r = card.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight;
  })?.[1] : null;
  const anchorTop = anchor?.getBoundingClientRect().top;
  for (const [index, card] of catalogCards) {
    if (index < start || index >= end) { releaseCatalogCard(card); catalogCards.delete(index); }
  }
  // Only build new runs; never detach existing overlapping cards.
  const newCards = [];
  let index = start;
  while (index < end) {
    if (catalogCards.has(index)) { index++; continue; }
    let next = index + 1;
    while (next < end && !catalogCards.has(next)) next++;
    const cards = createCatalogCards(index, next);
    const fragment = document.createDocumentFragment();
    cards.forEach((card, i) => { catalogCards.set(index + i, card); fragment.append(card); newCards.push(card); });
    catalog.insertBefore(fragment, catalogCards.get(next) || catalogBottomSpacer);
    index = next;
  }
  catalogWindowStart = start;
  catalogWindowEnd = end;
  sizeCatalogSpacers(start, end);
  syncProductCardsFromCart();
  if (newCards.length) {
    observeProductTitleFitting(titleFitObserver ? newCards : null);
    newCards.forEach(card => catalogSizeObserver?.observe(card));
  }
  measureCatalogRows();
  if (anchor?.isConnected && anchorTop !== undefined) {
    const delta = anchor.getBoundingClientRect().top - anchorTop;
    if (Math.abs(delta) > 2) window.scrollBy({top: delta, behavior:'auto'});
  }
}
function windowForCatalogRow(row, before, after) {
  const total = catalogRowCount();
  const minimumRows = Math.ceil(CATALOG_INITIAL_COUNT / catalogColumns);
  const start = Math.max(0, row - before);
  const end = Math.min(total, Math.max(row + after + 1, start + minimumRows));
  return [start, end];
}
// A price/stock refresh with unchanged order should not reload visible photos
// or recreate controls for products whose data has not changed.
function refreshMountedCatalogProducts(selection) {
  if (!catalogTopSpacer?.isConnected || selection.length !== catalogRenderedProducts.length ||
      !selection.every((p,i) => String(p.id) === String(catalogRenderedProducts[i].id))) return false;
  const geometry = catalogGeometry();
  if (geometry.columns !== catalogColumns || Math.abs(geometry.width - catalogLayoutWidth) > 2 || geometry.gap !== catalogRowGap) return false;
  const old = catalogRenderedProducts;
  catalogRenderedProducts = selection;
  const added = [];
  for (const [index, card] of catalogCards) {
    if (getCatalogSignature([old[index]]) === getCatalogSignature([selection[index]])) continue;
    const next = createCatalogCards(index, index + 1)[0];
    // The existing purchase closure is bound to the old data, so only this card
    // is replaced. Others keep their image and control nodes intact.
    card.before(next);
    releaseCatalogCard(card);
    catalogCards.set(index, next);
    added.push(next);
  }
  if (added.length) {
    observeProductTitleFitting(titleFitObserver ? added : null);
    added.forEach(card => catalogSizeObserver?.observe(card));
  }
  syncProductCardsFromCart();
  measureCatalogRows();
  return true;
}
function resetCatalogTiles(selection, viewport = null) {
  for (const card of catalogCards.values()) releaseCatalogCard(card);
  catalogCards.clear();
  titleFitObserver?.disconnect();
  titleFitObserver = null;
  visibleTitleCards.clear();
  catalogSizeObserver?.disconnect();
  const keepMeasurements = viewport && selection.length === catalogRenderedProducts.length &&
    selection.every((p,i) => String(p.id) === String(catalogRenderedProducts[i].id));
  const oldColumns = catalogColumns, oldWidth = catalogLayoutWidth;
  catalogRenderedProducts = selection;
  catalogWindowStart = catalogWindowEnd = -1;
  configureCatalogGeometry();
  if (!keepMeasurements || oldColumns !== catalogColumns || Math.abs(oldWidth - catalogLayoutWidth) > 2) catalogRowHeights.clear();
  catalogTopSpacer = makeCatalogSpacer(); catalogBottomSpacer = makeCatalogSpacer();
  catalog.classList.add('catalog-smart-render');
  catalog.replaceChildren(catalogTopSpacer, catalogBottomSpacer);
  if (!selection.length) { catalogWindowStart = catalogWindowEnd = 0; return; }
  const anchorIndex = viewport?.productId ? selection.findIndex(p => String(p.id) === viewport.productId) : -1;
  const anchorRow = anchorIndex >= 0 ? Math.floor(anchorIndex / catalogColumns) : 0;
  const screenRows = Math.max(2, Math.ceil(innerHeight / catalogEstimate));
  catalogPriorityStart = anchorRow * catalogColumns;
  catalogPriorityEnd = (anchorRow + screenRows + 1) * catalogColumns;
  mountCatalogWindow(...windowForCatalogRow(anchorRow, screenRows * 2, screenRows * 3), false);
}
function appendCatalogBatchIfNear(force = false) {
  if (!catalogReady || !catalogRenderedProducts.length || !catalogTopSpacer?.isConnected || !catalog.clientWidth || document.hidden) return;
  // The product popup uses its original card as the source for purchase actions.
  if (document.body.style.overflow === 'hidden' || isDialogVisible(popup)) return;
  const geometry = catalogGeometry();
  if (geometry.columns !== catalogColumns || Math.abs(geometry.width - catalogLayoutWidth) > 2 || geometry.gap !== catalogRowGap) {
    const anchor = captureCatalogViewport();
    resetCatalogTiles(catalogRenderedProducts, anchor);
    restoreCatalogViewport(anchor);
    return;
  }
  const y = window.scrollY, direction = y >= catalogLastScroll ? 1 : -1;
  catalogLastScroll = y;
  const contentTop = catalogContentTop();
  const viewportTop = Math.max(0, -contentTop);
  const viewportBottom = Math.max(0, innerHeight - contentTop);
  const first = catalogRowAt(viewportTop), last = catalogRowAt(viewportBottom);
  const startRow = Math.floor(catalogWindowStart / catalogColumns), endRow = Math.ceil(catalogWindowEnd / catalogColumns);
  const totalRows = catalogRowCount();
  const screenRows = Math.max(2, Math.ceil(innerHeight / catalogEstimate));
  // Hysteresis: update only when nearing the edge of the buffered window.
  if (!force && (startRow === 0 || first - startRow >= screenRows) && (endRow === totalRows || endRow - last > screenRows)) return;
  let before = screenRows * (direction < 0 ? 3 : 2);
  let after = screenRows * (direction > 0 ? 3 : 2);
  let [start, end] = windowForCatalogRow(first, before, after + (last - first));
  catalogPriorityStart = first * catalogColumns;
  catalogPriorityEnd = (last + 1) * catalogColumns;
  const focused = document.activeElement?.closest?.('.product');
  if (focused && catalog.contains(focused)) {
    const focusedIndex = Number(focused.dataset.smartIndex);
    const focusedRow = Math.floor(focusedIndex / catalogColumns);
    if (focusedRow < start || focusedRow >= end) document.activeElement?.blur();
  }
  mountCatalogWindow(start, end);
}
function scheduleCatalogWindow() {
  if (catalogRenderFrame) return;
  catalogRenderFrame = requestAnimationFrame(() => { catalogRenderFrame = 0; appendCatalogBatchIfNear(true); });
}
window.addEventListener('resize', scheduleCatalogWindow, {passive:true});

function createCatalogCards(start, end) {
  const displayedProducts = catalogRenderedProducts.slice(start, end);
  const newCards = [];

  displayedProducts.forEach((product, offset) => {
    const productIndex = start + offset;
    const cleanTitle = product.title;

    const card = document.createElement("div");

    card.className = "product";

    card.dataset.productId = String(product.id);
    card.dataset.smartIndex = String(productIndex);
    card.dataset.flowerCategory = product.category || "";
    card.dataset.flowerSubtype = product.subtype || "";
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", product.title);
    card.tabIndex = 0;
    card.dataset.available = product.available === true ? "true" : "false";

    card.dataset.search = productSearchText(product);

    card.innerHTML = `

  <div class="product-number">
    ${escapeHtml(product.id)}
  </div>

  <div class="product-image">

  <img
    ${flowerStartupPhoto(product.image) ? '' : 'src="'+escapeHtml(flowerPhotoUrl(product.image, '400x0'))+'"'}
    data-photo-url="${escapeHtml(flowerPhotoUrl(product.image, '400x0'))}"
    alt="${escapeHtml(product.title)}"
    width="104"
    height="116"
    loading="eager"
    fetchpriority="${productIndex >= catalogPriorityStart && productIndex < catalogPriorityEnd ? "high" : "auto"}"
    decoding="async"
  >

</div>

  <div class="product-info">

   <div class="product-title">
  ${escapeHtml(cleanTitle)}
</div>

${product.available === true ? "" : '<div class="badge-stock">Нет в наличии</div>'}

<div class="cart-stamp" aria-live="polite" aria-hidden="true"></div>
  </div>

  <div class="product-right">

    <div class="product-price">
      ${escapeHtml(product.price)} ₽
    </div>

    <div class="controls">

      <button class="minus" aria-label="Уменьшить количество">
        −
      </button>

      <span class="qty">

  <span class="qty-value">
    1
  </span>

</span>

      <button class="plus" aria-label="Увеличить количество">
        +
      </button>

    </div>

    <button class="add-btn">
      <span class="qwen-button-reflection" aria-hidden="true"></span>Добавить
    </button>

  </div>

`;

    const titleEl = card.querySelector(".product-title");
    const titleLength = String(product.title || "").length;
    const titleWords = String(product.title || "").trim().split(/\s+/);

    titleEl.replaceChildren();

    titleWords.forEach((wordText) => {
      const word = document.createElement("span");

      word.className = "product-title-word";
      word.textContent = wordText;
      titleEl.appendChild(word);
    });

    if (titleLength > 24) titleEl.classList.add("title-long");
    if (titleLength > 40) titleEl.classList.add("title-very-long");
    window.FlowerUI?.formatTileTitle?.(titleEl);

    let qty = 1;

    let qtyAnimating = false;

    const qtyBubble = card.querySelector(".qty");

    const qtyText = card.querySelector(".qty-value");

    const addBtn = card.querySelector(".add-btn");

    const plusBtn = card.querySelector(".plus");

    const minusBtn = card.querySelector(".minus");

    card.setDisplayedQuantity = (value) => {
      qty = Math.max(1, Number(value) || 1);
      qtyText.textContent = String(qty);
    };

    /* PLUS */

    card.querySelector(".plus").addEventListener("click", (e) => {
      e.stopPropagation();
      press(e.currentTarget);
      vibrate(15);

      if (qtyAnimating) return;

      const cartQty = getCartQuantity(product.id);

      if (cartQty > 0) {
        qtyBubble.classList.add("qty-bounce");
        changeCartQuantity(product.id, 1);

        setTimeout(() => {
          qtyBubble.classList.remove("qty-bounce");
        }, 220);

        return;
      }

      qtyAnimating = true;

      qty++;

      const oldValue = qtyText.textContent;

      qtyText.innerHTML = `
  <span class="qty-inner old">
    ${oldValue}
  </span>

  <span class="qty-inner new">
    ${qty}
  </span>
`;

      qtyBubble.classList.add("qty-bounce");

      setTimeout(() => {
        qtyBubble.classList.remove("qty-bounce");

        qtyText.textContent = qty;

        qtyAnimating = false;
      }, 220);
    });

    /* MINUS */

    card.querySelector(".minus").addEventListener("click", (e) => {
      e.stopPropagation();
      press(e.currentTarget);
      vibrate(15);
      if (qtyAnimating) return;

      const cartQty = getCartQuantity(product.id);

      if (cartQty > 0) {
        qtyBubble.classList.add("qty-bounce");
        changeCartQuantity(product.id, -1);

        setTimeout(() => {
          qtyBubble.classList.remove("qty-bounce");
        }, 220);

        return;
      }

      qtyAnimating = true;

      if (qty > 1) {
        qty--;

        qtyText.innerHTML = `
  <span class="qty-inner new">
    ${qty}
  </span>
`;

        qtyBubble.classList.add("qty-bounce");

        setTimeout(() => {
          qtyBubble.classList.remove("qty-bounce");

          qtyText.textContent = qty;

          qtyAnimating = false;
        }, 220);
      } else {
        qtyAnimating = false;
      }
    });

    if (!product.available) {
      addBtn.textContent = "Добавить";

      qtyText.textContent = "0";

      addBtn.disabled = true;

      plusBtn.disabled = true;

      minusBtn.disabled = true;

      card.classList.add("out-of-stock");
      card.setAttribute("aria-disabled", "true");
    }
    /* ADD BUTTON */

    card.querySelector(".add-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      press(e.currentTarget);
      const cartQty = getCartQuantity(product.id);
      addToCart(product, cartQty > 0 ? 1 : qty);
      vibrate(15);
      // Same desktop keyboard workflow as the tomato catalogue. Do not steal
      // focus from a product modal or open a software keyboard on touch devices.
      if (hasDesktopSearchQuery() && canUseDesktopCatalogSearch()) {
        searchInput.focus({ preventScroll: true });
        searchInput.select();
      }
    });

    /* POPUP */

    card.addEventListener("click", (e) => {
      if (e.target.closest(".controls") || e.target.closest(".add-btn")) {
        return;
      }

      if (catalogPopupPending || isDialogVisible(popup)) return;
      catalogPopupPending = true;
      press(card);
      lockBody();

      document.getElementById("popupTitle").textContent = product.title;

      document.getElementById("popupDescription").textContent =
        product.description;
      window.FlowerUI?.openProduct(product, card);
      revealProductPopup();
    });

    const img = card.querySelector(".product-image img");
    const imageBox = card.querySelector(".product-image");

    if (img && imageBox) {
      const showImage = () => {
        const source=img.getAttribute('src')===img.dataset.startupBlob ? img.dataset.photoUrl : img.getAttribute('src');
        if (!source || !img.naturalWidth) return;
        if (img.dataset.failedThumb && source===(flowerPhotoVariants(product.image)?.medium || flowerPhotoUrl(product.image))) {
          window.BotanicalPerf?.photoOutcome('fallbackLoaded',img.dataset.photoUrl);
        } else if (source===img.dataset.photoUrl) {
          window.BotanicalPerf?.photoOutcome('primaryLoaded',img.dataset.photoUrl);
        }
        imageBox.classList.remove("image-failed");
        imageBox.classList.add("image-ready");
        img.classList.add("loaded");
      };
      const showImageFallback = () => {
        const source=img.getAttribute('src')===img.dataset.startupBlob ? img.dataset.photoUrl : img.getAttribute('src');
        if (!source || !img.complete || img.naturalWidth>0) return;
        const placeholder=window.FlowerPrototype?.isOnline && window.FlowerPrototype.photoPlaceholder;
        if (source===placeholder) return;
        const full=flowerPhotoVariants(product.image)?.medium || flowerPhotoUrl(product.image), thumb=img.dataset.photoUrl;
        if (source===thumb && thumb!==full && !img.dataset.photoRepairAttempted) {
          img.dataset.failedThumb='1';
          window.BotanicalPerf?.photoOutcome('thumbnailError',thumb);
          requestCatalogPhotoRecovery(thumb);
        } else {
          window.BotanicalPerf?.photoOutcome('originalError',thumb);
        }
        img.classList.remove("loaded");
        imageBox.classList.remove("image-ready");
        imageBox.classList.add("image-failed");
        if (source !== thumb && retryRecoveredCatalogPhoto(img)) return;
        if (img.dataset.photoRepairAttempted && placeholder) img.src = placeholder;
        else flowerPhotoFallback(img, product.image, placeholder);
      };

      img.addEventListener("load", showImage);
      img.addEventListener("error", showImageFallback);
      window.FlowerPhotoCache?.loadStartupPhoto?.(img);
      if (img.getAttribute("src") && img.complete) {
        if (img.naturalWidth > 0) {
          showImage();
        } else {
          showImageFallback();
        }
      }
    }

    newCards.push(card);
  });
  return newCards;
}

function restoreCatalogAfterChat() {
  if (catalogAfterOrderOutstanding_()||catalogRefreshDeferredForChat) {
    catalogRefreshDeferredForChat = false;
    void refreshCatalogInBackground();
  }
  if (!catalog || catalog.children.length || !products.length) return false;

  renderProducts();
  applyProductSearch();
  return true;
}

window.restoreCatalogAfterChat = restoreCatalogAfterChat;

/* ADD TO CART */

function addToCart(product, qty) {
  const existing = cart.find((item) => {
    return String(item.id) === String(product.id);
  });

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      ...product,
      qty,
    });
  }

  updateCart();
}

/* UPDATE CART */

function updateCart() {
  const totalItems = cart.reduce((sum, item) => {
    return sum + item.qty;
  }, 0);

  const totalPrice = cart.reduce((sum, item) => {
    return sum + item.price * item.qty;
  }, 0);

  document.getElementById("cartCount").textContent = `${totalItems} шт.`;

  const cartPrice = document.getElementById("cartPrice");
  const formattedTotalPrice = `${totalPrice.toLocaleString("ru-RU")} ₽`;
  const priceChanged = cartPrice.textContent.trim() !== formattedTotalPrice;

  cartPrice.textContent = formattedTotalPrice;

  if (priceChanged) {
    cartPrice.classList.remove("price-pop");

    void cartPrice.offsetWidth;

    cartPrice.classList.add("price-pop");
  }

  document.getElementById("cartFooterCount").textContent = `${totalItems} шт.`;

  document.getElementById("cartFooterPrice").textContent =
    `${totalPrice.toLocaleString("ru-RU")} ₽`;

  const checkoutBtn = document.getElementById("checkoutBtn");

  const isCartEmpty = cart.length === 0 && !(ONLINE_ORDERS && readPendingOrderRequest());
  checkoutBtn.disabled = isCartEmpty;
  checkoutBtn.classList.toggle("disabled-btn", isCartEmpty);
  checkoutBtn.setAttribute("aria-disabled", isCartEmpty ? "true" : "false");

  renderCart();
  syncProductCardsFromCart();

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/* RENDER CART */

function getItemsInCatalogOrder(items) {
  return [...(items || [])].sort((a, b) =>
    String(a.id).localeCompare(String(b.id), "ru", { numeric: true }),
  );
}

function renderCart() {
  cartItems.innerHTML = "";

  getItemsInCatalogOrder(cart).forEach((item) => {
    const div = document.createElement("div");

    div.className = "cart-item";

    div.innerHTML = `

      <div class="cart-item-main">
        <div class="cart-item-thumb">
          <img class="cart-item-image" src="${escapeHtml(flowerPhotoUrl(item.image, '400x0'))}" alt="" width="44" height="44" loading="lazy" decoding="async">
        </div>
        <div class="cart-item-copy">
          <div class="cart-item-title">${escapeHtml(item.title)}</div>
          <div class="cart-item-cost">${Number(item.qty) || 0} × ${(Number(item.price) || 0).toLocaleString("ru-RU")} ₽ = <strong>${((Number(item.price) || 0) * (Number(item.qty) || 0)).toLocaleString("ru-RU")} ₽</strong></div>
        </div>
      </div>

      <div class="cart-controls">

        <button class="minus" aria-label="Уменьшить количество">
          −
        </button>

        <span class="cart-qty">
        ${Number(item.qty) || 0}
        </span>

        <button class="plus" aria-label="Увеличить количество">
          +
        </button>

      </div>

    `;

    const image = div.querySelector(".cart-item-image");
    const placeholder = window.FlowerPrototype?.photoPlaceholder;
    if (image && placeholder) {
      const usePlaceholder = () => {
        flowerPhotoFallback(image, item.image, placeholder);
      };
      image.addEventListener("error", usePlaceholder);
      if (image.complete && !image.naturalWidth) usePlaceholder();
    }

    /* PLUS */

    div.querySelector(".plus").addEventListener("click", () => {
      changeCartQuantity(item.id, 1);
    });

    /* MINUS */

    div.querySelector(".minus").addEventListener("click", () => {
      changeCartQuantity(item.id, -1);
    });

    cartItems.appendChild(div);
  });
}

/* OPEN CART */

let cartOpening = false;
let cartOpeningTouch = null;

function isCartTouchClick(event) {
  return event?.isTrusted && event.detail > 0 &&
    (event.pointerType === "touch" ||
      (!event.pointerType && event.sourceCapabilities?.firesTouchEvents === true));
}

function openCartFrom(control, event) {
  if (cartOpening || isDialogVisible(cartModal)) return;
  window.FlowerUI.afterPanelPress(control, () => {
    if (cartOpening || isDialogVisible(cartModal)) return;
    cartOpening = true;
    vibrate(15);
    void refreshCatalogAvailabilityInBackground();

    catalogScrollPosition = window.scrollY;
    sessionStorage.setItem("flowerCatalogScroll", String(catalogScrollPosition));

    lockBody();

    cartBox.classList.add("modal-open-heavy");
    // Повторный тап по месту открытия может попасть на фон уже открытой корзины.
    cartOpeningTouch = isCartTouchClick(event)
      ? { x: event.clientX, y: event.clientY, until: performance.now() + 450 }
      : null;
    cartModal.style.display = "flex";
    cartOpening = false;

    setTimeout(() => {
      cartBox.classList.remove("modal-open-heavy");
    }, 700);
  });
}
document.getElementById("openCartBtn").onclick = (event) => openCartFrom(event.currentTarget, event);

/* CHECKOUT */

let checkoutOpening = false;
document.getElementById("checkoutBtn").onclick = () => {
  if (!ONLINE_ORDERS) {
    showToast("Это макет. Оформление ещё не подключено.");
    return;
  }
  if (checkoutOpening || orderSending || !isDialogVisible(cartModal) ||
      cartModal.classList.contains("flower-overlay-closing") ||
      (!cart.length && !readPendingOrderRequest())) return;
  window.FlowerUI.afterPanelPress(document.getElementById("checkoutBtn"), () => {
    if (checkoutOpening || orderSending || !isDialogVisible(cartModal) ||
        cartModal.classList.contains("flower-overlay-closing") ||
        (!cart.length && !readPendingOrderRequest())) return;
    checkoutOpening = true;
    vibrate(20);
    void refreshCatalogAvailabilityInBackground();
    prepareCheckoutForOpen();
    // Only the first new-device bootstrap; same single-flight config as lookup.
    if(ONLINE_ORDERS&&!window.FlowerOrders.checkoutGeneration())void window.FlowerOrders.getConfig({lookupDeadline:Date.now()+32000}).catch(()=>{});
    // Replace both panels in one frame. Do not leave an empty blurred backdrop
    // or briefly unlock scrolling between two full-screen windows.
    checkoutBox.classList.remove("modal-open-medium");
    cartOpeningTouch = null;
    cartModal.style.display = "none";
    checkoutModal.style.display = "flex";
    lockBody();
    checkoutOpening = false;
    resumePendingFlowerOrder();
  });
};

async function checkFreshOrderAvailability(phone,knownChoice=null) {
  if(knownChoice?window.FlowerOrders.knownNormalConfigHint(phone,knownChoice.generation,knownChoice.proof):
     window.FlowerOrders.checkoutHint(phone))return; // existing actual open hints only; F1 remains server-side
  let config;
  try {
    config = await window.FlowerOrders.checkoutConfig();
  } catch (cause) {
    if(["SEASON_UPDATED","CLIENT_CACHE_RETIRED"].includes(cause?.code))throw cause;
    const error = new Error("Не удалось проверить доступность оформления. Заказ не отправлен. Попробуйте ещё раз.");
    error.code = "ORDER_AVAILABILITY_UNAVAILABLE";
    throw error;
  }
  if (!config.prepared || !config.ordersEnabled) {
    const error = new Error((config.prepared ? "Каталог закрыт." : "Заказы ещё подготавливаются.") +
      " Заказ не отправлен.");
    error.code = "ORDER_AVAILABILITY_PAUSED";
    throw error;
  }
}

async function submitOrder(options = {}) {

  if (!ONLINE_ORDERS) return;
  if (orderSending) return;

  orderSending = true;

  const btn = document.getElementById("createOrderBtn");
  const orderSubmitError = document.getElementById("orderSubmitError");

  if (orderSubmitError) orderSubmitError.hidden = true;

  const nameInput = document.getElementById("clientName");

  const phoneInput = document.getElementById("clientPhone");

  if (foundClient) {
    setCheckoutIdentityFieldsVisible(false);
  }

  btn.classList.add("loading-btn");
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");

  btn.innerHTML = '<div class="loading-spinner"></div>';

  const blocker = document.createElement("div");

blocker.id = "loadingBlocker";

blocker.style.cssText = `
position:fixed;
inset:0;
z-index:999999;
background:transparent;
background: rgba(0,0,0,0.02);
touch-action:none;
`;

document.body.appendChild(blocker);

  const pendingRequest = options.pendingRequest || readPendingOrderRequest();
  const pendingPayload = getPendingOrderPayload(pendingRequest);
  const knownChoice=!pendingRequest&&orderMode==="normal"?options.knownChoice:null;

  let name = pendingPayload
    ? String(pendingPayload.name || "").trim()
    : nameInput.value.trim();

  let phone = pendingPayload
    ? String(pendingPayload.phone || "").trim()
    : phoneInput.value.trim();

  let pickupText = pendingPayload
    ? String(pendingPayload.pickup || "").trim()
    : getReceivingText();

  const selected = clientOrders.find(order => order.orderId === selectedOrderId);
  const selectedProof = window.FlowerOrders.proof(savedOrders.find(order=>order.orderId===selectedOrderId));
  let customerOrderProof;
  const phoneAddon = pendingPayload ? pendingPayload.phoneAddon === true : orderMode === "addon" && selected?.phoneAddon === true;
  if (orderMode === "addon" && selected && !phoneAddon && !pendingPayload) {
    name = selected.order.name;
    phone = formatPhone(foundClient?.phone || phone);
    pickupText = selected.order.pickup;
  } else if (orderMode === "normal" && !pendingPayload) {
    const samePhone = value => normalizeComparablePhone(value) === normalizeComparablePhone(phone);
    const customer = foundClient && samePhone(foundClient.phone) ? foundClient : null;
    const savedOrder = savedOrders.find(order => customer?.orders?.some(entry => entry.orderId === order.orderId) &&
      window.FlowerOrders.proof(order)) || savedOrders.find(order => order.syncState !== "unavailable" &&
        samePhone(order.phone) && window.FlowerOrders.proof(order));
    customerOrderProof = knownChoice?.proof || window.FlowerOrders.proof(savedOrder);
    // Подтверждённое имя нельзя заменить новым вводом. Без подтверждения
    // сервер примет только совпадающее с первым заказом имя.
    if (customer?.name) name = customer.name;
  }

  const payloadItems = pendingPayload ? pendingPayload.items || [] : cart;
  const pendingDisplayItems = Array.isArray(pendingRequest?.displayItems)
    ? pendingRequest.displayItems
    : [];
  const submittedItems = payloadItems.map((payloadItem) => {
    const cartItem = pendingPayload && payloadItem.title ? payloadItem : pendingDisplayItems.find(
      (item) => String(item.id) === String(payloadItem.id),
    ) || cart.find(
      (item) => String(item.id) === String(payloadItem.id),
    );

    return {
      id: payloadItem.id,
      title: cartItem ? cartItem.title : String(payloadItem.title || ""),
      price: cartItem
        ? Number(cartItem.price) || 0
        : Number(payloadItem.price) || 0,
      qty: Number(payloadItem.qty) || 0,
    };
  });

  const totalItems = submittedItems.reduce((sum, item) => {
    return sum + item.qty;
  }, 0);

  let submittedOrderLabel = pendingPayload
    ? String(pendingPayload.orderLabel || "")
    : orderLabel;

  let orderPayload, clientRequestId;
  try {
    if (pendingRequest && !pendingPayload) throw new Error("Не удалось прочитать прежнюю отправку.");
    if (!pendingRequest) await checkFreshOrderAvailability(phone,knownChoice);
    if(knownChoice&&(!knownCheckoutChoiceCurrent_(knownChoice)||readPendingOrderRequest()))
      throw new Error("Проверьте данные заказа и продолжите оформление.");
    orderPayload = pendingPayload ? {...pendingPayload} : window.FlowerOrders.orderPayload({
      name,phone,pickup:pickupText,mode:orderMode,selectedOrderId,
      chatToken:phoneAddon?undefined:selectedProof?.chatToken,phoneAddon,customerOrderProof,orderLabel,items:submittedItems,
      checkoutGeneration:window.FlowerOrders.checkoutGeneration(),
    });
    // Для новой отправки проверяем приём до сохранения идентификатора.
    // Уже сохранённую отправку проверяем с прежним ID даже при закрытом приёме.
    clientRequestId = pendingRequest ? String(pendingRequest.id) : getOrCreateClientRequestId(orderPayload,submittedItems);
    orderPayload.clientRequestId = clientRequestId;
  } catch (error) {
    blocker.remove();
    orderSending = false;
    resetCheckoutSubmitButton();
    foundClient = null;
    setCheckoutIdentityFieldsVisible(true);
    if (orderSubmitError) {
      orderSubmitError.textContent = error.message || "Не удалось подготовить отправку.";
      orderSubmitError.hidden = false;
    }
    return;
  }

  return sendOrJoinPendingFlowerOrder_(orderPayload, () => {
    if (!orderSubmitError) return;
    orderSubmitError.textContent = orderPayload.mode === "addon"
      ? "Проверяем подтверждение дозаказа…"
      : "Проверяем подтверждение заказа…";
    orderSubmitError.hidden = false;
  }, Boolean(pendingRequest),Boolean(knownChoice))
    .then((result) => {
      const resultError = getOrderResultError(result);
      if (resultError) throw resultError;

      const publicAddon = orderPayload.phoneAddon === true;
      if (publicAddon) {
        if (result.mode !== 'addon' || result.phoneAddon !== true || result.orderId !== orderPayload.selectedOrderId ||
            result.seasonId !== window.FlowerOrders.seasonId || result.chatToken || result.order ||
            !Number.isFinite(result.addedTotal) || Math.abs(result.addedTotal - submittedItems.reduce((sum,item)=>sum+Math.round(item.price*100)*item.qty,0)/100)>0.011)
          throw new Error('Сервер не подтвердил дозаказ.');
      } else if (result.mode !== orderPayload.mode || result.order?.orderId !== result.orderId ||
          !window.FlowerOrders.isToken(result.chatToken) ||
          (orderPayload.mode === "addon" && (result.orderId !== orderPayload.selectedOrderId || result.chatToken !== orderPayload.chatToken))) {
        throw new Error("Сервер не подтвердил выбранный заказ.");
      }
      if (result.mode === "addon" || result.mode === "normal") {
        orderMode = result.mode;
      }

      const orderId = result.orderId;
      // Полная карточка из Sheets, не сложение локального старого состава.
      const serverOrder = result.order;
      // Phone-only receipts cannot disclose or infer the original pickup.
      if (publicAddon) pickupText = "";
      if (!publicAddon) {
        name = serverOrder.name;
        pickupText = window.FlowerOrders.receivingCity(serverOrder.pickup);
        submittedOrderLabel = serverOrder.orderLabel || "";
      } else submittedOrderLabel = "";
      const displayItems = orderMode === "addon" ? submittedItems : serverOrder.items;
      const displayCount = orderMode === "addon" ? totalItems : serverOrder.itemCount;
      const serverAddedTotal = Number(result.addedTotal ?? result.total);
      if (!Number.isFinite(serverAddedTotal)) throw new Error("Не получена сумма отправки.");
      const confirmedTotalPrice = orderMode === "addon" ? serverAddedTotal : serverOrder.total;
      const confirmedOrderTotal = publicAddon ? null : serverOrder.total;
      if (!publicAddon) saveOrderSnapshot({
        orderId, phone, clientRequestId, seasonId:result.seasonId,
        chatToken:result.chatToken, serverOrder,
      });

      lastOrderId = orderId;
      phoneAddonReceipt = publicAddon ? {
        orderId, mode:'addon', phoneAddon:true, requestId:clientRequestId,
        clientFields:{name,phone,pickup:''}, items:submittedItems, addedTotal:serverAddedTotal,
      } : null;
      lastAddonReceiptForChat = orderMode === "addon" && !publicAddon
        ? {orderId, requestId:clientRequestId, items:orderPayload.items.map(item=>({...item})),
          addedTotal:serverAddedTotal, fresh:result.duplicate===false}
        : null;
      if(lastAddonReceiptForChat?.fresh)prepareAddonPreviewKey_(lastAddonReceiptForChat);
      const today = orderMode === "addon" ? new Date() : new Date(serverOrder.createdAt);

      document.getElementById("clientModal").style.display = "none";
      unlockBody();

      document.getElementById("orderSelectModal").style.display = "none";
      unlockBody();

      document.getElementById("sheetTitle").textContent =
        orderMode === "addon"
          ? "ДОЗАКАЗ " + orderId
          : "ЗАКАЗ " + orderId;

      document.getElementById("sheetDate").innerHTML =
        today.toLocaleDateString("ru-RU");

      document.getElementById("sheetOrderLabel").textContent = submittedOrderLabel;


      document.getElementById("sheetClient").innerHTML = sheetClientMarkup(name, phone, pickupText);

      setSheetAddonSummary({
        isAddon: orderMode === "addon",
        addedTotal: confirmedTotalPrice,
        orderTotal: confirmedOrderTotal,
      });

      document.getElementById("sheetTotalItems").textContent = `${displayCount} шт.`;
      document.getElementById("sheetSyncState").hidden = true;

      // Эта временная копия для окна отправки не является подтверждением:
      // основной заказ с ключом уже сохранён выше.
      try {
      localStorage.removeItem(ORDER_DRAFT_KEY);
      localStorage.setItem(
        PENDING_SHEET_KEY,
        JSON.stringify({
          title: document.getElementById("sheetTitle").textContent,
          date: today.toLocaleDateString("ru-RU"),
          client: sheetClientMarkup(name, phone, pickupText),
          total: `${confirmedTotalPrice.toLocaleString("ru-RU")} ₽`,
          totalItems: `${displayCount} шт.`,
          orderId: orderId,
          mode: orderMode,
          addedTotal: confirmedTotalPrice,
          orderTotal: confirmedOrderTotal,
          items: displayItems,
          ...(lastAddonReceiptForChat ? {addonItems:lastAddonReceiptForChat.items} : {}),
          requestId:clientRequestId,
          ...(publicAddon ? {phoneAddon:true,clientFields:{name,phone,pickup:pickupText}} : {}),
          orderLabel:submittedOrderLabel,
        }),
      );
      } catch { /* Заказ и ключ уже сохранены; продолжаем оформление. */ }

      fillSheetItems(displayItems);

      btn.innerHTML = `
  <div class="success-check">
    ✓
  </div>
`;
      navigator.vibrate?.([80, 50, 80]);
      cart = commitConfirmedOrderCart(cart, submittedItems, clientRequestId);
      // Fence older reads at commit, but orderSending holds the one new GET
      // until the ordinary confirmation transition has reset checkout.
      queueCatalogRefreshAfterConfirmedOrder_(orderId,clientRequestId,orderPayload.checkoutGeneration||'');
      setTimeout(() => {
        document.getElementById("loadingBlocker")?.remove();

        checkoutModal.style.display = "none";

        resetCheckoutAfterSuccessfulOrder();

        unlockBody();

        sheetModal.style.display = "flex";
        generatedFile = null;
        document.getElementById("saveBtn").style.display = "flex";

        lockBody();

        updateCart();

        savedSheetMode = false;
        document.getElementById("savedSheetActions").hidden = true;
        document.querySelector(".sheet-message").style.display = "block";
        document.querySelector(".sheet-buttons").style.display = "flex";
        setPhoneAddonReceiptUI_(publicAddon);

        queueCatalogRefreshAfterConfirmedOrder_(orderId,clientRequestId,orderPayload.checkoutGeneration||'');
        document.body.style.overflow = "hidden";

         try {
          window.FlowerCelebration?.play();
        } catch (error) {
          console.warn("Не удалось показать цветочный салют", error);
        }
        
        // The public receipt contains only the newly submitted items, not the
        // original order. Use the existing PNG renderer on those visible facts.
        const pngToken = ++sheetGenerationToken;
        const savedOrderForPng = savedOrders.find(
          (order) => String(order.orderId) === String(orderId),
        );
        createSheetPngFile({
          orderId,
          cacheKey: publicAddon ? "phone-addon:" + clientRequestId : getSavedOrderPngCacheKey(savedOrderForPng) + "|receipt:" + clientRequestId,
          token: pngToken,
        })
          .then((file) => {
            if (!file || pngToken !== sheetGenerationToken) return;
            generatedFile = file;
            window.onFlowerOrderPngReady_?.();
          })
          .catch((error) => {
            console.error("Не удалось подготовить карточку заказа", error);
            if (pngToken === sheetGenerationToken) {
              showToast("Заказ создан, но карточку не удалось подготовить");
            }
          });
      }, 900);
    })

    .catch((err) => {

      console.error("Не удалось создать заказ", err);
      document.getElementById("loadingBlocker")?.remove();

      if (err && err.code === "SEASON_CLOSED") {
        showCatalogSeasonClosed(true);
        return;
      }

      orderSending = false;

      btn.classList.remove("loading-btn");
      btn.disabled = false;
      btn.removeAttribute("aria-busy");

      if(err?.code==='SEASON_UPDATED'||err?.code==='CLIENT_CACHE_RETIRED'){
        // Do not delete the old ambiguous receipt, change its ID, or create a new order automatically.
        foundClient=null;clientOrders=[];setCheckoutIdentityFieldsVisible(true);
        btn.textContent='Создать заказ';
        if(orderSubmitError){orderSubmitError.textContent='Прежняя отправка не повторяется. Корзина сохранена. Откройте каталог заново.';orderSubmitError.hidden=false;}
        showToast('Откройте каталог заново.');return;
      }
      if (err?.code === "ORDER_NOT_WRITTEN") {
        if(knownChoice&&err.serverCode==="CUSTOMER_ACCESS_REQUIRED")knownChoiceDeniedPhones.add(knownChoice.phone);
        clearClientRequestId(clientRequestId);
        foundClient = null;
        setCheckoutIdentityFieldsVisible(true);
        nameInput.value = name;
        phoneInput.value = phone;
        btn.textContent = "Создать заказ";
        if (orderSubmitError) {
          orderSubmitError.textContent = err.serverCode === "CUSTOMER_ACCESS_REQUIRED"
            ? err.message + ". Корзина сохранена."
            : "Заказ не записан. " + err.message + ". Исправьте состав или данные и отправьте снова.";
          orderSubmitError.hidden = false;
        }
        rejectedOrderItems = err.unavailableItems || [];
        const removeButton = document.getElementById("removeUnavailableOrderItems");
        if (removeButton) removeButton.hidden = !rejectedOrderItems.length;
        if (err.serverCode === "SEASON_CLOSED") showCatalogSeasonClosed(true);
        showToast("Заказ не записан. Проверьте сообщение в форме оформления.");
        return;
      }

      btn.textContent = "Повторить сейчас";
      if(err?.code==='ORDER_STORAGE_UNAVAILABLE'){
        if(orderSubmitError){
          orderSubmitError.textContent='Заказ принят, но браузер не сохранил карточку. Не создавайте заказ заново. Освободите место и нажмите «Повторить сейчас».';
          orderSubmitError.hidden=false;
        }
        showToast('Заказ принят. Карточка не сохранилась на устройстве.');
        return;
      }

      if (orderSubmitError) {
        orderSubmitError.textContent = orderRecoveryHint_(readPendingOrderRequest());
        orderSubmitError.hidden = false;
      }

      showToast("Ожидаем подтверждения заказа. Отправка сохранена.");
    });
}

/* CREATE ORDER */
let activePhoneLookup=null;
let knownCheckoutChoice=null;
const knownChoiceDeniedPhones=new Set();
function knownCheckoutProof_(phone,expected=null){
  const api=window.FlowerOrders;
  if(!api.checkoutGeneration()||!api.checkoutScopeCurrent()||knownChoiceDeniedPhones.has(phone))return null;
  // Uncertain siblings are not evidence of identity. A current own confirmed
  // card is enough for the neutral choice; the server decides canonical identity.
  const matching=savedOrders.filter(order=>
    normalizeComparablePhone(order.phone)===normalizeComparablePhone(phone)&&
    order.syncState==='confirmed'&&!order.cachedStatusUnverified&&api.proof(order));
  if(!matching.length||matching.some(order=>typeof order.name!=='string'||!order.name||
     order.name!==matching[0].name||!Number.isFinite(Date.parse(order.createdAt))))return null;
  // Recheck the exact selected proof, not another sibling which just synced.
  const card=expected?matching.find(order=>order.orderId===expected.orderId&&order.chatToken===expected.chatToken):
    matching.slice().sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt))[0];
  return api.proof(card);
}
function knownCheckoutChoiceCurrent_(choice){
  if(!choice||choice.phone!==phoneInput.value.trim().replace(/\D/g,'')||
     choice.name!==nameInput.value.trim()||choice.pickup!==getReceivingText()||
     choice.generation!==window.FlowerOrders.checkoutGeneration())return false;
  return Boolean(knownCheckoutProof_(choice.phone,choice.proof));
}
function showKnownCheckoutChoice_(phone){
  const api=window.FlowerOrders,proof=knownCheckoutProof_(phone),generation=api.checkoutGeneration();
  if(!proof)return false; // Choice is not authorization; submit still checks current availability.
  knownCheckoutChoice={phone,generation,proof,name:nameInput.value.trim(),pickup:getReceivingText()};
  foundClient=null;clientOrders=[];
  // No cached order details are presented as fresh server facts.
  document.getElementById("clientFoundTitle").textContent="Как оформить корзину?";
  document.getElementById("clientFoundInfo").innerHTML=
    '<div class="client-info-card"><div class="client-row"><span class="client-icon phone-icon"></span>'+
    '<span>'+escapeHtml(formatPhone(phone))+'</span></div></div>';
  const addon=document.getElementById("addonOrderBtn");
  addon.hidden=false;addon.style.display="";
  document.getElementById("clientModal").style.display="flex";
  lockBody();
  return true;
}
function leaveReadOnlyCheckout(){
  if(!activePhoneLookup)return false; // Preserve the existing lock on a submitted order.
  activePhoneLookup=null;orderSending=false;resetCheckoutSubmitButton();return true;
}


document.getElementById("createOrderBtn").onclick = () => runCheckoutChoice_();
async function runCheckoutChoice_({forAddon=false}={}) {
  if (!ONLINE_ORDERS || orderSending) return;
  const pendingRequest = readPendingOrderRequest();
  if (pendingRequest && getPendingOrderPayload(pendingRequest)) {
    await submitOrder({ pendingRequest });
    return;
  }
  if (pendingRequest) {
    showToast("Сохранённую отправку не удалось прочитать. Не создавайте заказ заново — проверьте его у продавца.");
    return;
  }
  if (!validateCheckoutForm()) return;
  if (!cart.length) { showToast("Добавьте цветы в корзину."); return; }
  knownCheckoutChoice=null;
  foundClient = null;
  clientOrders=[];
  orderMode = "normal";
  selectedOrderId = null;
  selectedOrderColumn = null;
  orderLabel = "";

  const phone = document.getElementById("clientPhone").value.trim().replace(/\D/g, "");
  document.getElementById("clientFoundTitle").textContent="Найден предыдущий заказ";
  if(!forAddon&&showKnownCheckoutChoice_(phone))return;

  orderSending = true;

  const btn = document.getElementById("createOrderBtn");
  const orderSubmitError = document.getElementById("orderSubmitError");

  if (orderSubmitError) orderSubmitError.hidden = true;

  btn.classList.add("loading-btn");
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");

  btn.innerHTML = '<div class="loading-spinner"></div>';

  const nameInput = document.getElementById("clientName");

  const phoneInput = document.getElementById("clientPhone");
  const ticket={};activePhoneLookup=ticket;

  try {
    const normalizedPhone=normalizeComparablePhone(phone);
    const matching=savedOrders.filter(order=>order.syncState!=='unavailable'&&normalizeComparablePhone(order.phone)===normalizedPhone);
    const proofs = window.FlowerOrders.proofs(matching);
    // Поиск по телефону всегда доступен, полные карточки только по ключу.
    const data = await window.FlowerOrders.lookup({phone,orders:proofs,phoneAddonLookup:true}, {
      stillCurrent:()=>activePhoneLookup===ticket&&phoneInput.value.trim().replace(/\D/g,"")===phone,
    });

    if(activePhoneLookup!==ticket)return;
    if (isSeasonClosedResponse(data)) {
      showCatalogSeasonClosed(true);
      return;
    }

    // A longer lookup must never be applied to a different phone entered meanwhile.
    if (phoneInput.value.trim().replace(/\D/g, "") !== phone) {
      throw Object.assign(new Error("Номер изменён. Проверьте его и повторите."), {code:"LOOKUP_PHONE_CHANGED"});
    }
    if (!data || Array.isArray(data) || data.success !== true) {
      throw Object.assign(new Error("Не получен результат поиска."), {code:"LOOKUP_RESPONSE"});
    }
    if (data.lookupVersion !== CATALOG_CLIENT_LOOKUP_VERSION) {
      const versionError = new Error(
        "Сервер поиска клиентов не обновлён"
      );
      versionError.code = "CLIENT_LOOKUP_VERSION_MISMATCH";
      throw versionError;
    }

    if (data.phoneAddonEnabled !== true || !Array.isArray(data.addonCandidates)) {
      const error = new Error('Сначала обновите сервер заказов.');
      error.code = 'CLIENT_LOOKUP_VERSION_MISMATCH'; throw error;
    }
    if (data.found === true || data.addonCandidates.length) {
      if (!Array.isArray(data.orders) || (data.found === true && (!data.orders.length ||
          !Number.isSafeInteger(data.orderCount) || normalizeComparablePhone(data.phone)!==normalizeComparablePhone(phone))))
        throw new Error("Не получены сохранённые заказы.");
      let confirmed = savedOrders;
      for (const entry of data.orders) {
        const access = proofs.find(proof => proof.orderId === entry.orderId);
        if (!access || entry.order?.orderId !== entry.orderId) throw new Error("Не подтверждён доступ к заказу.");
        confirmed=window.FlowerOrders.mergeOrder(confirmed,entry.order,{chatToken:access.chatToken,phone:formatPhone(data.phone)});
      }
      replaceOnlineSavedOrders(confirmed);
      orderSending = false;

      // Имя профиля подтверждает сервер, а не текущий текст поля.
      // При поиске только по телефону чужое имя не раскрывается.
      const verifiedCustomerName = data.customerNameVerified === true &&
        typeof data.name === "string" ? data.name.trim() : "";
      foundClient = {...data,name:verifiedCustomerName,phone,pickup:data.pickup ?? ""};
      if (verifiedCustomerName) nameInput.value = verifiedCustomerName;
      clientOrders = data.orders.map(entry => ({
        ...entry, totalQty:entry.order.itemCount, issued:entry.order.issued,
      }));
      for (const candidate of data.addonCandidates) {
        if (!window.FlowerOrders.isOrderId(candidate?.orderId) || candidate.issued !== false ||
            clientOrders.some(entry=>entry.orderId===candidate.orderId)) continue;
        const old=matching.find(order=>order.orderId===candidate.orderId&&window.FlowerOrders.proof(order));
        // A saved older order need not be in the first ten lookup proofs. Its
        // existing key still follows the normal authorization on add-on submit.
        clientOrders.push({orderId:candidate.orderId,title:String(candidate.title||'Заказ'),issued:false,
          ...(old?{order:old,label:old.orderLabel,totalQty:old.totalItems}:{phoneAddon:true})});
      }
      updateAddonOrderAvailability_();
      const city = window.FlowerOrders.receivingCity(foundClient.pickup);

      document.getElementById("clientFoundInfo").innerHTML = `

  <div class="client-info-card">

  ${foundClient.name ? `<div class="client-row">
  <span class="client-icon person-icon"></span>
  <span>${escapeHtml(foundClient.name)}</span>
</div>` : ""}

<div class="client-row">
  <span class="client-icon phone-icon"></span>
  <span>${escapeHtml(formatPhone(foundClient.phone))}</span>
</div>

${city ? `<div class="client-row">
  <span class="client-icon map-icon"></span>
  <span>${escapeHtml(city)}</span>
</div>` : ""}

  <div class="client-orders">

  <span
    class="client-icon order-icon"
  ></span>

   Найдено заказов:
  ${clientOrders.length}

</div>

</div>

  <div class="client-next-order">
    ${!foundClient.name ? `<div class="client-next-order-title">Для нового заказа укажите имя из первого заказа или восстановите доступ.</div>` : ""}
    <div class="client-next-order-title">
      ${getAddonEligibleOrders_().length ? "Как оформить корзину?" : "Оформить отдельный заказ"}
    </div>
  </div>

`;
      document.getElementById("clientModal").style.display = "flex";
      lockBody();
      btn.classList.remove("loading-btn");

      btn.disabled = false;
  btn.removeAttribute("aria-busy");

      btn.innerHTML = "Создать заказ";
      if(forAddon){
        if(getAddonEligibleOrders_().length)startSelectedAddon_();
        else showToast("Нет заказов для дозаказа. Можно оформить отдельный заказ.");
      }
      return;
    }
  } catch (err) {
    if(activePhoneLookup!==ticket)return;
    const availabilityError = err?.code === "ORDER_AVAILABILITY_UNAVAILABLE" ||
      err?.code === "ORDER_AVAILABILITY_PAUSED";
    const safeCode = typeof err?.code === "string" && /^[A-Z][A-Z0-9_]{0,59}$/.test(err.code)
      ? err.code : "LOOKUP_RESULT_INVALID";
    const stage = err?.lookupStage === "CONFIG" ? "CONFIG" : "LOOKUP";
    if (!availabilityError) console.warn("FLOWER_CHECKOUT_LOOKUP_FAILED", JSON.stringify({stage, code:safeCode,
      httpStatus:err?.httpStatus, attempt:err?.lookupAttempt || 1}));

    orderSending = false;
    btn.classList.remove("loading-btn");
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
    btn.innerHTML = "Создать заказ";

    if (availabilityError) {
      if (orderSubmitError) {
        orderSubmitError.textContent = err.message;
        orderSubmitError.hidden = false;
      } else showToast(err.message);
      return;
    }
    const message = safeCode === "SEASON_UPDATED" ? "Корзина сохранена. Откройте каталог заново."
      : safeCode === "CLIENT_LOOKUP_VERSION_MISMATCH"
      ? "Сервер каталога не обновлён. Заказ не отправлен."
      : safeCode === "LOOKUP_PHONE_CHANGED"
        ? "Номер изменён. Проверьте его и повторите."
        : "Сейчас не удалось подтвердить номер. Заказ не отправлен, корзина сохранена. Попробуйте позже.";
    if (orderSubmitError) {
      orderSubmitError.textContent = message;
      orderSubmitError.hidden = false;
    }
    showToast("⚠️ " + message);
    return;
  } finally {
    if(activePhoneLookup===ticket)activePhoneLookup=null;
  }

  orderMode = "normal";

  orderSending = false;
  if(forAddon){
    resetCheckoutSubmitButton();
    showToast("Нет заказов для дозаказа. Можно оформить отдельный заказ.");
    return;
  }
  await submitOrder();
}

/* SAVE */

function downloadOrderPng(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

let orderShareInProgress = false;

function setOrderShareInProgress_(value) {
  orderShareInProgress = Boolean(value);
  const button = document.getElementById("saveBtn");
  if (!button) return;

  button.setAttribute("aria-disabled", String(orderShareInProgress));
  if (orderShareInProgress) {
    button.setAttribute("aria-busy", "true");
    button.style.pointerEvents = "none";
  } else {
    button.removeAttribute("aria-busy");
    button.style.pointerEvents = "";
  }
}

function restorePendingSheetAfterCancelledShare_(pendingSheetBackup) {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  if (!pendingSheetBackup || localStorage.getItem(PENDING_SHEET_KEY)) return;
  localStorage.setItem(PENDING_SHEET_KEY, pendingSheetBackup);
}

// Botanical Smart Greeting 1.0 — local device time, same as Tomatoes.
function flowerOrderGreeting_(hour = new Date().getHours()) {
  if (hour >= 5 && hour <= 10) return "Доброе утро";
  if (hour >= 11 && hour <= 17) return "Добрый день";
  if (hour >= 18 && hour <= 22) return "Добрый вечер";
  return "Доброй ночи";
}
function flowerOrderGreetingText_(hour, isAddon = false) {
  return `${flowerOrderGreeting_(hour)}! Направляю ${isAddon ? "дозаказ" : "заказ"} черенков цветов для подтверждения и оплаты. 🌷`;
}
function prepareAddonPreviewKey_(receipt) {
  // The key lets a fresh click recognize its own group already visible in another tab's cache.
  // Never send this guess or trust it for anything other than suppressing a local replay.
  if(!globalThis.crypto?.subtle||typeof TextEncoder!=='function')return;
  void crypto.subtle.digest('SHA-256',new TextEncoder().encode(window.FlowerOrders.ordersSource+'|'+receipt.requestId))
    .then(bytes=>{receipt.previewEventId='addon_'+btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replace(/\+/g,'-').replace(/\//g,'_').slice(0,32);}).catch(()=>{});
}
async function shareOrderCardToMax_() {
  // Защита от двойного тапа, пока системное окно MAX открывается или закрывается.
  if (orderShareInProgress) return;

  if (!generatedFile) {
    showToast("⏳ Карточка ещё создаётся");
    return;
  }

  setOrderShareInProgress_(true);

  // Сначала помечаем карточку завершённой, затем передаём управление MAX.
  // Мобильный браузер может быть приостановлен сразу после navigator.share(),
  // поэтому очистка только после await оставляла окно для повторной отправки.
  const sharedFile=generatedFile;
  const pendingSheetBackup = localStorage.getItem(PENDING_SHEET_KEY);
  const publicReceipt=currentPhoneAddonReceipt_(lastOrderId);
  if(!publicReceipt)localStorage.removeItem(PENDING_SHEET_KEY);
  const finishSharedReceipt=()=>{
    if(generatedFile!==sharedFile)return;
    if(publicReceipt)try{
      if(localStorage.getItem(PENDING_SHEET_KEY)===pendingSheetBackup)localStorage.removeItem(PENDING_SHEET_KEY);
    }catch{ /* The share already completed; never re-send it as a side effect of a local storage error. */ }
    window.finishFlowerSharedReceipt_?.();
  };

  const hour = new Date().getHours();
  let isAddon = Boolean(publicReceipt)||(lastAddonReceiptForChat?.orderId === lastOrderId && Boolean(lastAddonReceiptForChat));
  // The restored receipt can outlive the in-memory add-on marker.
  if (!isAddon && pendingSheetBackup) {
    try {
      const receipt = JSON.parse(pendingSheetBackup);
      isAddon = receipt?.orderId === lastOrderId && receipt.mode === "addon";
    } catch { /* Invalid receipt: keep the normal greeting. */ }
  }
  const shareData = {
    files: [generatedFile],
    title: isAddon ? "Дозаказ черенков цветов" : "Заказ черенков цветов",
    text: flowerOrderGreetingText_(hour, isAddon),
  };

  try {
    if (
      navigator.share &&
      (!navigator.canShare || navigator.canShare({ files: [generatedFile] }))
    ) {
      await navigator.share(shareData);
    } else {
      downloadOrderPng(generatedFile);
    }

    finishSharedReceipt();
  } catch (error) {
    if (error && error.name === "AbortError") {
      restorePendingSheetAfterCancelledShare_(pendingSheetBackup);
      return;
    }

    console.warn("Системная отправка недоступна, сохраняем PNG", error);
    try {
      downloadOrderPng(generatedFile);
      finishSharedReceipt();
    } catch (downloadError) {
      restorePendingSheetAfterCancelledShare_(pendingSheetBackup);
      console.error("Не удалось отправить карточку", downloadError);
      showToast("Не удалось открыть карточку для отправки");
    }
  } finally {
    // The completed receipt is closed in-place; future receipts remain usable.
    setOrderShareInProgress_(false);
  }
}

function validPhoneAddonReceipt_(receipt, orderId=receipt?.orderId) {
  if (!ONLINE_ORDERS || window.FlowerOrders.clientCacheRetired() || receipt?.phoneAddon!==true ||
      receipt.mode!=='addon' || receipt.orderId!==orderId || !window.FlowerOrders.isOrderId(orderId) ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(receipt.requestId||'') ||
      typeof receipt.clientFields?.name!=='string' || typeof receipt.clientFields?.phone!=='string' ||
      !/^7\d{10}$/.test(receipt.clientFields.phone.replace(/\D/g,'')) || receipt.clientFields.pickup!=='' ||
      !Array.isArray(receipt.items) || !receipt.items.length || !Number.isFinite(receipt.addedTotal)) return false;
  const seen=new Set();
  return receipt.items.every(item=>{
    if (!item || !/^[1-9]\d*$/.test(String(item.id)) || seen.has(String(item.id)) ||
        typeof item.title!=='string' || !item.title.trim() || !Number.isFinite(item.price) || item.price<0 ||
        !Number.isSafeInteger(item.qty) || item.qty<1 || item.qty>999) return false;
    seen.add(String(item.id));return true;
  }) && Math.abs(receipt.addedTotal-receipt.items.reduce((sum,item)=>sum+Math.round(item.price*100)*item.qty,0)/100)<0.011;
}
function currentPhoneAddonReceipt_(orderId) {
  return phoneAddonReceiptVisible && !savedSheetMode && lastOrderId===orderId &&
    validPhoneAddonReceipt_(phoneAddonReceipt,orderId) ? phoneAddonReceipt : null;
}
function setPhoneAddonReceiptUI_(active) {
  phoneAddonReceiptVisible = Boolean(active);
  const button = document.getElementById('saveBtn');
  const label = button.querySelector('span');
  if (label) label.textContent = active ? 'Отправить дозаказ' : 'Отправить заказ';
  const notice = document.querySelector('.sheet-message');
  notice.querySelector('strong').textContent = active ? 'Дозаказ сохранён 🌷' : 'Заказ сформирован 🌷';
  notice.querySelector('p:not(.sheet-contact)').textContent = active
    ? 'Сорта добавлены к вашему заказу. Пожалуйста, отправьте карточку продавцу.'
    : 'Пожалуйста, отправьте карточку заказа продавцу.';
}
document.getElementById("saveBtn").onclick = async () => {
  if (orderShareInProgress) return;
  if (typeof openOrderShareChooser_ === "function") {
    openOrderShareChooser_(lastOrderId);
    return;
  }
  await shareOrderCardToMax_();
};

/* CLOSE MODALS */

// Botanical Modal Smooth Exit 1.1 — fade the complete overlay, never the
// panel alone. Keep the backdrop hit target until the close is committed.
const flowerOverlayExits = new WeakMap();
function cancelFlowerOverlayExit(modal) {
  const cancel = flowerOverlayExits.get(modal);
  if (cancel) cancel();
}
function closeFlowerOverlay(modal, afterClose) {
  if (!isDialogVisible(modal) || flowerOverlayExits.has(modal)) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    afterClose();
    return;
  }
  let fallback = null;
  let finished = false;
  function cancel() {
    if (finished) return;
    finished = true;
    if (fallback !== null) clearTimeout(fallback);
    modal.removeEventListener("transitionend", onEnd);
    modal.classList.remove("flower-overlay-closing");
    flowerOverlayExits.delete(modal);
  }
  function finish() {
    if (finished) return;
    const visible = isDialogVisible(modal);
    cancel();
    if (visible) afterClose();
  }
  function onEnd(event) {
    if (event.target === modal && event.propertyName === "opacity") finish();
  }
  flowerOverlayExits.set(modal, cancel);
  modal.addEventListener("transitionend", onEnd);
  modal.classList.add("flower-overlay-closing");
  fallback = setTimeout(finish, 180);
}
function closeCartToCatalog(restorePosition = false) {
  if (checkoutOpening) return;
  cartOpeningTouch = null;
  closeFlowerOverlay(cartModal, () => {
    cartModal.style.display = "none";
    unlockBody();
    if (restorePosition) {
      const savedPosition = Number(sessionStorage.getItem("flowerCatalogScroll") || catalogScrollPosition);
      requestAnimationFrame(() => {
        if (!getTopVisibleDialog()) window.scrollTo({top:savedPosition, behavior:"auto"});
      });
    }
  });
}
function closeCheckoutToCatalog() {
  if (checkoutOpening||(orderSending&&!leaveReadOnlyCheckout())) return;
  knownCheckoutChoice=null;
  closeFlowerOverlay(checkoutModal, () => {
    checkoutModal.style.display = "none";
    unlockBody();
  });
}
cartModal.addEventListener("click", (event) => {
  if (event.target !== cartModal) return;
  if (cartOpeningTouch && performance.now() < cartOpeningTouch.until &&
      isCartTouchClick(event) &&
      Math.hypot(event.clientX - cartOpeningTouch.x, event.clientY - cartOpeningTouch.y) <= 24) return;
  closeCartToCatalog();
});
checkoutModal.addEventListener("click", (e) => {
  if (e.target === checkoutModal) closeCheckoutToCatalog();
});

// Botanical Smooth Exit 1.0 — close the entire overlay as one visual layer.
function closeProductPopup() {
  if (!isDialogVisible(popup) || popup.classList.contains("popup-closing")) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let fallback = null;
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    if (fallback !== null) clearTimeout(fallback);
    popup.removeEventListener("transitionend", onEnd);
    popup.style.display = "none";
    popup.classList.remove("popup-closing");
    clearPopupEntrance();
    window.FlowerUI?.closeProduct?.();
    document.getElementById("popupImage")?.removeAttribute("src");
    unlockBody();
    scheduleCatalogWindow();
    popupBox.classList.remove("modal-hide");
  }
  function onEnd(event) {
    if (event.target === popup && event.propertyName === "opacity") finish();
  }
  if (reduced || popup.classList.contains("popup-preparing")) { finish(); return; }
  // Retain the current entrance transform if interrupted, avoiding a jump.
  popup.addEventListener("transitionend", onEnd);
  popup.classList.add("popup-closing");
  fallback = setTimeout(finish, 180);
}
popup.addEventListener("click", (e) => {
  if (e.target === popup) closeProductPopup();
});
const receivingMethodField = document.getElementById("receivingMethodField");
const receivingPickup = document.getElementById("receivingPickup");
const receivingShipping = document.getElementById("receivingShipping");
const receivingPickupNote = document.getElementById("receivingPickupNote");
const receivingShippingDetails = document.getElementById("receivingShippingDetails");
const receivingCity = document.getElementById("receivingCity");

const nameInput = document.getElementById("clientName");

const phoneInput = document.getElementById("clientPhone");

let foundClient = null;

let clientOrders = [];

let selectedOrderColumn = null;

let selectedOrderId = null;

let orderMode = "normal";

let orderLabel = "";

let orderSending = false;

document.getElementById("removeUnavailableOrderItems")?.addEventListener("click", () => {
  if (orderSending || readPendingOrderRequest()) return;
  const matchesRejected = item => rejectedOrderItems.some(rejected =>
    String(rejected.id)===String(item.id) && (!ONLINE_ORDERS || !rejected.title || rejected.title===item.title));
  const removed = cart
    .filter(matchesRejected)
    .map((item) => String(item.title || item.id));
  cart = cart.filter((item) => !matchesRejected(item));
  rememberCartRemovals(removed);
  updateCart();
  rejectedOrderItems = [];
  document.getElementById("removeUnavailableOrderItems").hidden = true;
  checkoutModal.style.display = "none";
  cartModal.style.display = "flex";
  lockBody();
});

function resetCheckoutSubmitButton() {
  const button = document.getElementById("createOrderBtn");
  if (!button) return;

  button.classList.remove("loading-btn");
  button.disabled = false;
  button.removeAttribute("aria-busy");
  button.textContent = "Создать заказ";
  const removeButton = document.getElementById("removeUnavailableOrderItems");
  if (removeButton) removeButton.hidden = true;

  const orderSubmitError = document.getElementById("orderSubmitError");
  if (orderSubmitError) {
    orderSubmitError.hidden = true;
    orderSubmitError.textContent = "";
  }
}

function prepareCheckoutForOpen() {
  if (!orderSending) resetCheckoutSubmitButton();
  if (!foundClient) setCheckoutIdentityFieldsVisible(true);
  if (!orderSending && rejectedOrderItems.length) {
    const status = document.getElementById("orderSubmitError");
    const removeButton = document.getElementById("removeUnavailableOrderItems");
    if (status) {
      status.textContent = "Заказ не записан. Недоступны: " +
        rejectedOrderItems.map((item) => item.title || item.id).join(", ") +
        ". Удалите недоступное и проверьте состав.";
      status.hidden = false;
    }
    if (removeButton) removeButton.hidden = false;
  }
  if (!orderSending && readPendingOrderRequest()) {
    const button = document.getElementById("createOrderBtn");
    const status = document.getElementById("orderSubmitError");
    const pending = getPendingOrderPayload(readPendingOrderRequest());
    if (button) button.textContent = "Повторить сейчас";
    if (status) {
      status.textContent = pending
        ? orderRecoveryHint_(readPendingOrderRequest())
        : "Не удалось прочитать сохранённую отправку. Обратитесь к продавцу, не создавая заказ повторно.";
      status.hidden = false;
    }
    if (button && !pending) button.disabled = true;
  }
}

/* Botanical Order Recovery — только сохранённая, ранее начатая отправка.
   Без фонового опроса; возобновление по событиям видимого приложения. */
// A durable pending ID can make one further event-driven recovery cycle
// (two bounded calls with the original immutable ID). Explicit retry remains available.
const FLOWER_ORDER_AUTO_RESUMES = 1;
let flowerOrderRecoveryFlight_ = null;
function orderRecoveryHint_(pending) {
  return Number(pending?.autoResumes || 0) >= FLOWER_ORDER_AUTO_RESUMES
    ? 'Заказ пока не подтверждён. Отправка и корзина сохранены. Проверьте связь и нажмите «Повторить сейчас».'
    : 'Подтверждение пока не получено. Отправка сохранена. Проверим её при возвращении связи или следующем открытии.';
}
function sendOrJoinPendingFlowerOrder_(payload,onRecovery,retry,knownNormal=false) {
  const flight=flowerOrderRecoveryFlight_;
  if(flight&&flight.key===PENDING_ORDER_REQUEST_KEY&&flight.id===payload.clientRequestId&&
     flight.signature===getOrderRequestSignature(payload)) {
    flight.claimed=true;return flight.task;
  }
  return sendOrderWithRecovery(payload,onRecovery,retry,knownNormal);
}
function releaseFlowerOrderFlight_(flight) {
  flight.observer?.disconnect();
  if(flight.present)document.removeEventListener('visibilitychange',flight.present);
  if(flowerOrderRecoveryFlight_===flight)flowerOrderRecoveryFlight_=null;
}
function resumePendingFlowerOrder(openCheckout = false, explicit = false) {
  if (!ONLINE_ORDERS || orderSending || document.hidden || navigator.onLine === false) return false;
  if (document.getElementById('loadingScreen') || document.querySelector('dialog[open]')) return false;
  const pendingRequest=readPendingOrderRequest(),payload=getPendingOrderPayload(pendingRequest);
  if (!payload) return false;
  const top=getTopVisibleDialog();
  if (top?.classList.contains('flower-overlay-closing') || (top!==checkoutModal&&(!openCheckout||top||checkoutOpening))) return false;
  if (explicit) {void submitOrder({pendingRequest});return true;}
  if(flowerOrderRecoveryFlight_)return false;
  if(Number(pendingRequest.autoResumes||0)>=FLOWER_ORDER_AUTO_RESUMES)return false;
  const key=PENDING_ORDER_REQUEST_KEY;
  const reserved={...pendingRequest,autoResumes:FLOWER_ORDER_AUTO_RESUMES};
  try {writeSavedOrderStorage(key,JSON.stringify(reserved));}
  catch {return false;} // A lost budget must never cause unbounded replay.
  const flight={key,id:reserved.id,signature:reserved.signature,claimed:false};
  flowerOrderRecoveryFlight_=flight;
  flight.task=sendOrderWithRecovery({...payload,clientRequestId:reserved.id},null,true);
  const present=()=>{
    const latest=readPendingOrderRequest();
    if(flight.claimed||!latest||key!==PENDING_ORDER_REQUEST_KEY||latest.id!==flight.id||
       latest.signature!==flight.signature||!getPendingOrderPayload(latest)) {releaseFlowerOrderFlight_(flight);return;}
    const current=getTopVisibleDialog();
    if(document.hidden||document.querySelector('dialog[open]')||(current&&current!==checkoutModal)||
       current?.classList.contains('flower-overlay-closing'))return;
    if(orderSending)return;
    if(!current){prepareCheckoutForOpen();checkoutModal.style.display='flex';lockBody();}
    // Normal submit validates the already-settled authoritative response, then
    // commits the original cart and receipt. It joins the flight, never re-POSTs.
    void submitOrder({pendingRequest:latest}).finally(()=>releaseFlowerOrderFlight_(flight));
  };
  flight.task.then(result=>{
    if(flight.claimed){releaseFlowerOrderFlight_(flight);return;}
    if(result?.success!==true&&result?.writeState!=='not_written')throw new Error('Unconfirmed receipt');
    flight.present=present;
    flight.observer=new MutationObserver(present);
    for(const node of [...accessibleDialogs,...document.querySelectorAll('dialog')])flight.observer.observe(node,{attributes:true,attributeFilter:['style','hidden','open','class']});
    document.addEventListener('visibilitychange',present);
    present();
  }).catch(error=>{
    const latest=readPendingOrderRequest();
    if(!flight.claimed&&key===PENDING_ORDER_REQUEST_KEY&&latest?.id===flight.id){
      console.warn('FLOWER_PENDING_ORDER_UNCONFIRMED',{code: typeof error?.code==='string'&&/^[A-Z_]{1,60}$/.test(error.code)?error.code:'NO_VERIFIED_RECEIPT'});
      if(!document.hidden){
        const hint=orderRecoveryHint_(latest),status=document.getElementById('orderSubmitError');
        if(getTopVisibleDialog()===checkoutModal&&status){status.textContent=hint;status.hidden=false;}
        else showToast('Не получено подтверждение заказа. Откройте сохранённые заказы, чтобы проверить отправку.');
      }
    }
    releaseFlowerOrderFlight_(flight);
  });
  return true;
}

function resetCheckoutAfterSuccessfulOrder() {
  knownCheckoutChoice=null;
  orderSending = false;
  foundClient = null;
  clientOrders = [];
  selectedOrderColumn = null;
  selectedOrderId = null;
  orderMode = "normal";
  orderLabel = "";

  nameInput.value = "";
  phoneInput.value = "+7";
  receivingCity.value = "";
  setReceivingMethod("pickup");

  [nameInput, phoneInput, receivingCity].forEach(clearCheckoutFieldError);
  setCheckoutIdentityFieldsVisible(true);
  resetCheckoutSubmitButton();

  const orderLabelInput = document.getElementById("orderLabelInput");
  if (orderLabelInput) orderLabelInput.value = "";
}

const checkoutErrorTargets = new Map([
  [nameInput, document.getElementById("clientNameError")],
  [phoneInput, document.getElementById("clientPhoneError")],
  [receivingCity, document.getElementById("receivingCityError")],
]);

function setCheckoutFieldError(control, message) {
  const error = checkoutErrorTargets.get(control);
  control.classList.add("input-error");
  control.setAttribute("aria-invalid", "true");
  control.closest(".checkout-field")?.classList.add("has-error");
  if (error) error.textContent = message;
}

function clearCheckoutFieldError(control) {
  const error = checkoutErrorTargets.get(control);
  control.classList.remove("input-error");
  control.removeAttribute("aria-invalid");
  control.closest(".checkout-field")?.classList.remove("has-error");
  if (error) error.textContent = "";
}

function getReceivingMethod() {
  return receivingShipping.checked ? "shipping" : "pickup";
}

function getReceivingCity() {
  return receivingCity.value.trim().replace(/\s+/g, " ");
}

function getReceivingText() {
  return getReceivingMethod() === "shipping" ? getReceivingCity() : "";
}

function sheetClientMarkup(name, phone, pickup) {
  const city = window.FlowerOrders.receivingCity(pickup);

  const cityLine = city ? `
    <div class="sheet-client-row sheet-pickup">
      <span class="client-icon map-icon" aria-hidden="true"></span>
      <span>${escapeHtml(city)}</span>
    </div>
  ` : "";

  return `
    <div class="sheet-client-row">
      <span class="client-icon person-icon" aria-hidden="true"></span>
      <span>${escapeHtml(name)}</span>
    </div>

    <div class="sheet-client-row">
      <span class="client-icon phone-icon" aria-hidden="true"></span>
      <span>${escapeHtml(phone)}</span>
    </div>

    ${cityLine}
  `;
}

function syncReceivingFields() {
  const shipping = getReceivingMethod() === "shipping";
  const visible = !receivingMethodField.hidden;
  receivingPickupNote.hidden = shipping;
  receivingShippingDetails.hidden = !shipping;
  receivingPickup.disabled = !visible;
  receivingShipping.disabled = !visible;
  receivingCity.required = visible && shipping;
  receivingCity.disabled = !visible || !shipping;
  if (!receivingCity.required) clearCheckoutFieldError(receivingCity);
}

function setReceivingMethod(method) {
  receivingShipping.checked = method === "shipping";
  receivingPickup.checked = !receivingShipping.checked;
  syncReceivingFields();
}

function validateCheckoutForm() {
  [nameInput, phoneInput, receivingCity].forEach(clearCheckoutFieldError);

  const errors = [];
  const name = nameInput.value.trim();
  const nameRegex = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s.'’\-]*$/;
  const phoneDigits = phoneInput.value.replace(/\D/g, "");

  if (name.length < 2 || name.length > 120 || !nameRegex.test(name)) {
    errors.push([nameInput, "Укажите имя буквами"]);
  }

  if (phoneDigits.length !== 11 || phoneDigits[0] !== "7") {
    errors.push([phoneInput, "Введите номер полностью"]);
  }

  if (getReceivingMethod() === "shipping") {
    const city = getReceivingCity();
    if (!city) errors.push([receivingCity, "Укажите город"]);
    else if (city.length > 120) errors.push([receivingCity, "Название города слишком длинное"]);
  }

  errors.forEach(([control, message]) => setCheckoutFieldError(control, message));

  if (errors.length > 0) {
    errors[0][0].focus({ preventScroll: false });
    return false;
  }

  return true;
}

function setCheckoutIdentityFieldsVisible(visible) {
  document.getElementById("clientNameField").hidden = !visible;
  document.getElementById("clientPhoneField").hidden = !visible;
  receivingMethodField.hidden = !visible;
  syncReceivingFields();
}

let cardDownloaded = false;

let generatedFile = null;

let lastOrderId = "";
// Подтверждённая квитанция дозаказа для явной отправки в чат.
let lastAddonReceiptForChat = null;
let savedSheetMode = false;
let phoneAddonReceiptVisible = false;
let phoneAddonReceipt = null;
let sheetGenerationToken = 0;
const sheetPngCache = new Map();
const SHEET_PNG_CACHE_LIMIT = 10;

function getSavedOrderPngCacheKey(order) {
  // Новая ревизия от фонового опроса не означает, что карточка изменилась.
  return JSON.stringify([
    "flower-catalog-order-v7", order?.orderId, order?.title, order?.createdAt, order?.dateLabel,
    order?.name, order?.phone, order?.pickup, order?.orderLabel,
    order?.total, order?.totalItems,
    (order?.items || []).map(item => [item.id, item.title, item.qty, item.price]),
    order?.requestIds || [],
  ]);
}

function getCachedSheetPng(cacheKey) {
  if (!cacheKey || !sheetPngCache.has(cacheKey)) return null;
  const file = sheetPngCache.get(cacheKey);
  sheetPngCache.delete(cacheKey);
  sheetPngCache.set(cacheKey, file);
  return file;
}

function cacheSheetPng(cacheKey, file) {
  if (!cacheKey || !file) return;
  sheetPngCache.delete(cacheKey);
  sheetPngCache.set(cacheKey, file);
  while (sheetPngCache.size > SHEET_PNG_CACHE_LIMIT)
    sheetPngCache.delete(sheetPngCache.keys().next().value);
}

function resolveWithin(promise, timeoutMs, fallbackValue = null) {
  return new Promise((resolve) => {
    let finished = false;
    const finish = (value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(fallbackValue), timeoutMs);
    Promise.resolve(promise).then(finish, () => finish(fallbackValue));
  });
}

function dataUrlToBlob(dataUrl) {
  const commaIndex = dataUrl.indexOf(",");
  const header = dataUrl.slice(0, commaIndex);
  const mimeMatch = header.match(/^data:([^;]+)/);
  const binary = atob(dataUrl.slice(commaIndex + 1));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: mimeMatch ? mimeMatch[1] : "image/png" });
}

async function canvasToPngBlob(canvas) {
  if (typeof canvas.toBlob === "function") {
    const blob = await resolveWithin(
      new Promise(resolve => canvas.toBlob(resolve, "image/png")),
      900,
      null,
    );
    if (blob) return blob;
  }
  return dataUrlToBlob(canvas.toDataURL("image/png"));
}

function makeOrderPngFile(blob, orderId) {
  const safeOrderId = String(orderId || "order").replace(/[^0-9A-Za-zА-Яа-я_-]/g, "");
  return new File([blob], `order-${safeOrderId || "order"}.png`, { type: "image/png" });
}

function drawRoundedCanvasRect(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.arcTo(x + width, y, x + width, y + height, safeRadius);
  context.arcTo(x + width, y + height, x, y + height, safeRadius);
  context.arcTo(x, y + height, x, y, safeRadius);
  context.arcTo(x, y, x + width, y, safeRadius);
  context.closePath();
}

function wrapCanvasText(context, value, maxWidth) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const candidate = line ? line + " " + word : word;
    if (context.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    if (context.measureText(word).width <= maxWidth) {
      line = word;
      continue;
    }
    for (const character of Array.from(word)) {
      if (line && context.measureText(line + character).width > maxWidth) {
        lines.push(line);
        line = "";
      }
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function readOrderPngData(sheet) {
  const text = selector => String(sheet.querySelector(selector)?.textContent || "").trim();
  const shown = selector => {
    const node = sheet.querySelector(selector);
    return node && !node.hidden;
  };
  const quantity = value => {
    const digits = String(value || "").trim().match(/^\d+(?:\s+\d+)*/)?.[0].replace(/\s/g, "");
    return (Number(digits) || 0) + " шт.";
  };
  const clientNode = sheet.querySelector("#sheetClient");
  const customerRows = clientNode?.querySelectorAll(".sheet-client-row:not(.sheet-pickup)");
  const customer = customerRows?.length
    ? Array.from(customerRows, row => row.textContent.trim()).filter(Boolean)
    : String(clientNode?.innerText || "").split(/\n+/).map(line => line.trim()).filter(Boolean);
  const pickup = text(".sheet-pickup");
  if (!customerRows?.length && pickup && customer[customer.length - 1] === pickup) customer.pop();
  return {
    title: text("#sheetTitle"), date: text("#sheetDate"), label: text("#sheetOrderLabel"),
    total: text("#sheetTotal"), caption: shown("#sheetTotalCaption") ? text("#sheetTotalCaption") : "",
    customer, pickup,
    items: Array.from(sheet.querySelectorAll("#sheetItems .sheet-chip"), chip => ({
      id: String(chip.querySelector(".sheet-sort-number")?.textContent || "").trim(),
      title: String(chip.querySelector(".sheet-name")?.textContent || "").trim(),
      qty: quantity(chip.querySelector(".sheet-qty")?.textContent),
    })),
    grandTotal: shown("#sheetGrandTotal") ? text("#sheetGrandTotalValue") : "",
    totalItems: quantity(text("#sheetTotalItems")),
    // У сохранённого заказа этот блок скрыт на экране, но входит в PNG.
    noticeTitle: text(".sheet-message > strong"),
    noticeBody: text(".sheet-message > p:not(.sheet-contact)"),
    noticeContact: text(".sheet-message .sheet-contact"),
  };
}

// Рисуем только подтверждённую карточку в одном canvas. Нет клонирования DOM
// каталога, фотографий, сетевых запросов, ожидания Cache API или внешнего сервиса.
async function drawLocalOrderPng(orderId) {
  const sheet = document.getElementById("sheetBox");
  if (!sheet) throw new Error("Карточка заказа не найдена");

  const data = readOrderPngData(sheet);
  const detailed = data.items.length >= 24;
  try {
    return await renderLocalOrderPngData_(orderId, data, detailed);
  } catch (error) {
    // A mobile browser may refuse the higher-resolution bitmap under memory
    // pressure. Retry once with the old budget, using the SAME order snapshot.
    if (!detailed) throw error;
    return renderLocalOrderPngData_(orderId, data, false);
  }
}

async function renderLocalOrderPngData_(orderId, data, detailed) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas недоступен");

  const width = 520;
  const pad = 20;
  const contentWidth = width - pad * 2;

  const font = (size, weight = 700) =>
    `${weight} ${size}px "Fira Sans", "Segoe UI", Arial, sans-serif`;

  const measure = (value, size, weight = 700) => {
    context.font = font(size, weight);
    return context.measureText(String(value || "")).width;
  };

  const wrap = (value, maxWidth, size, weight = 700) => {
    context.font = font(size, weight);
    return wrapCanvasText(context, String(value || ""), Math.max(32, maxWidth));
  };

  const colors = {
    page: "#f8f6eb",
    pageShadow: "#d8ddc8",

    headerA: "#fffef3",
    headerB: "#f4efdb",
    headerC: "#e6ebce",
    headerD: "#b5c795",

    headerStroke: "#a6b58c",
    headerInner: "#ffffffdd",
    headerInner2: "#dce5c580",
    lilacGlow: "rgba(225, 204, 233, 0.45)",
    warmGlow: "rgba(255, 228, 160, 0.28)",

    title: "#43533c",
    brand: "#53694b",
    muted: "#66705f",
    text: "#353a31",

    priceA: "#fffdf3",
    priceB: "#f8ebc2",
    priceC: "#ebd39b",
    priceD: "#d2b374",
    priceStroke: "#c6a665",
    priceText: "#80591d",

    blushA: "#fff8f1",
    blushB: "#f3e2e0",
    blushC: "#e4cad8",
    blushStroke: "#cbb2c3",
    blushText: "#785569",

    clientA: "#fffef9",
    clientB: "#f6f5e9",
    clientC: "#e8ecda",
    clientStroke: "#c6d2b7",

    numberA: "#fffdf3",
    numberB: "#f8ebc2",
    numberC: "#ebd39b",
    numberD: "#d2b374",
    numberStroke: "#d1b16b",
    numberText: "#725419",

    totalA: "#fffdf3",
    totalB: "#f8edcf",
    totalC: "#ecdbab",
    totalD: "#ddc58c",
    totalStroke: "#c6ad75",
    totalText: "#725419",

    noticeA: "#fffef8",
    noticeB: "#f3f4e8",
    noticeC: "#e4ebd4",
    noticeStroke: "#c6d2b7",
    noticeTitle: "#43533c",
    noticeText: "#53694b",

    line: "#d2dcc6",
  };

  // Полная подпись в PNG, независимо от CSS-многоточия на экране.
  const priceSize = Math.min(23, 23 * (contentWidth * .42 - 28) / Math.max(1, measure(data.total, 23, 900)));
  const captionText = String(data.caption || "").toUpperCase();
  const priceW = Math.min(contentWidth * .42, Math.max(126,
    measure(data.total, priceSize, 900) + 28,
    captionText ? measure(captionText, 13, 700) + 24 : 0));
  const priceH = captionText ? 70 : 52;
  const titleLines = wrap(data.title, contentWidth - priceW - 48, 26, 900);
  const dateWidth = measure(data.date, 18, 700);
  const labelText = String(data.label || "").trim();
  const hasLabel = Boolean(labelText);
  const labelMaxWidth = contentWidth - 36 - dateWidth - 10;
  const labelBelow = hasLabel && labelMaxWidth < 100;
  const labelAvailable = labelBelow ? contentWidth - 36 : labelMaxWidth;
  const labelFontSize = 15;
  const labelWeight = 800;
  const labelLineHeight = 19;
  const labelLines = hasLabel ? wrap(labelText, labelAvailable - 26, labelFontSize, labelWeight) : [];
  const labelW = hasLabel ? Math.min(labelAvailable,
    Math.max(...labelLines.map(line => measure(line, labelFontSize, labelWeight))) + 26) : 0;
  const labelH = hasLabel ? labelLines.length * labelLineHeight + 10 : 0;
  const metaOffset = Math.max(40 + titleLines.length * 30, 14 + priceH) + 8;
  const metaHeight = labelBelow ? 22 + 6 + labelH : Math.max(22, labelH);

  const clientLines = [
    ...data.customer.map((line, index) => ({ value: String(line || "").trim(), type: index === 0 ? "person" : "phone" })),
    ...(data.pickup ? [{ value: String(data.pickup).trim(), type: "map" }] : []),
  ].filter(row => row.value).map(row => ({ ...row, lines: wrap(row.value, contentWidth - 58, 18, 800) }));

  const numberWidth = Math.max(
    40,
    ...data.items.map(item => measure(item.id, 17, 800) + 18)
  );
  const qtyWidth = Math.max(
    70,
    ...data.items.map(item => measure(item.qty, 20, 800))
  );
  const nameWidth = contentWidth - numberWidth - qtyWidth - 24;

  const rows = data.items.map(item => {
    const lines = wrap(item.title, nameWidth, 18, 700);
    const height = Math.max(34, lines.length * 23 + 12);
    return { ...item, lines, height };
  });

  const noticeTitleLines = wrap(data.noticeTitle, contentWidth - 32, 20, 800);
  const noticeBodyLines = wrap(data.noticeBody, contentWidth - 32, 17, 600);
  const noticeContactLines = wrap(data.noticeContact, contentWidth - 32, 17, 800);

  const headerHeight = metaOffset + metaHeight + 16;
  // Единые размеры для расчёта высоты и отрисовки — без лишнего места под телефоном.
  const clientTop = 10;
  const clientBottom = 7;
  const clientLineHeight = 22;
  const clientRowGap = 3;
  const clientRowHeight = row => Math.max(22, row.lines.length * clientLineHeight);
  const clientHeight = Math.max(48, clientTop + clientBottom +
    clientLines.reduce((sum, row) => sum + clientRowHeight(row), 0) +
    Math.max(0, clientLines.length - 1) * clientRowGap);
  const clientListGap = 8;
  const totalNoticeGap = 6;
  const grandTotalHeight = data.grandTotal ? 42 : 0;
  const listHeadingHeight = 26;
  const rowsHeight = rows.reduce((sum, row) => sum + row.height, 0);
  const totalHeight = 56;
  const noticeSections = [
    { lines: noticeTitleLines, size: 20, weight: 800, ink: colors.noticeTitle, lineHeight: 25 },
    { lines: noticeBodyLines, size: 17, weight: 600, ink: colors.noticeText, lineHeight: 22 },
    { lines: noticeContactLines, size: 17, weight: 800, ink: colors.noticeTitle, lineHeight: 22, divider: true },
  ].filter(section => section.lines.length);
  const noticeHeight = noticeSections.length ? 28 + noticeSections.reduce((sum, section, index) =>
    sum + section.lines.length * section.lineHeight + (index ? (section.divider ? 12 : 8) : 0), 0) : 0;

  const logicalHeight =
    pad +
    headerHeight +
    14 +
    clientHeight +
    clientListGap +
    listHeadingHeight +
    rowsHeight +
    14 +
    grandTotalHeight +
    totalHeight +
    (noticeHeight ? totalNoticeGap + noticeHeight : 0) +
    pad;

  // Short orders keep the existing raster exactly. For long cards increase
  // detail without changing layout; cap RGBA backing at 48 MB, not device DPR.
  const pixelScale = Math.min(
    detailed ? 2.5 : 2,
    16384 / logicalHeight,
    Math.sqrt((detailed ? 12000000 : 10000000) / (width * logicalHeight))
  );

  try {
  canvas.width = Math.max(1, Math.floor(width * pixelScale));
  canvas.height = Math.max(1, Math.floor(logicalHeight * pixelScale));

  context.fillStyle = colors.page;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const scale = Math.min(canvas.width / width, canvas.height / logicalHeight);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.textBaseline = "top";

  function roundedPath(x, y, w, h, r) {
    drawRoundedCanvasRect(context, x, y, w, h, r);
  }

  function drawText(lines, x, y, size, weight, color, lineHeight, align = "left") {
    context.font = font(size, weight);
    context.fillStyle = color;
    context.textAlign = align;
    lines.forEach((line, index) => {
      context.fillText(line, x, y + index * lineHeight);
    });
  }

  function linearFill(x, y, w, h, r, stops, stroke = null, shadow = null) {
    context.save();
    if (shadow) {
      context.shadowColor = shadow.color;
      context.shadowBlur = shadow.blur;
      context.shadowOffsetX = shadow.x || 0;
      context.shadowOffsetY = shadow.y || 0;
    }
    roundedPath(x, y, w, h, r);
    const g = context.createLinearGradient(x, y, x, y + h);
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    context.fillStyle = g;
    context.fill();
    context.restore();

    if (stroke) {
      context.save();
      roundedPath(x, y, w, h, r);
      context.strokeStyle = stroke;
      context.lineWidth = 1;
      context.stroke();
      context.restore();
    }
  }

  function glossyOuter(x, y, w, h, r) {
    linearFill(
      x, y, w, h, r,
      [
        [0, colors.headerA],
        [0.34, colors.headerB],
        [0.68, colors.headerC],
        [1, colors.headerD],
      ],
      colors.headerStroke,
      { color: "rgba(83,105,75,0.22)", blur: 9, y: 3 }
    );

    // внутренний светлый контур
    context.save();
    roundedPath(x + 2, y + 2, w - 4, h - 4, Math.max(1, r - 3));
    context.strokeStyle = colors.headerInner;
    context.lineWidth = 2;
    context.stroke();
    context.restore();

    context.save();
    roundedPath(x + 4, y + 4, w - 8, h - 8, Math.max(1, r - 5));
    context.strokeStyle = colors.headerInner2;
    context.lineWidth = 1;
    context.stroke();
    context.restore();

    // блик
    context.save();
    roundedPath(x, y, w, h, r);
    context.clip();

    const gloss = context.createLinearGradient(x, y, x + w * 0.45, y + h * 0.22);
    gloss.addColorStop(0, "rgba(255,255,255,0.58)");
    gloss.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gloss;
    context.beginPath();
    context.moveTo(x + 12, y + 18);
    context.quadraticCurveTo(x + 10, y + 6, x + 30, y + 6);
    context.lineTo(x + w * 0.62, y + 6);
    context.quadraticCurveTo(x + w * 0.44, y + 12, x + 20, y + 28);
    context.closePath();
    context.fill();

    // сиреневый отблеск
    const lilac = context.createRadialGradient(
      x + w * 0.84, y + 10, 4,
      x + w * 0.84, y + 10, w * 0.34
    );
    lilac.addColorStop(0, colors.lilacGlow);
    lilac.addColorStop(1, "rgba(225, 204, 233, 0)");
    context.fillStyle = lilac;
    context.fillRect(x, y, w, h);

    // теплый нижний отблеск
    const warm = context.createRadialGradient(
      x + 26, y + h - 10, 6,
      x + 26, y + h - 10, w * 0.4
    );
    warm.addColorStop(0, colors.warmGlow);
    warm.addColorStop(1, "rgba(255, 228, 160, 0)");
    context.fillStyle = warm;
    context.fillRect(x, y, w, h);

    context.restore();
  }

  function drawPricePill(x, y, w, h, text, caption = "") {
    linearFill(
      x, y, w, h, 14,
      [
        [0, colors.priceA],
        [0.3, colors.priceB],
        [0.66, colors.priceC],
        [1, colors.priceD],
      ],
      colors.priceStroke,
      { color: "rgba(114,84,25,0.16)", blur: 6, y: 2 }
    );

    context.save();
    roundedPath(x + 2, y + 2, w - 4, h - 4, 12);
    context.strokeStyle = "rgba(255,249,228,0.95)";
    context.lineWidth = 1.7;
    context.stroke();
    context.restore();

    context.save();
    context.beginPath();
    context.moveTo(x + 14, y + 8);
    context.lineTo(x + w - 18, y + 8);
    context.strokeStyle = "rgba(255,255,255,0.75)";
    context.lineWidth = 2;
    context.lineCap = "round";
    context.stroke();
    context.restore();

    drawText([text], x + w / 2, y + 14, priceSize, 900, colors.priceText, 28, "center");
    if (caption) drawText([caption], x + w / 2, y + 43, 13, 700, colors.priceText, 18, "center");
  }

  function drawBlushPill(x, y, w, h, lines) {
    linearFill(
      x, y, w, h, 10,
      [
        [0, colors.blushA],
        [0.45, colors.blushB],
        [1, colors.blushC],
      ],
      colors.blushStroke,
      { color: "rgba(120,85,105,0.12)", blur: 4, y: 1 }
    );

    context.save();
    roundedPath(x + 1.5, y + 1.5, w - 3, h - 3, 8);
    context.strokeStyle = "rgba(255,255,255,0.85)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();

    drawText(lines, x + 13, y + 5, labelFontSize, labelWeight, colors.blushText, labelLineHeight);
  }

  function drawSoftCard(x, y, w, h) {
    linearFill(
      x, y, w, h, 16,
      [
        [0, colors.clientA],
        [0.65, colors.clientB],
        [1, colors.clientC],
      ],
      colors.clientStroke,
      { color: "rgba(83,105,75,0.10)", blur: 4, y: 2 }
    );

    context.save();
    roundedPath(x + 1.5, y + 1.5, w - 3, h - 3, 14);
    context.strokeStyle = "rgba(255,255,255,0.9)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();
  }

  function drawGoldPanel(x, y, w, h) {
    linearFill(
      x, y, w, h, 14,
      [
        [0, colors.totalA],
        [0.4, colors.totalB],
        [0.76, colors.totalC],
        [1, colors.totalD],
      ],
      colors.totalStroke,
      { color: "rgba(114,84,25,0.15)", blur: 5, y: 2 }
    );

    context.save();
    roundedPath(x + 2, y + 2, w - 4, h - 4, 12);
    context.strokeStyle = "rgba(255,249,228,0.95)";
    context.lineWidth = 1.8;
    context.stroke();
    context.restore();
  }

  function drawPersonIcon(x, y) {
    context.save();
    context.strokeStyle = colors.brand;
    context.lineWidth = 1.8;
    context.lineCap = "round";
    context.beginPath();
    context.arc(x + 6, y + 5, 4.2, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y + 18);
    context.quadraticCurveTo(x, y + 10, x + 6, y + 10);
    context.quadraticCurveTo(x + 12, y + 10, x + 12, y + 18);
    context.stroke();
    context.restore();
  }

  function drawPhoneIcon(x, y) {
    context.save();
    context.strokeStyle = colors.brand;
    context.lineWidth = 1.8;
    context.lineCap = "round";
    roundedPath(x, y, 12, 18, 3);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 4, y + 15);
    context.lineTo(x + 8, y + 15);
    context.stroke();
    context.restore();
  }

  function drawMapIcon(x, y) {
    context.save();
    context.strokeStyle = colors.brand;
    context.lineWidth = 1.7;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(x + 6, y);
    context.arc(x + 6, y + 6, 5, Math.PI * 1.1, Math.PI * -0.1);
    context.lineTo(x + 6, y + 18);
    context.stroke();
    context.restore();
  }

  let y = pad;

  // Header
  glossyOuter(pad, y, contentWidth, headerHeight, 22);

  drawPricePill(width - pad - priceW - 14, y + 14, priceW, priceH, data.total, captionText);

  drawText(["🌷 КАТАЛОГ ЦВЕТОВ"], pad + 18, y + 18, 11, 800, colors.brand, 14);
  drawText(titleLines, pad + 18, y + 40, 26, 900, colors.title, 30);

  const metaY = y + metaOffset;
  drawText([data.date], pad + 18, metaY + (labelBelow ? 0 : (metaHeight - 22) / 2), 18, 700, colors.muted, 22);
  if (hasLabel) {
    drawBlushPill(
      labelBelow ? pad + 18 : pad + 18 + dateWidth + 10,
      labelBelow ? metaY + 28 : metaY + (metaHeight - labelH) / 2,
      labelW, labelH, labelLines
    );
  }

  y += headerHeight + 14;

  // Client block
  drawSoftCard(pad, y, contentWidth, clientHeight);

  let clientY = y + clientTop;
  clientLines.forEach(row => {
    const iconX = pad + 16;
    const textX = pad + 42;
    if (row.type === "map") drawMapIcon(iconX, clientY + 2);
    else if (row.type === "person") drawPersonIcon(iconX, clientY + 2);
    else drawPhoneIcon(iconX, clientY + 1);
    drawText(row.lines, textX, clientY, 18, 800,
      row.type === "map" ? colors.brand : colors.text, clientLineHeight);
    clientY += clientRowHeight(row) + clientRowGap;
  });

  y += clientHeight + clientListGap;

  // List heading
  drawText(["Состав заказа"], pad, y, 16, 800, colors.brand, 20);
  drawText(["Кол-во"], width - pad, y, 14, 700, colors.muted, 18, "right");
  y += listHeadingHeight;

  // Items
  rows.forEach((row) => {
    const rowMid = y + row.height / 2;

    linearFill(
      pad, rowMid - 14, numberWidth, 28, 8,
      [
        [0, colors.numberA],
        [0.35, colors.numberB],
        [0.7, colors.numberC],
        [1, colors.numberD],
      ],
      colors.numberStroke,
      { color: "rgba(114,84,25,0.10)", blur: 2, y: 1 }
    );

    context.save();
    roundedPath(pad + 1.2, rowMid - 12.8, numberWidth - 2.4, 25.6, 6);
    context.strokeStyle = "rgba(255,248,223,0.9)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();

    drawText([row.id], pad + numberWidth / 2, rowMid - 10, 17, 800, colors.numberText, 20, "center");

    const textStartY = rowMid - (row.lines.length * 23) / 2;
    drawText(row.lines, pad + numberWidth + 10, textStartY, 18, 700, colors.text, 23);

    drawText([row.qty], width - pad, rowMid - 11, 20, 800, colors.brand, 24, "right");

    y += row.height;

    context.fillStyle = colors.line;
    context.fillRect(pad, y - 1, contentWidth, 1);
  });

  y += 14;

  // Дозаказ: сохраняем общую стоимость заказа отдельно от суммы добавления.
  if (data.grandTotal) {
    drawText(["ВСЕГО В ЗАКАЗЕ"], pad + 4, y + 8, 18, 800, colors.muted, 22);
    drawText([data.grandTotal], width - pad - 4, y + 6, 22, 800, colors.priceText, 26, "right");
    y += grandTotalHeight;
  }

  // Total panel
  drawGoldPanel(pad, y, contentWidth, totalHeight);
  drawText(["ИТОГО"], pad + 18, y + 13, 18, 900, colors.totalText, 22);
  drawText([data.totalItems], width - pad - 18, y + 11, 21, 900, colors.totalText, 24, "right");

  y += totalHeight;

  // Notice: пропускаем отсутствующие строки и сохраняем контакт продавца.
  if (noticeHeight) {
    y += totalNoticeGap;
    drawSoftCard(pad, y, contentWidth, noticeHeight);
    let noticeY = y + 14;
    noticeSections.forEach((section, index) => {
      if (index && section.divider) {
        context.fillStyle = colors.line;
        context.fillRect(pad + 16, noticeY + 4, contentWidth - 32, 1);
        noticeY += 12;
      } else if (index) {
        noticeY += 8;
      }
      drawText(section.lines, pad + 16, noticeY, section.size, section.weight,
        section.ink, section.lineHeight);
      noticeY += section.lines.length * section.lineHeight;
    });
  }

  // Do not start a second, synchronous base64 encode of the larger bitmap
  // while toBlob is still busy. The bounded fallback paints the smaller size.
  const blob = detailed
    ? (typeof canvas.toBlob === "function" ? await resolveWithin(
        new Promise(resolve => canvas.toBlob(resolve, "image/png")), 6000, null) : null)
    : await canvasToPngBlob(canvas);
  if (!blob || !blob.size || context.isContextLost?.()) throw new Error("Не удалось создать PNG");
  return makeOrderPngFile(blob, orderId);
  } finally {
    // Release the backing store before another export or the bounded retry.
    canvas.width = canvas.height = 1;
  }
}

async function createSheetPngFile({ orderId, cacheKey = "", token = sheetGenerationToken }) {
  if (token !== sheetGenerationToken) return null;
  const cachedFile = getCachedSheetPng(cacheKey);
  if (cachedFile) return cachedFile;
  const file = await drawLocalOrderPng(orderId);
  if (token !== sheetGenerationToken) return null;
  cacheSheetPng(cacheKey, file);
  return file;
}
function renderSavedOrdersSummary() {
  const banner = document.getElementById("savedOrdersBanner");
  const count = document.getElementById("savedOrdersCount");
  if (!banner || !count) return;

  const unread = typeof getOrderChatUnreadTotal_ === "function"
    ? Number(getOrderChatUnreadTotal_()) || 0
    : 0;
  count.textContent = unread ? String(unread) : "";
  count.setAttribute(
    "aria-label",
    unread ? `${unread} непрочитанных сообщений` : "",
  );
  count.hidden = unread === 0;
  if (typeof getOrderChatUnreadTotal_ === "function" && !document.hidden &&
      typeof navigator.setAppBadge === "function") {
    try {
      navigator.setAppBadge(unread).catch(() => undefined);
    } catch {}
    try {
      navigator.serviceWorker?.controller?.postMessage({type:"flower-catalog-badge-sync",count:unread,
        read:typeof getReadChatMessages_==="function"?getReadChatMessages_():[],
        accounted:typeof getAccountedChatMessages_==="function"?getAccountedChatMessages_():[]});
    } catch {}
  }
  banner.hidden = savedOrders.length === 0 && !(ONLINE_ORDERS && readPendingOrderRequest());
  opticalRenderIncomingMotion(banner,count);
}

renderSavedOrdersSummary();

function getSavedOrderDate(order) {
  if (order.dateLabel) return order.dateLabel;

  const date = new Date(order.createdAt);
  return Number.isNaN(date.getTime())
    ? "Дата не указана"
    : date.toLocaleDateString("ru-RU");
}

function openSavedOrderFromList(control, orderId) {
  const modal = document.getElementById("savedOrdersModal");
  const currentOrder = () => isDialogVisible(modal)
    ? savedOrders.find(order => order.orderId === orderId)
    : null;
  // Фоновый ответ может заменить кнопку списка за время мобильного нажатия.
  // Проверяем актуальный заказ и видимость списка, а не удалённую кнопку.
  window.FlowerUI.afterPanelPress(control, () => {
    const order = currentOrder();
    if (order) openSavedOrderCard(order);
  }, () => Boolean(currentOrder()));
}

let paintedSavedList=null;
function renderSavedOrdersList() {
  const list = document.getElementById("savedOrdersList");
  if (!list) return;

  const key=window.flowerSavedOrderListKey_?.();
  // Reopening an unchanged list keeps its live controls. Server snapshot replacements
  // or changes in projected unread/payment status always pass through to rendering.
  if(key!==undefined && paintedSavedList?.orders===savedOrders && paintedSavedList.key===key && list.childElementCount)return;
  paintedSavedList=null;
  const fragment=document.createDocumentFragment();

  savedOrders.forEach((order) => {
    const card = document.createElement("article");
    card.className = "saved-order-card";

    const row = document.createElement("button");
    row.type = "button";
    row.className = "saved-order-row";

    const main = document.createElement("span");
    main.className = "saved-order-row-main";

    const sub = document.createElement("span");
    sub.className = "saved-order-row-sub";

    const title = document.createElement("span");
    title.className = "saved-order-row-title";
    title.textContent = `${order.orderId} · ${order.name || "Без имени"}`;

    const total = document.createElement("span");
    total.className = "saved-order-row-total";
    total.textContent = `${(Number(order.total) || 0).toLocaleString("ru-RU")} ₽`;

    const date = document.createElement("span");
    date.className = "saved-order-row-date";
    date.textContent = getSavedOrderDate(order);

    const status = document.createElement("strong");
    status.className = "saved-order-card-status";
    const payment = ONLINE_ORDERS ? (window.flowerPaymentView_?.(order) || order) : order;
    status.textContent = ONLINE_ORDERS ? window.FlowerOrders.statusText(payment) : order.statusLabel || "СТАТУС ОБНОВЛЯЕТСЯ";
    // A cached server snapshot can keep its own colour while being refreshed.
    // This is presentation only: stale is NOT changed to confirmed.
    const cachedFacts=payment.syncState==="stale"&&!payment.cachedStatusUnverified&&payment.schemaVersion===3&&
      Number.isFinite(Date.parse(payment.revision))&&Number.isFinite(Date.parse(payment.createdAt))&&
      Number.isFinite(payment.total)&&payment.total>=0&&Number.isFinite(payment.prepayment)&&payment.prepayment>=0&&
      payment.debt===Math.max(0,Math.round((payment.total-payment.prepayment)*100)/100)&&
      (payment.issued===true?payment.status==="issued":
        payment.issued===false&&payment.status===(payment.debt===0?"paid":payment.prepayment>0?"debt":"unpaid"))&&!!payment.statusLabel;
    status.dataset.status = payment.syncState==="confirmed"||cachedFacts ? payment.status : "unknown";
    if(cachedFacts){status.title="По последним сохранённым данным";status.setAttribute("aria-label",status.textContent+". "+status.title);}

    main.append(title, total);
    sub.append(date, status);
    row.append(main, sub);
    row.addEventListener("click", () => openSavedOrderFromList(row, order.orderId));
    card.appendChild(row);

    if (typeof appendSavedOrderChatControls_ === "function") {
      appendSavedOrderChatControls_(card, order);
    }

    fragment.appendChild(card);
  });

  const total = document.createElement("p");
  total.className = "saved-orders-total";
  total.textContent = `Всего заказов: ${savedOrders.length}`;
  fragment.appendChild(total);
  list.replaceChildren(fragment);
  paintedSavedList={orders:savedOrders,key};
}

// Animate only an explicit entrance from its visible launcher. Returning from a
// chat, a receipt or a card keeps the existing immediate panel handoff.
let savedOrdersEntrance=null;
function animateFlowerLauncherPanel(panel,from) {
  if(!from||!panel?.animate||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return null;
  const a=from,b=panel.getBoundingClientRect();
  if(!a.width||!a.height||!b.width||!b.height)return null;
  const dx=a.left+a.width/2-b.left-b.width/2, dy=a.top+a.height/2-b.top-b.height/2;
  const scale=Math.min(1,a.width/b.width,a.height/b.height);
  // Same 620 ms, per-segment easing and 65% overshoot as the cart's popupHeavy.
  const ease="cubic-bezier(.22,1,.36,1)";
  const anim=panel.animate([
    {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:0,easing:ease},
    {transform:"scale(1.025) translateY(-3px)",opacity:1,offset:.65,easing:ease},
    {transform:"scale(1) translateY(0)",opacity:1}
  ],{duration:620});
  return anim;
}
function animateSavedOrdersFrom(modal,origin) {
  if(!origin?.isConnected)return;
  const anim=animateFlowerLauncherPanel(modal.querySelector(".saved-orders-box"),origin.getBoundingClientRect());
  if(!anim)return;
  savedOrdersEntrance=anim;
  anim.onfinish=anim.oncancel=()=>{if(savedOrdersEntrance===anim)savedOrdersEntrance=null;};
}
function openSavedOrders(options={}) {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  renderSavedOrdersList();
  const modal = document.getElementById("savedOrdersModal");
  cancelFlowerOverlayExit(modal);
  modal.style.display = "flex";
  modal.setAttribute("aria-hidden", "false");
  lockBody();
  if(options.origin?.isConnected)dialogFocusReturn.set(modal,options.origin);
  animateSavedOrdersFrom(modal,options.origin);
  if (options.skipRefresh!==true) requestAnimationFrame(()=>setTimeout(()=>{
    if(!window.flowerChatSummariesFresh_?.())void window.refreshChatSummaries_?.();
  },0));
}

function closeSavedOrders() {
  savedOrdersEntrance?.cancel();
  const modal = document.getElementById("savedOrdersModal");
  cancelFlowerOverlayExit(modal);
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
  unlockBody();
}

function setSheetAddonSummary({
  isAddon = false,
  addedTotal = 0,
  orderTotal = null,
} = {}) {
  const total = document.getElementById("sheetTotal");
  const caption = document.getElementById("sheetTotalCaption");
  const grandTotal = document.getElementById("sheetGrandTotal");
  const grandTotalValue = document.getElementById("sheetGrandTotalValue");
  const numericAddedTotal = Number(addedTotal) || 0;
  const hasOrderTotal =
    orderTotal !== null &&
    orderTotal !== undefined &&
    orderTotal !== "" &&
    Number.isFinite(Number(orderTotal));
  const numericOrderTotal = hasOrderTotal ? Number(orderTotal) : 0;

  total.textContent =
    `${isAddon ? "+" : ""}${numericAddedTotal.toLocaleString("ru-RU")} ₽`;
  caption.hidden = !isAddon;

  const showOrderTotal = isAddon && hasOrderTotal;
  grandTotal.hidden = !showOrderTotal;

  if (showOrderTotal) {
    grandTotalValue.textContent = `${numericOrderTotal.toLocaleString("ru-RU")} ₽`;
  } else {
    grandTotalValue.textContent = "";
  }
}

function fillSheetItems(items) {
  sheetItems.innerHTML = getItemsInCatalogOrder(items)
    .map((item) => {
      const title = String(item.title || "");
      return `
        <div class="sheet-chip">
          <span class="sheet-sort-number">${escapeHtml(item.id)}</span>
          <span class="sheet-name">${escapeHtml(title)}</span>
          <span class="sheet-qty">
            ${Number(item.qty) || 0} шт.
          </span>
        </div>
      `;
    })
    .join("");
}

async function generateSavedOrderPng(order) {
  const token = ++sheetGenerationToken;
  const saveButton = document.getElementById("saveSavedOrderBtn");
  saveButton.disabled = true;
  saveButton.textContent = "Подготавливаем карточку…";
  generatedFile = null;

  try {
    // Сначала браузер рисует уже заполненную карточку, затем готовим PNG.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (token !== sheetGenerationToken || !savedSheetMode || lastOrderId !== order.orderId) return;
    const file = await createSheetPngFile({
      orderId: order.orderId,
      cacheKey: getSavedOrderPngCacheKey(order),
      token,
    });
    if (!file || token !== sheetGenerationToken) return;

    generatedFile = file;
    saveButton.disabled = false;
    saveButton.textContent = "Сохранить в галерею";
  } catch (error) {
    console.error("Не удалось восстановить карточку", error);
    if (token === sheetGenerationToken) {
      saveButton.disabled = false;
      saveButton.textContent = "Повторить подготовку PNG";
      showToast("Карточку не удалось подготовить");
    }
  }
}

function openSavedOrderCard(order) {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  closeSavedOrders();
  savedSheetMode = true;
  lastOrderId = order.orderId;

  document.getElementById("sheetTitle").textContent =
    order.title || "ЗАКАЗ " + order.orderId;
  document.getElementById("sheetDate").textContent = getSavedOrderDate(order);
  document.getElementById("sheetOrderLabel").textContent = order.orderLabel || "";
  document.getElementById("sheetClient").innerHTML = sheetClientMarkup(order.name, order.phone, order.pickup);
  setSheetAddonSummary({
    isAddon: false,
    addedTotal: Number(order.total) || 0,
  });
  document.getElementById("sheetTotalItems").textContent =
    `${Number(order.totalItems) || 0} шт.`;
  const confirmed = !ONLINE_ORDERS || order.syncState === "confirmed";
  paintSavedOrderStatus_(order);

  fillSheetItems(order.items);

  document.querySelector(".sheet-buttons").style.display = "none";
  document.querySelector(".sheet-message").style.display = "none";
  document.getElementById("savedSheetActions").hidden = false;
  sheetModal.style.display = "flex";
  lockBody();
  window.onFlowerSavedOrderCardShown_?.(order);
  if (confirmed) generateSavedOrderPng(order);
  else {
    ++sheetGenerationToken;
    generatedFile = null;
    document.getElementById("saveSavedOrderBtn").disabled = true;
    document.getElementById("saveSavedOrderBtn").textContent = "Сохранить в галерею";
  }
}

function paintSavedOrderStatus_(order) {
  const notice = document.getElementById("sheetSyncState");
  const payment = ONLINE_ORDERS && (window.flowerPaymentView_?.(order) || order);
  const unavailable = payment?.syncState === "unavailable";
  const label = unavailable ? "Заказ недоступен. Обратитесь к продавцу." :
    payment?.status==='issued'?window.FlowerOrders.statusText(payment):"";
  notice.classList.toggle("flower-sheet-notice", unavailable);
  notice.classList.toggle("order-chat-status", !unavailable);
  notice.dataset.status = payment?.status || "unknown";
  notice.textContent = label;
  notice.hidden = !label;
}

async function saveRestoredOrderPng() {
  const order = savedOrders.find(order => order.orderId === lastOrderId);
  if (ONLINE_ORDERS && order?.syncState !== "confirmed") {
    showToast("Сначала дождитесь подтверждения заказа.");
    return;
  }
  if (!generatedFile) {
    if (order) void generateSavedOrderPng(order);
    return;
  }

  try {
    if (
      navigator.share &&
      (!navigator.canShare || navigator.canShare({ files: [generatedFile] }))
    ) {
      await navigator.share({
        files: [generatedFile],
        title: "Карточка заказа " + lastOrderId,
      });
      return;
    }

    const url = URL.createObjectURL(generatedFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = generatedFile.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    if (error && error.name !== "AbortError") {
      console.error("Не удалось сохранить карточку", error);
      showToast("Не удалось сохранить карточку");
    }
  }
}

function closeSavedOrderCard() {
  const returnToChatId = String(window.returnToOrderChatId_ || "");
  window.returnToOrderChatId_ = "";
  sheetGenerationToken++;
  savedSheetMode = false;
  generatedFile = null;
  sheetModal.style.display = "none";
  document.getElementById("savedSheetActions").hidden = true;
  document.querySelector(".sheet-buttons").style.display = "flex";
  document.querySelector(".sheet-message").style.display = "block";
  unlockBody();
  window.onFlowerSavedOrderCardHidden_?.(Boolean(returnToChatId));
  if (returnToChatId && typeof window.openOrderChat_ === "function") {
    void window.openOrderChat_(returnToChatId);
    return;
  }
  openSavedOrders();
}

document.getElementById("savedOrdersBanner").addEventListener("click", event => {
  const origin=event.currentTarget;
  window.FlowerUI.afterPanelPress(origin,()=>openSavedOrders({origin}));
});

const savedOrdersModalElement = document.getElementById("savedOrdersModal");
const closeSavedOrdersButton = document.getElementById("closeSavedOrdersBtn");

function dismissSavedOrders() {
  closeFlowerOverlay(savedOrdersModalElement, closeSavedOrders);
}
closeSavedOrdersButton.addEventListener("click", dismissSavedOrders);
savedOrdersModalElement.addEventListener("click", (event) => {
  if (event.target === savedOrdersModalElement) dismissSavedOrders();
});

document.getElementById("saveSavedOrderBtn").addEventListener("click", saveRestoredOrderPng);
document
  .getElementById("closeSavedOrderCardBtn")
  .addEventListener("click", closeSavedOrderCard);


function saveOrderDraft() {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  localStorage.setItem(
    ORDER_DRAFT_KEY,
    JSON.stringify({
      name: nameInput.value,
      phone: phoneInput.value,
      receivingMethod: getReceivingMethod(),
      city: receivingCity.value,
    }),
  );
}

function restoreOrderDraft() {
  if(ONLINE_ORDERS&&window.FlowerOrders.clientCacheRetired())return;
  try {
    const draft = JSON.parse(localStorage.getItem(ORDER_DRAFT_KEY) || "null");
    if (!draft) return;

    nameInput.value = draft.name || "";
    const savedPhone = String(draft.phone || "");
    const savedPhoneDigits = savedPhone.replace(/\D/g, "");
    phoneInput.value = savedPhoneDigits ? savedPhone : "+7";
    // У старых черновиков с точками выдачи сохраняем имя и телефон;
    // прежний адрес ПВЗ не превращаем в город отправки.
    receivingCity.value = typeof draft.city === "string" ? draft.city.slice(0, 120) : "";
    setReceivingMethod(draft.receivingMethod);
  } catch (error) {
    localStorage.removeItem(ORDER_DRAFT_KEY);
  }
}

setReceivingMethod("pickup");
restoreOrderDraft();

[nameInput, phoneInput, receivingCity].forEach((input) => {
  input.addEventListener("input", saveOrderDraft);
});

[receivingPickup, receivingShipping].forEach((choice) => {
  choice.addEventListener("change", () => {
    syncReceivingFields();
    saveOrderDraft();
  });
});

/* REMOVE ERROR */

nameInput.addEventListener("input", () => {
  const nameRegex = /^[A-Za-zА-Яа-яЁё\s-]+$/;

  if (nameRegex.test(nameInput.value.trim())) {
    clearCheckoutFieldError(nameInput);
  }
});

phoneInput.addEventListener("input", () => {
  const result = formatPhoneInput(phoneInput.value);
  phoneInput.value = result;

  const phoneRegex = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;

  if (phoneRegex.test(result)) {
    clearCheckoutFieldError(phoneInput);
  }
});

receivingCity.addEventListener("input", () => {
  if (getReceivingCity()) {
    clearCheckoutFieldError(receivingCity);
  }
});

document.getElementById("popupBack").onclick = closeProductPopup;

catalog.innerHTML = `

  <div class="skeleton"></div>
  <div class="skeleton"></div>
  <div class="skeleton"></div>
  <div class="skeleton"></div>

`;


window.BotanicalPerf?.mark("catalogRequestStartMs", performance.now());
loadCatalogData()
  .then(async (data) => {
    window.BotanicalPerf?.mark("catalogDataReadyMs", performance.now());
    const initialCatalogLoadSource = catalogLastLoadSource;

    if (isSeasonClosedResponse(data)) {
      showCatalogSeasonClosed();
      return;
    }

    const catalogProducts = getCatalogProductsFromResponse(data);

    if (!catalogProducts) {
      throw new Error("Сервер вернул некорректный каталог");
    }
    configureCatalogAvailabilityRefresh(data);
    configureCatalogFullRefresh(data);

    const initialSync = applyCatalogProducts(catalogProducts, { notify: true });

    if (initialSync.availableCount === 0) {
      showCatalogSeasonClosed();
      return;
    }

    if (initialCatalogLoadSource === "network") {
      catalogLastSuccessfulRefreshAt = Date.now();
    }
    if (initialCatalogLoadSource === "fresh-cache") catalogReady = true;

    const initialPhotoStart = performance.now();
    const initialPhotoPromise = waitForInitialProductImages(24, 8000);
    warmRemainingProductImages(); // Use preparation time as well as the open catalogue.
    const initialImages = await initialPhotoPromise;
    window.BotanicalPerf?.mark("initialPhotosMs", performance.now() - initialPhotoStart);
    window.BotanicalPerf?.mark("initialPhotosReadyAtMs", performance.now());
    window.BotanicalPerf?.mark("initialPhotosLoaded", initialImages.loaded);
    window.BotanicalPerf?.mark("initialPhotosTotal", initialImages.total);
    window.BotanicalPerf?.mark("initialPhotosTimedOut", initialImages.timedOut);

    if (document.querySelector(".header")?.classList.contains("season-closed")) {
      return;
    }

    if (!window.FlowerPrototype?.isOnline && (
      initialImages.timedOut ||
      initialImages.failed > 0 ||
      initialImages.loaded < initialImages.total
    )) {
      showCatalogConnectionError(
        "Проверьте интернет или выключите VPN.",
      );
      return;
    }

    const minPreparationDelay = Math.max(0, 650 - (performance.now() - (window.__botanicalPreparationStart ?? 0)));
    window.BotanicalPerf?.mark("artificialWaitMs", minPreparationDelay);
    if (minPreparationDelay) await new Promise(resolve => setTimeout(resolve, minPreparationDelay));
    if (document.querySelector(".header")?.classList.contains("season-closed")) return;
    updateCart();
    catalogReady = true;

    const loadingFlower = document.getElementById("loadingFlower");
    const loadingScreen = document.getElementById("loadingScreen");

    const finishPreparation = () => {
      window.BotanicalPerf?.mark("overlayClosedMs", performance.now());
      loadingScreen?.remove();
            resumePendingFlowerOrder(true);
      if (!loadingScreen) warmRemainingProductImages();
      // A startup event may already have applied fresh data while the overlay was visible.
      if (initialCatalogLoadSource === "fresh-cache" && !catalogLastSuccessfulRefreshAt) {
        // Reload during channel selection/activation: the initial cache can
        // predate the confirmed receipt. Only the exact validated pending one.
        let restoredReceipt=null;
        try{restoredReceipt=JSON.parse(localStorage.getItem(PENDING_SHEET_KEY)||'null');}catch{}
        if(ONLINE_ORDERS&&pendingSheetData&&restoredReceipt?.requestId===pendingSheetData.requestId&&
           restoredReceipt.orderId===pendingSheetData.orderId){
          queueCatalogRefreshAfterConfirmedOrder_(restoredReceipt.orderId,restoredReceipt.requestId,window.FlowerOrders.checkoutGeneration());
        }else void refreshCatalogInBackground();
      }
    };
    // Один PNG: дыхание через CSS, перелёт через transform без смены src.
    if (!loadingScreen) { finishPreparation(); return; }
    if (!loadingFlower || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      finishPreparation();
      return;
    }

    loadingFlower.classList.remove("is-breathing");

    setTimeout(() => {
      if (!loadingScreen.isConnected) return;
      const target = document.getElementById("logoFlower");
      const start = loadingFlower.getBoundingClientRect();
      const end = target?.getBoundingClientRect();
      if (!end || !start.width || !start.height || !end.width || !end.height) {
        finishPreparation();
        return;
      }

      const dx = end.left + end.width / 2 - (start.left + start.width / 2);
      const dy = end.top + end.height / 2 - (start.top + start.height / 2);
      const scale = Math.min(end.width / start.width, end.height / start.height);

      loadingScreen.classList.add("is-finishing");
      const loadingText = loadingScreen.querySelector(".loading-text");
      if (loadingText) {
        loadingText.style.opacity = "0";
        loadingText.style.transform = "translateY(6px)";
      }

      loadingFlower.style.transition = "transform 0.52s cubic-bezier(0.22,1,0.36,1)";
      loadingFlower.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale})`;

      setTimeout(finishPreparation, 580);
    }, 60); // Короткая пауза перед перелётом после подготовки.
  })
  .catch(() => {
    showCatalogConnectionError(
      "Каталог не загрузился. Проверьте интернет или VPN.",
    );
  });

// The ordinary and confirmed-receipt paths use the same validated product
// renderer, preserving filters, viewport and normal confirmed cart semantics.
function applyFullCatalogRefresh_(data,seasonClosed,receiptRefresh=false) {
  const keepReceiptChat=receiptRefresh&&catalogReceiptOrChatVisible_();
  if (isSeasonClosedResponse(data)) {
    catalogFullAppliedEpoch++;
    catalogLastSuccessfulRefreshAt = Date.now();
    catalogReady = false;
    writeCatalogCache(data);
    showCatalogSeasonClosed(false,keepReceiptChat);
    return null;
  }

  const nextProducts = getCatalogProductsFromResponse(data);
  if (!nextProducts) throw new Error("Сервер вернул некорректный каталог");
  configureCatalogAvailabilityRefresh(data);
  configureCatalogFullRefresh(data);

  const syncResult = applyCatalogProducts(nextProducts, {
    notify: !keepReceiptChat,
    preserveViewport: true,
  });

  catalogFullAppliedEpoch++;
  catalogLastSuccessfulRefreshAt = Date.now();
  writeCatalogCache(data);
  if (syncResult.availableCount === 0) {
    catalogReady = false;
    showCatalogSeasonClosed(false,keepReceiptChat);
    return null;
  }

  if (seasonClosed) showCatalogSeasonOpen();
  catalogReady = true;
  if (syncResult.catalogChanged && (warmRemainingProductImages.state || seasonClosed)) warmRemainingProductImages();
  return syncResult;
}

async function refreshCatalogInBackground({ minimumAge = 0 } = {}) {
  const seasonClosed = document
    .querySelector(".header")
    ?.classList.contains("season-closed");

  let ticket=catalogAfterOrderOutstanding_()?catalogAfterOrderRefresh:null;
  if(ticket&&!validCatalogAfterOrderRefresh_(ticket)){
    ticket.state='discarded';delete ticket.data;ticket=null;
  }
  if (document.hidden || orderSending) return null;
  if (!catalogReady && !seasonClosed) return null;
  if (window.FlowerPrototype?.isOnline && (catalogPopupPending || isDialogVisible(popup))) return null;

  if(ticket){
    // If a committed receipt arrives during an older full GET, the latter
    // must not stand in for a post-commit GET. Its finally drains this queue.
    if(catalogRefreshPromise)return catalogRefreshPromise;
    if(!catalogAfterOrderCanApply_())return null;
    if(ticket.state==='staged'){
      // An already authoritative closure is never reopened behind a chat.
      if(ticket.epoch!==catalogFullAppliedEpoch||Date.now()-ticket.receivedAt>CATALOG_CACHE_TTL){
        ticket.state='discarded';delete ticket.data;ticket=null;
      }else if(seasonClosed&&catalogReceiptOrChatVisible_()&&!isSeasonClosedResponse(ticket.data))return null;
      else{
        const data=ticket.data;delete ticket.data;ticket.state='done';
        try{
          const result=applyFullCatalogRefresh_(data,seasonClosed,true);
          catalogRefreshDeferredForChat=false;return result;
        }catch(error){ticket.state='failed';if(catalogReceiptOrChatVisible_())catalogRefreshDeferredForChat=true;console.warn("Фоновое обновление каталога не удалось",error);return null;}
      }
    }
  }

  if (!ticket && deferCatalogRefreshWhileChatOpen()) return null;

  const now = Date.now();
  if (!ticket && now - catalogLastSuccessfulRefreshAt < minimumAge) return null;
  if (catalogRefreshPromise) return catalogRefreshPromise;

  const receiptAtStart=catalogAfterOrderRefresh;
  const fullAtStart=catalogFullAppliedEpoch;
  if(ticket){ticket.state='fetching';ticket.epoch=fullAtStart;}
  catalogRefreshPromise = (async () => {
    // Cache only an applicable response; otherwise an earlier flight can
    // poison the startup cache after a confirmed order or season transition.
    const data = await loadCatalogData({ forceNetwork: true, cacheResult:false });
    if(receiptAtStart!==catalogAfterOrderRefresh||fullAtStart!==catalogFullAppliedEpoch)return null;
    const currentlyClosed=document.querySelector(".header")?.classList.contains("season-closed");
    if(ticket){
      if(!validCatalogAfterOrderRefresh_(ticket)){ticket.state='discarded';return null;}
      if(!catalogAfterOrderCanApply_()||(currentlyClosed&&catalogReceiptOrChatVisible_()&&!isSeasonClosedResponse(data))){
        ticket.state='staged';ticket.data=data;ticket.receivedAt=Date.now();return null;
      }
    }else{
      if (window.FlowerPrototype?.isOnline && (catalogPopupPending || isDialogVisible(popup))) return null;
      if (deferCatalogRefreshWhileChatOpen()) return null;
    }
    const result=applyFullCatalogRefresh_(data,currentlyClosed,Boolean(ticket));
    if(ticket){ticket.state='done';catalogRefreshDeferredForChat=false;}
    return result;
  })()
    .catch((error) => {
      if(ticket&&ticket===catalogAfterOrderRefresh){
        ticket.state='failed';
        if(catalogReceiptOrChatVisible_())catalogRefreshDeferredForChat=true;
      }
      console.warn("Фоновое обновление каталога не удалось", error);
      return null;
    })
    .finally(() => {
      if(ticket?.state==='fetching')ticket.state='discarded';
      catalogRefreshPromise = null;
      // Exactly one queued successor, not a network retry loop.
      if(receiptAtStart!==catalogAfterOrderRefresh&&catalogAfterOrderRefresh?.state==='queued')void refreshCatalogInBackground();
    });

  return catalogRefreshPromise;
}

scheduleCatalogFullRefresh();

scheduleCatalogAvailabilityRefresh();

document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;

  const chatModal =
    document.getElementById("orderChatModal");

  // Возврат из выбора фото / PDF в чат.
  // Каталог в этот момент обновлять не нужно.
  if (chatModal && !chatModal.hidden && !catalogAfterOrderOutstanding_()) {
    return;
  }

  void refreshCatalogInBackground({
    minimumAge: CATALOG_RESUME_REFRESH_AFTER
  });
});

window.addEventListener("pageshow", () => {
  void refreshCatalogInBackground({ minimumAge: CATALOG_RESUME_REFRESH_AFTER });
  resumePendingFlowerOrder(true);
});

window.addEventListener("online", () => {
  void refreshCatalogInBackground();
  resumePendingFlowerOrder(true);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) resumePendingFlowerOrder(true);
});

const searchInput = document.getElementById("searchInput");

const clearSearchBtn = document.getElementById("clearSearch");

const searchResultCount = document.getElementById("searchResultCount");
const catalogEmpty = document.getElementById("catalogEmpty");
const resetCatalogFilters = document.getElementById("resetCatalogFilters");


let searchFrame = 0;

/* Botanical Smart Search 1.0 — desktop quick entry from Tomato. */
function hasDesktopSearchQuery() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    Boolean(searchInput.value.trim());
}

function canUseDesktopCatalogSearch() {
  return catalogReady && !document.hidden && catalog.clientWidth > 0 &&
    !catalogPopupPending && document.body.style.overflow !== "hidden" &&
    !document.querySelector("dialog[open]") &&
    !document.querySelector(".header")?.classList.contains("season-closed") &&
    !document.getElementById("flowerCategoryMenu")?.open && !getTopVisibleDialog();
}

function matchingCatalogProducts(normalizedSearch) {
  const searchVariants = getSearchVariants(normalizedSearch);
  const numericMatch = normalizedSearch.match(/^(?:#|№)?(\d+)$/);
  if (!normalizedSearch && !window.FlowerUI?.hasSelection()) return products;
  return products.filter(product => {
    const matchesSearch = !normalizedSearch ? true : numericMatch
      ? String(product.id) === numericMatch[1]
      : searchVariants.some(variant => productSearchText(product).includes(variant));
    return matchesSearch && (!window.FlowerUI || window.FlowerUI.matchesProduct(product));
  });
}

function applyProductSearch() {
  searchFrame = 0;

  const normalizedSearch = normalizeSearchText(searchInput.value);

  clearSearchBtn.style.display = normalizedSearch ? "block" : "none";
  const selection = matchingCatalogProducts(normalizedSearch);
  const visibleCount = selection.length;
  const sameSelection = selection.length === catalogRenderedProducts.length &&
    selection.every((product, index) => product === catalogRenderedProducts[index]);
  if (!sameSelection) {
    resetCatalogTiles(selection);
  }

  const hasActiveSelection = Boolean(normalizedSearch || window.FlowerUI?.hasSelection());

  searchResultCount.textContent = hasActiveSelection
    ? "Найдено: " + formatVarietyCount(visibleCount)
    : "";
  searchResultCount.classList.toggle("visible", hasActiveSelection);
  catalogEmpty.hidden = !(hasActiveSelection && visibleCount === 0);
  catalog.setAttribute("aria-busy", "false");


  scheduleProductTitleFitting();
  if (warmRemainingProductImages.state) warmRemainingProductImages();
}

searchInput.addEventListener("input", () => {
  if (searchFrame) cancelAnimationFrame(searchFrame);
  searchFrame = requestAnimationFrame(applyProductSearch);
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.repeat || event.isComposing || event.keyCode === 229 ||
      !hasDesktopSearchQuery() || !canUseDesktopCatalogSearch()) return;
  event.preventDefault();

  // Flush pending input before counting. The virtualised DOM contains only
  // a window of the full results, so never count .product elements here.
  if (searchFrame) cancelAnimationFrame(searchFrame);
  applyProductSearch();
  if (catalogRenderedProducts.length !== 1) return;
  const product = catalogRenderedProducts[0];
  if (product.available !== true) return;
  const card = catalogCards.get(0);
  if (!card?.isConnected || String(card.dataset.productId) !== String(product.id) ||
      !card.getClientRects().length) return;
  const addButton = card.querySelector(".add-btn");
  if (addButton && !addButton.disabled) addButton.click();
});

function clearSearch() {
  searchInput.value = "";

  if (clearSearchBtn) {
    clearSearchBtn.style.display = "none";
  }

  applyProductSearch();
}

clearSearchBtn.addEventListener("click", () => {
  setTimeout(() => {
    clearSearch();
  }, 80);
});


resetCatalogFilters.addEventListener("click", () => {
  window.FlowerUI?.resetFilters();
  searchInput.value = "";
  clearSearchBtn.style.display = "none";
  applyProductSearch();
  searchInput.focus();
});
const backToTopBtn = document.getElementById("backToTopBtn");
let backToTopFrame = 0;

function updateBackToTopVisibility() {
  backToTopFrame = 0;
  backToTopBtn?.classList.toggle("visible", window.scrollY > 700);
  appendCatalogBatchIfNear();
}

window.addEventListener('scroll', () => {
  if (backToTopFrame) return;
  backToTopFrame = requestAnimationFrame(updateBackToTopVisibility);
}, { passive: true });

backToTopBtn?.addEventListener("click", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});

setTimeout(() => {
  if (document.querySelector(".header")?.classList.contains("season-closed")) {
    return;
  }

  const infoTag = document.getElementById("infoToggle");

  if (!infoTag || document.hidden || document.getElementById("flowerDataDialog")?.open ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = infoTag.getBoundingClientRect();
  if (!rect.width || rect.bottom <= 0 || rect.top >= window.innerHeight) return;

  infoTag.classList.add("info-tag-attention");
  setTimeout(() => infoTag.classList.remove("info-tag-attention"), 1250);
}, 6000);

const infoToggle = document.getElementById("infoToggle");

infoToggle.addEventListener("click", () => {
  infoToggle.classList.remove("info-tag-attention");
  window.FlowerUI.afterPanelPress(infoToggle, () => {
    if (!document.getElementById("flowerDataDialog").open) window.FlowerUI.openData(infoToggle);
  });
});

function showToast(text) {
  const toast = document.getElementById("toast");

  toast.textContent = text;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function getAddonEligibleOrders_() {
  return clientOrders.filter((order) => order && order.issued === false &&
    (!ONLINE_ORDERS || order.phoneAddon === true || window.FlowerOrders.proof(savedOrders.find(entry=>entry.orderId===order.orderId))));
}

function updateAddonOrderAvailability_() {
  const button = document.getElementById("addonOrderBtn");
  button.hidden = getAddonEligibleOrders_().length === 0;
  button.style.display = button.hidden ? "none" : "";
}

newOrderBtn.onclick = () => window.FlowerUI.afterPanelPress(newOrderBtn, () => {
  if(orderSending||!isDialogVisible(document.getElementById("clientModal")))return;
  selectedOrderId = null;
  selectedOrderColumn = null;
  orderMode = "normal";

  document.getElementById("clientModal").style.display = "none";

  document.getElementById("orderLabelModal").style.display = "flex";
  lockBody();

  document.getElementById("orderLabelTitle").textContent =
    "🌷 Новый заказ";
});

document.getElementById("closeOrderLabelModal").onclick = () => {
  document.getElementById("orderLabelModal").style.display = "none";
  document.getElementById("clientModal").style.display = "flex";
};

document.getElementById("createLabeledOrderBtn").onclick = () => {
  if(orderSending||!isDialogVisible(document.getElementById("orderLabelModal")))return;
  const choice=knownCheckoutChoice;
  knownCheckoutChoice=null;
  if(choice&&!knownCheckoutChoiceCurrent_(choice)){
    document.getElementById("orderLabelModal").style.display="none";
    document.getElementById("clientModal").style.display="none";
    resetCheckoutSubmitButton();
    showToast("Проверьте данные заказа и продолжите оформление.");
    return;
  }
  orderLabel = document.getElementById("orderLabelInput").value.trim();

  orderMode = "normal";
  selectedOrderId = null;
  selectedOrderColumn = null;

  document.getElementById("orderLabelModal").style.display = "none";

  submitOrder({knownChoice:choice});
};

document.getElementById("addonOrderBtn").onclick = () => {
  if(orderSending||!isDialogVisible(document.getElementById("clientModal")))return;
  if(knownCheckoutChoice){
    const choice=knownCheckoutChoice;
    knownCheckoutChoice=null;
    document.getElementById("clientModal").style.display="none";
    if(!knownCheckoutChoiceCurrent_(choice)){
      resetCheckoutSubmitButton();
      showToast("Проверьте данные заказа и продолжите оформление.");
      return;
    }
    void runCheckoutChoice_({forAddon:true});
    return;
  }
  startSelectedAddon_();
};
function startSelectedAddon_(){
  const eligibleOrders = getAddonEligibleOrders_();
  if (!eligibleOrders.length) {
    showToast("Нет заказов для дозаказа. Оформите новый заказ.");
    return;
  }
  orderMode = "addon";

  if (eligibleOrders.length === 1) {
    selectedOrderId = eligibleOrders[0].orderId || null;
    selectedOrderColumn = eligibleOrders[0].column || null;
    document.getElementById("clientModal").style.display = "none";

    submitOrder();

    return;
  }

  window.FlowerUI.afterPanelPress(document.getElementById("addonOrderBtn"), showOrderSelectModal);
}

function showOrderSelectModal() {
  document.getElementById("closeOrderSelectBtn").onclick = () => {
    vibrate(15);
    document.getElementById("orderSelectModal").style.display = "none";
    document.getElementById("clientModal").style.display = "flex";
  };

  const list = document.getElementById("orderSelectList");

  list.innerHTML = "";

  getAddonEligibleOrders_().forEach((order) => {
    const card = document.createElement("button");

    card.className = "order-select-card";
    card.type = "button";

    const parts = String(order.header || "").split("  ");

    const title = order.title || parts[3] || "Свой заказ";

    const label = order.label || "";

    const orderIdText = order.orderId
      ? " • " + order.orderId
      : "";

    card.innerHTML = `

      <div class="order-select-top">

        <div>${escapeHtml(title)}${escapeHtml(orderIdText)}</div>

        ${order.phoneAddon ? '' : `<div class="order-select-qty">${Number(order.totalQty)||0} шт.</div>`}

      </div>

      ${label ? `<div class="order-select-label">${escapeHtml(label)}</div>` : ""}

    `;

    card.onclick = () => {
      if (order.issued !== false) {
        showToast("Этот заказ уже выдан. Оформите новый заказ.");
        return;
      }
      selectedOrderColumn = order.column;
      selectedOrderId = order.orderId || null;

      document.getElementById("orderSelectModal").style.display = "none";

      document.getElementById("clientModal").style.display = "none";

      submitOrder();
    };

    list.appendChild(card);
  });

  document.getElementById("orderSelectModal").style.display = "flex";
  lockBody();
}

document.getElementById("cartBackBtn").onclick = () => closeCartToCatalog(true);

document.getElementById("checkoutBackBtn").onclick = () => {
  if (checkoutOpening || !isDialogVisible(checkoutModal) ||
      checkoutModal.classList.contains("flower-overlay-closing") || (orderSending&&!leaveReadOnlyCheckout())) return;
  knownCheckoutChoice=null;
  // The destination is another modal: swap synchronously, keep the body locked.
  cartBox.classList.remove("modal-open-heavy", "modal-open-medium");
  checkoutModal.style.display = "none";
  cartModal.style.display = "flex";
  lockBody();
};

let pendingSheetData = null;

try {
  const pendingSheet = localStorage.getItem(PENDING_SHEET_KEY);
  pendingSheetData = pendingSheet ? JSON.parse(pendingSheet) : null;
} catch (error) {
  localStorage.removeItem(PENDING_SHEET_KEY);
}

if (ONLINE_ORDERS && pendingSheetData) {
  // Восстанавливаем только незавершённую отправку уже сохранённого заказа.
  // Обновление страницы не отменяет обязательный выбор канала.
  const owner = savedOrders.find(order => order.orderId === pendingSheetData.orderId);
  const publicReceipt = validPhoneAddonReceipt_(pendingSheetData);
  if ((pendingSheetData.phoneAddon===true&&!publicReceipt) ||
      (!publicReceipt && (!window.FlowerOrders.proof(owner) || !owner.requestIds?.includes(pendingSheetData.requestId))) ||
      !Array.isArray(pendingSheetData.items)) {
    pendingSheetData = null;
    localStorage.removeItem(PENDING_SHEET_KEY);
  }
}

if (pendingSheetData) {
  const data = pendingSheetData;
  phoneAddonReceipt=validPhoneAddonReceipt_(data)?data:null;

  document.getElementById("sheetTitle").textContent = data.phoneAddon===true?"ДОЗАКАЗ "+data.orderId:data.title;
  lastOrderId = data.orderId || "";

  document.getElementById("sheetDate").textContent = data.date;

  const restoredOrderForPng = savedOrders.find(order => order.orderId === data.orderId);
  document.getElementById("sheetClient").innerHTML = data.phoneAddon === true
    ? sheetClientMarkup(data.clientFields.name,data.clientFields.phone,data.clientFields.pickup)
    : restoredOrderForPng ? sheetClientMarkup(restoredOrderForPng.name, restoredOrderForPng.phone, restoredOrderForPng.pickup)
    : data.client;
  document.getElementById("sheetOrderLabel").textContent = data.phoneAddon===true?"":data.orderLabel || "";
  document.getElementById("sheetSyncState").hidden = true;

  setSheetAddonSummary({
    isAddon: data.mode === "addon",
    addedTotal: Number.isFinite(Number(data.addedTotal))
      ? Number(data.addedTotal)
      : Number(String(data.total || "").replace(/\D/g, "")) || 0,
    orderTotal: data.phoneAddon === true ? null : data.orderTotal,
  });

  const receiptItems = Array.isArray(data.items) ? data.items : [];
  document.getElementById("sheetTotalItems").textContent =
    `${receiptItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)} шт.`;

  fillSheetItems(receiptItems);

  savedSheetMode = false;
  document.getElementById("savedSheetActions").hidden = true;
  document.querySelector(".sheet-message").style.display = "block";
  document.querySelector(".sheet-buttons").style.display = "flex";
  sheetModal.style.display = "flex";

  lockBody();

  document.getElementById("saveBtn").style.display = "flex";

  generatedFile = null;
  setPhoneAddonReceiptUI_(data.phoneAddon === true);
  const pngToken = ++sheetGenerationToken;
  createSheetPngFile({
    orderId: data.orderId || "order",
    cacheKey: data.phoneAddon===true?"phone-addon:"+data.requestId:getSavedOrderPngCacheKey(restoredOrderForPng) + "|receipt:" + data.requestId,
    token: pngToken,
  })
    .then((file) => {
      if (!file || pngToken !== sheetGenerationToken) return;
      generatedFile = file;
      window.onFlowerOrderPngReady_?.();
    })
    .catch((error) => {
      console.error("Не удалось подготовить сохраненную карточку", error);
      if (pngToken === sheetGenerationToken) {
        showToast("Карточку заказа не удалось подготовить");
      }
    });
}

function press(btn) {
  // The dialog may have closed before this click bubbled to document.
  if (btn.closest("#orderChatModal[hidden]")) return;
  btn.classList.remove("pressed");

  void btn.offsetWidth;

  btn.classList.add("pressed");

  setTimeout(() => {
    btn.classList.remove("pressed");
  }, 120);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");

  if (!btn) return;

  press(btn);
});
;

/* ========== 10. flower-pocketbase.js ========== */
/* Scoped subscriptions and the server-validated text route; order facts remain in Sheets. */
(() => {
  if (typeof window==='undefined') return;
  const origin='https://server-flower.duckdns.org';
  const season='flowers-2026-2027';
  function readOrderFacts(value,orderId) {
    const r=value?.record;
    if(!['create','update'].includes(value?.action)||!r||r.season_id!==season||
       r.order_id!==orderId||r.deleted!==false||typeof r.issued!=='boolean')return null;
    const revision=Date.parse(r.snapshot?.revision);
    const raw=typeof r.confirmed_at==='string'?r.confirmed_at.replace(' ','T'):'';
    const at=Number.isFinite(revision)?revision:
      Date.parse(raw&&(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)?raw:raw+'Z'));
    const {total_minor:total,prepayment_minor:prepaid,debt_minor:debt,item_count:items,variety_count:varieties}=r;
    if(!Number.isFinite(at)||![total,prepaid,debt,items,varieties].every(n=>Number.isSafeInteger(n)&&n>=0)||
       debt!==Math.max(0,total-prepaid))return null;
    const status=r.issued?'issued':prepaid>0?(debt>0?'debt':'paid'):'unpaid';
    if(r.status!==status)return null;
    return {at,total:total/100,prepayment:prepaid/100,debt:debt/100,items,varieties,status};
  }
  function readMessage(value,orderId) {
    const r=value?.record,p=r?.payload;
    if(!['create','update'].includes(value?.action)||!p||p.seasonId!==season||
       p.orderId!==orderId||typeof p.messageId!=='string'||!p.messageId||p.messageId!==r.message_key||
       !['client','seller','system'].includes(p.sender)||p.sender!==r.sender||
       !['text','attachment','order_card','payment_card','system'].includes(p.type)||p.type!==r.kind||
       typeof p.text!=='string'||!Number.isFinite(Date.parse(p.createdAt)))return null;
    return {...p,readByClient:r.read_by_client===true,readBySeller:r.read_by_seller===true};
  }
  function readPaymentOrderEvent(value,orderId) {
    const row=readMessage(value,orderId),p=row?.snapshot;
    if(!row||row.sender!=='system'||row.type!=='system'||p?.kind!=='payment_status'||
       p.orderId!==orderId||p.seasonId!==season||typeof p.issued!=='boolean'||
       !Number.isFinite(Date.parse(p.createdAt))||!Number.isFinite(Date.parse(p.revision)))return null;
    const amounts=[p.total,p.prepayment,p.debt].map(n=>Number.isFinite(n)?Math.round(n*100):NaN);
    if(![...amounts,p.itemCount,p.varietyCount].every(n=>Number.isSafeInteger(n)&&n>=0)||
       amounts[2]!==Math.max(0,amounts[0]-amounts[1]))return null;
    const status=p.issued?'issued':amounts[1]>0?(amounts[2]>0?'debt':'paid'):'unpaid';
    if(status!==p.status)return null;
    return {action:'update',record:{season_id:season,order_id:orderId,deleted:false,status,issued:p.issued,
      total_minor:amounts[0],prepayment_minor:amounts[1],debt_minor:amounts[2],item_count:p.itemCount,
      variety_count:p.varietyCount,confirmed_at:new Date(Math.max(Date.parse(row.createdAt),Date.parse(p.revision))).toISOString(),
      snapshot:{orderId,seasonId:season,createdAt:p.createdAt,revision:p.revision}}};
  }
  function readPaymentBundle(value,orderId){
    const record=value?.record,packet=record?.snapshot?.realtimePayment;
    if(!packet||!record||!['create','update'].includes(value?.action)||record.order_id!==orderId||record.season_id!==season)return null;
    const event={action:'create',record:packet},payment=readPaymentOrderEvent(event,orderId)?.record;
    if(!payment||payment.snapshot.createdAt!==record.snapshot.createdAt||
       !['status','issued','total_minor','prepayment_minor','debt_minor','item_count','variety_count'].every(key=>payment[key]===record[key]))return null;
    return event;
  }
  function confirmedText(value,orderId) {
    if(!value||value.seasonId!==season||value.orderId!==orderId||value.type!=='text'||
       !['client','seller'].includes(value.sender)||value.snapshot!=null||value.attachment!=null||
       typeof value.text!=='string'||!value.text||value.text.length>2000||
       typeof value.clientMessageId!=='string'||!/^[A-Za-z0-9._:-]{10,160}$/.test(value.clientMessageId)||
       typeof value.eventId!=='string'||!(value.sender==='client'?/^msg_[A-Za-z0-9_-]{32}$/:/^seller_[A-Za-z0-9_-]{32}$/).test(value.eventId)||
       value.messageId!==value.eventId+'_0'||!Number.isFinite(Date.parse(value.createdAt)))return null;
    return {seasonId:season,orderId,messageId:value.messageId,eventId:value.eventId,sender:value.sender,
      type:'text',text:value.text,createdAt:value.createdAt,clientMessageId:value.clientMessageId,
      snapshot:null,attachment:null,readByClient:value.readByClient===true,readBySeller:value.readBySeller===true};
  }
  function mergeMessages(rows,incoming) {
    const result=new Map((rows||[]).map(row=>[row.messageId,row]));
    for(const row of incoming) {
      const previous=result.get(row.messageId);
      result.set(row.messageId,{...previous,...row,
        createdAt:previous?.createdAt||row.createdAt,
        readByClient:previous?.readByClient===true||row.readByClient===true,
        readBySeller:previous?.readBySeller===true||row.readBySeller===true});
    }
    return [...result.values()].sort((a,b)=>Number.isSafeInteger(a.seq)&&Number.isSafeInteger(b.seq)?a.seq-b.seq:Date.parse(a.createdAt)-Date.parse(b.createdAt));
  }
  function connect({authorize,role,onEvent,onState}) {
    if(typeof window.EventSource!=='function')return ()=>{};
    const connectionHidden=()=>typeof document!=='undefined'&&document.hidden;
    const connectionOffline=()=>typeof navigator!=='undefined'&&navigator.onLine===false;
    const visibilityTarget=typeof document==='undefined'?null:document;
    let stopped=false,starting=false,source=null,session=null,timer=null,attempt=0,epoch=0,ready=false,readyAt=0,abort=null,quickRecoveryUsed=false;
    const state=value=>{if(ready!==value){ready=value;readyAt=value?Date.now():0;onState(value);}};
    const clear=()=>{
      epoch++;starting=false;
      clearTimeout(timer);timer=null;
      if(abort)abort.abort();abort=null;
      if(source)source.close();source=null;
      state(false);
    };
    const retry=(healthyDisconnect=false)=>{
      clear();
      if(!stopped&&!connectionHidden()&&!connectionOffline())timer=setTimeout(start,healthyDisconnect?250:Math.min(60000,15000*Math.pow(2,Math.min(attempt++,2))));
    };
    async function start(){
      if(stopped||starting||connectionHidden()||connectionOffline())return;
      starting=true;const current=++epoch;
      try{
        if(!session||session.until<=Date.now()+30000){
          const next=await authorize();
          if(stopped||current!==epoch)return;
          if(next?.success!==true||(next.chatAuthority==='pocketbase-v3'?next.role!=='client':next.role!==role)||next.apiBase!==origin||next.seasonId!==season||
             next.expiresIn!==900||typeof next.token!=='string'||!next.token||/\s/.test(next.token)||
             (role!=='seller'&&!/^[a-z0-9]{15}$/.test(next.chatAuthority==='pocketbase-v3'?next.threadRecordId:next.orderRecordId)))throw Error('realtime unavailable');
          const native=next.chatAuthority==='pocketbase-v3';
          session={token:next.token,id:native?next.threadRecordId:next.orderRecordId,until:native?next.until:Date.now()+840000,fastText:!native&&next.fastText===true,native,birth:next.orderBirth,orderId:next.orderId,modeEpoch:next.epoch};
        }
        if(stopped||current!==epoch||connectionHidden()||connectionOffline())return;
        const topics=session.native?['flower_chat3_threads/'+session.id]:role==='seller'?['flower_orders/*','flower_messages/*']:
          ['flower_orders/'+session.id,...(role==='chat'?['flower_messages/*']:[])];
        const stream=new window.EventSource(origin+'/api/realtime');
        source=stream;
        timer=setTimeout(()=>{if(current===epoch)retry();},12000);
        // Idle SSE connections close normally. Reconnect promptly once, but
        // keep backoff when a connection cannot become or stay healthy.
        stream.onerror=()=>{
          if(current!==epoch)return;
          if(ready&&Date.now()-readyAt>=30000)quickRecoveryUsed=false;
          const quick=ready&&!quickRecoveryUsed;
          if(quick)quickRecoveryUsed=true;
          retry(quick);
        };
        // A message can arrive after PocketBase accepts the subscription,
        // but before fetch resolves with 204. Hold that frame in this stream
        // only, and never apply it until the subscription is confirmed.
        let subscribing=false,earlyBytes=0;
        const early=[];
        const dispatch=(topic,raw)=>{
          if(stopped||current!==epoch||!ready)return;
          try{
            const value=JSON.parse(raw),record=value.record;
            if(session.native){if(!['create','update','delete'].includes(value.action)||record?.id!==session.id||record.season_id!==season||record.order_id!==session.orderId||record.birth!==session.birth||record.epoch!==session.modeEpoch)return;onEvent('native-thread',value);return;}
            const isOrder=topic.startsWith('flower_orders/');
            if(!['create','update','delete'].includes(value.action)||!record||
               (isOrder?record.season_id:record.payload?.seasonId)!==season)return;
            if(role!=='seller'&&(isOrder?record.id!==session.id:record.order!==session.id))return;
            onEvent(isOrder?'order':'message',value);
          }catch{}
        };
        for(const topic of topics)stream.addEventListener(topic,event=>{
          if(stopped||current!==epoch)return;
          if(ready){dispatch(topic,event.data);return;}
          if(!subscribing||typeof event.data!=='string'||early.length>=32||
             earlyBytes+event.data.length>262144)return;
          earlyBytes+=event.data.length;early.push([topic,event.data]);
        });
        stream.addEventListener('PB_CONNECT',async event=>{
          if(stopped||current!==epoch||!event.lastEventId||subscribing)return;
          subscribing=true;
          try{
            abort=new AbortController();
            const response=await fetch(origin+'/api/realtime',{
              method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
              headers:{Authorization:session.token,'Content-Type':'application/json'},
              body:JSON.stringify({clientId:event.lastEventId,subscriptions:topics}),signal:abort.signal,
            });
            if(stopped||current!==epoch)return;
            if(response.status!==204){if(response.status===401||response.status===403)session=null;throw Error('subscription unavailable');}
            clearTimeout(timer);abort=null;attempt=0;state(true);
            subscribing=false;
            for(const [topic,raw] of early.splice(0))dispatch(topic,raw);
            earlyBytes=0;
            timer=setTimeout(()=>{if(current===epoch){clear();void start();}},Math.max(1000,session.until-Date.now()));
          }catch{
            subscribing=false;early.length=0;earlyBytes=0;
            if(current===epoch)retry();
          }
        });
      }catch{if(current===epoch)retry();}
      finally{if(current===epoch)starting=false;}
    }
    const resumeConnection=()=>{
      if(connectionHidden()||connectionOffline()){
        if(!ready)clear(); // Keep an already authorized healthy stream alive.
      }else if(!stopped&&!source&&!starting){clear();void start();}
    };
    visibilityTarget?.addEventListener?.('visibilitychange',resumeConnection);
    window.addEventListener?.('online',resumeConnection);
    window.addEventListener?.('offline',resumeConnection);
    void start();
    const stop=()=>{stopped=true;clear();session=null;
      visibilityTarget?.removeEventListener?.('visibilitychange',resumeConnection);
      window.removeEventListener?.('online',resumeConnection);
      window.removeEventListener?.('offline',resumeConnection);
    };
    // A non-secret handle for the current confirmed state stream; never expose its token.
    stop.stateScope=()=>!stopped&&ready&&role==='state'&&!session?.native&&session?.until>Date.now()
      ?{epoch,recordId:session.id}:null;
    async function fastRequest(path,orderId,body) {
      if(stopped||!session?.fastText||session.until<=Date.now()||role==='state'||
         (path!=='send_text'&&!ready)||
         !/^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/.test(orderId))return null;
      const current=session,controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),2500);
      try{
        const response=await fetch(origin+'/api/flowers/'+path,{method:'POST',credentials:'omit',
          cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
          headers:{Authorization:current.token,'Content-Type':'application/json'},
          body:JSON.stringify({orderId,...body}),signal:controller.signal});
        if(stopped||session!==current)return null;
        const result=await response.json().catch(()=>null);
        if(result?.code==='MESSAGE_CONFLICT')throw Object.assign(Error('Message conflict'),{code:'MESSAGE_CONFLICT'});
        if(response.status===401||response.status===403||response.status===404||result?.code==='FAST_TEXT_UNAVAILABLE')current.fastText=false;
        return response.ok&&result?.success===true?result:null;
      }catch(error){if(error?.code==='MESSAGE_CONFLICT')throw error;return null;}
      finally{clearTimeout(timeout);}
    }
    stop.sendText=async(orderId,clientMessageId,text)=>{
      const result=await fastRequest('send_text',orderId,{clientMessageId,text});
      const message=confirmedText(result?.message,orderId);
      const expected=typeof text==='string'?text.replace(/\r\n/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim():'';
      if(!message||message.sender!==(role==='chat'?'client':'seller')||
         message.clientMessageId!==clientMessageId||message.text!==expected)return null;
      return {success:true,message,duplicate:result.duplicate===true};
    };
    stop.pendingTexts=async orderId=>{
      const result=await fastRequest('pending_text',orderId,{});
      return Array.isArray(result?.messages)?result.messages.map(row=>confirmedText(row,orderId)).filter(Boolean):[];
    };
    // SSE has no replay cursor. Recover the recent scoped texts on reopening,
    // including texts that have already been archived.
    stop.readScopedOrder=async orderId=>{
      if(stopped||role!=='chat'||!ready||!session||session.native||connectionHidden()||connectionOffline()||session.until<=Date.now())return null;
      const current=session,controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),2500);
      try{
        const fields='id,order_id,season_id,status,total_minor,prepayment_minor,debt_minor,item_count,variety_count,issued,chat_active,deleted,confirmed_at,snapshot';
        const response=await fetch(origin+'/api/collections/flower_orders/records/'+encodeURIComponent(current.id)+'?fields='+fields,
          {credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
           headers:{Authorization:current.token},signal:controller.signal});
        if(!response.ok||stopped||session!==current||!ready||connectionHidden())return null;
        const record=await response.json(),event={action:'update',record};
        return record?.id===current.id&&record.chat_active===true&&readOrderFacts(event,orderId)?event:null;
      }catch{return null;}finally{clearTimeout(timeout);}
    };
    stop.recentTexts=async orderId=>{
      if(stopped||role!=='chat'||!ready||!session||session.native||session.until<=Date.now()||
         !/^(?:#27\d{3,9}|F-\d{4}-\d{6,9})$/.test(orderId))return [];
      const current=session,controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),2500);
      try{
        const query=new URLSearchParams({filter:'order = "'+current.id+'" && kind = "text"',
          sort:'-sent_at',perPage:'30',skipTotal:'true',fields:'message_key,sender,kind,payload,read_by_client,read_by_seller'});
        const response=await fetch(origin+'/api/collections/flower_messages/records?'+query,{credentials:'omit',
          cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers:{Authorization:current.token},signal:controller.signal});
        if(!response.ok||stopped||session!==current)return [];
        const result=await response.json();
        if(stopped||session!==current||!Array.isArray(result?.items))return [];
        return result.items.slice(0,30).reverse().map(record=>readMessage({action:'create',record},orderId))
          .filter(row=>row?.type==='text');
      }catch{return [];}finally{clearTimeout(timeout);}
    };
    return stop;
  }
  window.FlowerPocketBase=Object.freeze({connect,readMessage,mergeMessages,readOrderFacts,readPaymentOrderEvent,readPaymentBundle});
})();
;

/* ========== 11. flower-chat.js ========== */
/* Только клиентский чат цветов. Ни MAX, ни чтение карточки не открывают переписку. */
(() => {
  'use strict';
  const api = window.FlowerOrders;
  if (!api?.isOnline) return;
  const $ = id => document.getElementById(id);
  function bindPanelButton(id, action) {
    const control = $(id);
    control.addEventListener('click', () => window.FlowerUI.afterPanelPress(control, action));
  }
  const money = value => Number(value || 0).toLocaleString('ru-RU') + ' ₽';
  const chatModal = $('orderChatModal'), shareModal = $('shareChannelModal');
  const restoreModal = $('restoreOrderModal'), messagesEl = $('orderChatMessages');
  const composer = $('orderChatComposer'), input = $('orderChatInput'), fileInput = $('orderChatFile');
  const send = $('sendOrderChatMessage'), attachButton = $('orderChatAttachButton');
  const allowedFiles = new Set(['image/jpeg','image/png','image/webp','application/pdf']);
  const STARTER_REPLY_MS=3000;
  const STARTER_CARD_GAP_MS=440;
  const PAYMENT_DETAILS_QUESTION='Здравствуйте! Можно узнать реквизиты для оплаты?';
  const CHAT_FALLBACK_INTERVAL = 15000;
  const cachedChats = new Map(), chatOutbox = new Map();
  const attachmentLoads=new Map();
  let attachmentNetwork=Promise.resolve(),attachmentViewerGeneration=0;
  const historyRequests = new Map();
  const ATTACHMENT_FILE_MAX = 1048576; // hard per-file limit, not a chat send gate
  const historyCacheKey = orderId => api.checkoutScopedKey('flowerOnlineChatHistoryV1:'+api.seasonId+':'+orderId);
  const readMessagesKey = orderId => api.checkoutScopedKey('flowerChatReadV1:'+api.seasonId+':'+orderId);
  const READ_MESSAGE_LIMIT=64;
  let summaryRequest = null, session = null, shareId = '', listSignature = '', detailSignature = '';
  let summaryFallbackFailures=0,summaryFallbackAfter=0;
  let chatPollTimer = null;
  const realtimeWatches=new Map(), realtimeDirty=new Set(), summaryDirty=new Set(), realtimePayments=new Map();
  // Message, preview and unread share the same order-scoped realtime facts.
  // Keep the read boundary separate from the Sheets order revision.
  const realtimeChats=new Map();
  const time=value=>Date.parse(value||'')||0;
  const messagePreview=row=>row.text||(row.type==='order_card'?'Карточка заказа':row.type==='payment_card'?'Реквизиты для оплаты':row.attachment?'Вложение':'');
  const isTechnicalCompanion=row=>row.sender==='system'&&['order_card','payment_card'].includes(row.type)&&
    typeof row.eventId==='string'&&row.snapshot?.notificationId===row.eventId+'_0'&&row.messageId!==row.snapshot.notificationId;
  function chatFacts(order){
    let state=realtimeChats.get(order.orderId);
    if(!state||state.token!==order.chatToken||state.birth!==order.createdAt){
      state={token:order.chatToken,birth:order.createdAt,readAt:0,serverReadAt:0,readIds:new Set(),rows:new Map()};
      mergeStoredChatRead(order.orderId,state);
      realtimeChats.set(order.orderId,state);
    }
    state.serverReadAt=Math.max(state.serverReadAt,time(order.clientReadAt)||0);
    state.readAt=Math.max(state.readAt,state.serverReadAt);
    return state;
  }
  function mergeStoredChatRead(id,state){
    try {
      const saved=JSON.parse(localStorage.getItem(readMessagesKey(id))||'null');
      if(saved?.token!==state.token||saved.birth!==state.birth)return;
      if(Array.isArray(saved.ids)){
        const ids=saved.ids.filter(id=>typeof id==='string').slice(-READ_MESSAGE_LIMIT);
        state.readIds=new Set([...ids,...state.readIds].slice(-READ_MESSAGE_LIMIT));
      }
      if(Number.isFinite(saved.serverReadAt)&&saved.serverReadAt>=0)state.serverReadAt=Math.max(state.serverReadAt,saved.serverReadAt);
      state.readAt=Math.max(state.readAt,state.serverReadAt);
    } catch {}
  }
  function persistChatRead(id,state){
    if(api.clientChatClosed())return;
    mergeStoredChatRead(id,state);
    try {
      localStorage.setItem(readMessagesKey(id),JSON.stringify({token:state.token,birth:state.birth,
        ids:[...state.readIds],serverReadAt:state.serverReadAt}));
    } catch {}
  }
  function rememberDisplayedMessages(current,rows){
    const order=getOrder(current.access.orderId);
    if(!order||order.chatToken!==current.access.chatToken||order.syncState==='unavailable')return;
    const state=chatFacts(order);
    const newIds=rows.filter(row=>row.sender!=='client'&&!row.provisional&&
      !isTechnicalCompanion(row)&&!state.readIds.has(row.messageId)).map(row=>row.messageId);
    if(!newIds.length)return;
    // Sheets can archive a message after it was shown and give it a later timestamp.
    const ids=[...state.readIds,...newIds].slice(-READ_MESSAGE_LIMIT);
    state.readIds=new Set(ids);
    persistChatRead(order.orderId,state);
    paintChatSummary();
  }
  function summaryView(order){
    if(api.nativeAuthority()||order.syncState==='unavailable')return order;
    const state=chatFacts(order);
    if(!state.readAt&&!state.readIds.size&&!state.rows.size)return order;
    const baseAt=time(order.lastAt),events=new Set(),rows=[...state.rows.values()];
    const baseIncomingAt=time(order.lastIncomingAt??order.lastAt);
    const lastIncoming=state.rows.get(order.lastIncomingMessageId);
    // A read boundary covers the summary. A late archive ID covers only its own event.
    const through=state.readAt>0&&baseIncomingAt<=state.readAt;
    const tailRead=state.readIds.has(order.lastIncomingMessageId)||lastIncoming?.locallyRead||lastIncoming?.readByClient;
    // The same payment can arrive in the order bundle, message SSE and summary.
    // Count each event once, including when its archive timestamp changes.
    const indexed=new Map();
    if(Array.isArray(order.unreadEvents)){
      for(const row of order.unreadEvents){
        if(Array.isArray(row)&&row.length===3&&time(row[2]))indexed.set(row[0],{id:row[1],at:row[2]});
      }
    }
    const count=Math.max(0,Number(order.unread)||0);
    let remaining=through?0:Math.max(0,count-(tailRead?1:0));
    if(indexed.size&&count&&!through){
      remaining=Math.max(0,count-indexed.size);
      for(const {id,at} of indexed.values()){
        const row=state.rows.get(id);
        if(time(at)>state.readAt&&!state.readIds.has(id)&&!row?.locallyRead&&!row?.readByClient)remaining++;
      }
    }
    const baseRead=through||(tailRead&&!remaining);
    let lastAt=order.lastAt,lastMessage=order.lastMessage;
    const baseTechnical=!baseRead&&order.unreadTechnical===true;
    let unreadTechnical=baseTechnical;
    for(const row of rows){
      // Cards and requisites are part of the same technical notification.
      // The leading text owns both the preview and the unread indicator.
      if(isTechnicalCompanion(row))continue;
      const at=time(row.createdAt);
      if(at>=time(lastAt)){lastAt=row.createdAt;lastMessage=messagePreview(row);}
      if(row.sender!=='client'&&!row.readByClient&&!row.locallyRead&&!state.readIds.has(row.messageId)&&at>state.readAt&&
        !indexed.has(row.eventId||row.messageId)&&row.messageId!==order.lastIncomingMessageId&&
        time(row.sourceAt||row.createdAt)>baseAt){
        if(row.sender==='system')unreadTechnical=true;
        events.add(row.eventId||row.messageId);
      }
    }
    return {...order,lastAt,lastMessage,unreadTechnical,
      unread:remaining+events.size};
  }
  function paintChatSummary(){
    renderSavedOrdersSummary();
    if(visible($('savedOrdersModal'))){
      const signature=savedChatListSignature();
      if(signature!==listSignature){listSignature=signature;renderSavedOrdersList();}
    }
  }
  function rememberRead(order){
    if(api.nativeAuthority())return; // Native watermark is advanced only by explicit displayed-message receipt.
    const state=chatFacts(order),summary=summaryView(order);
    state.readAt=Math.max(state.readAt,time(summary.lastAt));
    for(const row of state.rows.values())row.locallyRead=true;
    paintChatSummary();
  }
  function rememberMessage(order,message){
    const state=chatFacts(order),previous=state.rows.get(message.messageId);
    // Archive updates may carry a different timestamp for the same text.
    // Its position and read boundary must remain stable.
    state.rows.set(message.messageId,{...previous,...message,
      createdAt:previous?.createdAt||message.createdAt,
      sourceAt:message.createdAt,
      locallyRead:previous?.locallyRead===true,
      readByClient:previous?.readByClient===true||message.readByClient===true});
    if(session?.access.orderId===order.orderId&&session.active&&!session.warning&&!session.initialWaiting&&!document.hidden)
      rememberRead(order);
    else paintChatSummary();
  }
  let realtimeTimer=null;
  // Only a scoped, confirmed PocketBase payment is allowed to outlive a page
  // reload. Keep its revision independent of the full order composition.
  let paymentCacheKey=api.checkoutScopedKey('flower:payment-view:v1');
  window.addEventListener('flower-first-checkout-scope',()=>{paymentCacheKey=api.checkoutScopedKey('flower:payment-view:v1');});
  function persistedPayments(){
    try{
      const data=JSON.parse(localStorage.getItem(paymentCacheKey)||'{}');
      return data&&typeof data==='object'&&!Array.isArray(data)?data:{};
    }catch{return {};}
  }
  function samePaymentOwner(order,facts){
    return facts && facts.token===order.chatToken && facts.createdAt===order.createdAt &&
      Number.isFinite(facts.at) && ['unpaid','debt','paid','issued'].includes(facts.status) &&
      Number.isFinite(facts.debt) && facts.debt>=0 &&
      (facts.stateOrderShape===undefined||typeof facts.stateOrderShape==='string'&&
        stateComposition(order)===facts.stateOrderShape);
  }
  function currentPaymentFacts(order){
    const memory=realtimePayments.get(order.orderId);
    return samePaymentOwner(order,memory)?memory:undefined;
  }
  // Legacy tabs require raw.token. A state-only overlay must never be readable by
  // a client that cannot enforce its exact local item shape.
  function readStoredPayment(raw){
    if(raw?.stateOrderShape===undefined)return raw;
    if(raw.format!=='state-payment/1'||typeof raw.stateAccess!=='string'||raw.token!==undefined)return;
    const {stateAccess,format,...facts}=raw;return {...facts,token:stateAccess};
  }
  function storedPayment(facts){
    if(facts.stateOrderShape===undefined)return facts;
    const {token,...rest}=facts;return {...rest,format:'state-payment/1',stateAccess:token};
  }
  function restorePaymentFacts(order,cached){
    const memory=currentPaymentFacts(order),facts=readStoredPayment(cached[order.orderId]);
    if(samePaymentOwner(order,facts)&&(!memory||facts.at>memory.at))realtimePayments.set(order.orderId,facts);
  }
  function persistPaymentFacts(order,facts){
    if(api.clientCacheRetired())return;
    try{
      const previous=persistedPayments();
      const others=Object.fromEntries(savedOrders.filter(row=>row.orderId!==order.orderId)
        .map(row=>[row.orderId,previous[row.orderId]])
        .filter(([id,value])=>value&&typeof id==='string'));
      const raw=previous[order.orderId],old=readStoredPayment(raw);
      localStorage.setItem(paymentCacheKey,JSON.stringify({...others,[order.orderId]:
        samePaymentOwner(order,old)&&old.at>=facts.at?raw:storedPayment(facts)}));
    }catch{}
  }
  function paymentView(order) {
    const facts=currentPaymentFacts(order);
    if(!facts||facts.token!==order.chatToken||facts.createdAt!==order.createdAt||
       order.syncState==='unavailable'||!(facts.at>Date.parse(order.revision))||
       !Number.isFinite(facts.prepayment)||facts.prepayment<0||facts.total!==order.total||
       facts.debt!==Math.max(0,Math.round((facts.total-facts.prepayment)*100)/100)||
       facts.items!==order.totalItems||facts.varieties!==order.items?.length)return order;
    // Display only; a scoped payment event cannot replace the actual order.
    return {...order,status:facts.status,statusLabel:facts.label,
      prepayment:facts.prepayment,debt:facts.debt,syncState:'confirmed'};
  }
  const initialPaymentFacts=persistedPayments();
  savedOrders.forEach(order=>restorePaymentFacts(order,initialPaymentFacts));
  window.flowerPaymentView_=paymentView;
  window.addEventListener('storage',event=>{
    if(event.key!==paymentCacheKey)return;
    const cached=persistedPayments();
    savedOrders.forEach(order=>restorePaymentFacts(order,cached));
    if(session?.active){const order=getOrder(session.access.orderId);if(order)updateChatHeader(order);}
    if(visible($('savedOrdersModal')))renderSavedOrdersList();
    if(savedSheetMode&&visible(sheetModal)){const order=getOrder(lastOrderId);if(order)paintSavedOrderStatus_(order);}
  });
  function applyRealtimeSnapshot(owner,access,snapshot) {
    if(!owner||owner.chatToken!==access.chatToken||owner.syncState==='unavailable'||
       snapshot?.orderId!==owner.orderId||snapshot.seasonId!==api.seasonId||
       snapshot.createdAt!==owner.createdAt)return false;
    const at=Date.parse(snapshot.revision),floor=Date.parse(owner.revision);
    const overlay=currentPaymentFacts(owner);
    if(!(at>floor)||at<(overlay?.at||0))return false;
    const {total,prepayment,debt,status,issued}=snapshot;
    const amounts=[total,prepayment,debt].map(n=>Number.isFinite(n)?Math.round(n*100):NaN);
    if(!amounts.every(n=>Number.isSafeInteger(n)&&n>=0)||amounts[2]!==Math.max(0,amounts[0]-amounts[1])||
       status!==(issued?'issued':prepayment>0?(debt>0?'debt':'paid'):'unpaid')||
       (overlay?.at===at&&(overlay.status!==status||overlay.total!==total||
         overlay.prepayment!==prepayment||overlay.debt!==debt||
         overlay.items!==snapshot.itemCount||overlay.varieties!==snapshot.varietyCount)))return false;
    let next;
    try{next=api.mergeOrder(savedOrders,snapshot,{chatToken:access.chatToken});}catch{return false;}
    replaceOnlineSavedOrders(next,{persist:false});
    return true;
  }
  function applyRealtimePayment(id,access,event,acceptFull=true) {
    const owner=getOrder(id);
    if(!owner||owner.chatToken!==access.chatToken||owner.syncState==='unavailable')return;
    const parsed=window.FlowerPocketBase?.readOrderFacts?.(event,id);
    const snapshot=event?.record?.snapshot;
    if(!parsed||snapshot?.createdAt!==owner.createdAt)return;
    const facts=parsed;
    if(!(facts.at>Date.parse(owner.revision)))return false;
    // A scoped order record carries a full snapshot, not only payment facts.
    // Accept validated composition for every status, including a balance due.
    if(acceptFull&&Array.isArray(snapshot.items)&&snapshot.issued===event.record.issued&&
       snapshot.total===facts.total&&snapshot.prepayment===facts.prepayment&&snapshot.debt===facts.debt&&
       snapshot.itemCount===facts.items&&snapshot.varietyCount===facts.varieties&&snapshot.status===facts.status&&
       applyRealtimeSnapshot(owner,access,snapshot))return true;
    if(facts.at<=(currentPaymentFacts(owner)?.at||0)||
       facts.total!==owner.total||facts.items!==owner.totalItems||facts.varieties!==owner.items?.length)return false;
    return commitPaymentView(id,access,owner,facts);
  }
  function commitPaymentView(id,access,owner,facts,stateOrderShape=''){
    const previous=paymentView(owner);
    const label=facts.status==='paid'?'ОПЛАЧЕНО':facts.status==='issued'?'ВЫДАНО':
      facts.status==='debt'?'ТРЕБУЕТСЯ ДОПЛАТА '+money(facts.debt):'НЕ ОПЛАЧЕНО';
    const confirmed={...facts,token:access.chatToken,createdAt:owner.createdAt,label,
      ...(stateOrderShape?{stateOrderShape}:{})};
    realtimePayments.set(id,confirmed);persistPaymentFacts(owner,confirmed);
    if(previous.status===facts.status&&previous.statusLabel===label&&previous.prepayment===facts.prepayment&&previous.debt===facts.debt)return true;
    if(session?.access.orderId===id&&session.access.chatToken===access.chatToken)updateChatHeader(owner);
    if(visible($('savedOrdersModal')))renderSavedOrdersList();
    if(savedSheetMode&&lastOrderId===id&&visible(sheetModal))paintSavedOrderStatus_(owner);
    return true;
  }
  // Pay projections arrive only in an authorized full summary, never in the PB record.
  function stateComposition(order){
    if(!Array.isArray(order?.items)||order.items.some(i=>!i))return null;
    return JSON.stringify([order.total,order.issued,order.items.map(i=>[i.id,i.title,i.price,i.qty])]);
  }
  function stateMember(order){
    return JSON.stringify([order.name,api.receivingCity(order.pickup),order.orderLabel||'']);
  }
  function bindStatePayment(watch,start,entry,owner){
    const scope=watch.stop.stateScope?.(),p=entry.payProjection,o=entry.order;
    if(!scope||scope.epoch!==start.scope?.epoch||scope.recordId!==start.scope.recordId||
       watch.generation!==start.generation||watch.role!=='state'||!watch.ready||
       watch.access.chatToken!==owner?.chatToken||watch.birth!==owner.createdAt||
       owner.syncState!=='confirmed'||owner.chatActive||entry.summary?.isActive!==false||
       !p||p.v!==1||p.seasonId!==api.seasonId||p.orderId!==owner.orderId||
       o.orderId!==owner.orderId||o.seasonId!==api.seasonId||p.createdAt!==o.createdAt||
       p.createdAt!==owner.createdAt||p.baseRevision!==o.revision||o.revision!==owner.revision||
       o.status!==owner.status||o.prepayment!==owner.prepayment||o.debt!==owner.debt||
       !Array.isArray(o.items)||stateComposition(o)!==stateComposition(owner)||stateMember(o)!==stateMember(owner)||owner.issued!==false||
       !(owner.total>0)||owner.prepayment>owner.total||!Array.isArray(p.variants)||p.variants.length!==2)return;
    const total=Math.round(owner.total*100),variants=p.variants;
    if(new Set(variants.map(v=>v?.revision)).size!==2||new Set(variants.map(v=>v?.status)).size!==2||
       !variants.every(v=>v&&typeof v.revision==='string'&&/^v1:[A-Za-z0-9_-]{43}$/.test(v.revision)&&
         ['paid','unpaid'].includes(v.status)&&v.issued===false&&v.totalMinor===total&&
         v.prepaymentMinor===(v.status==='paid'?total:0)&&v.debtMinor===total-v.prepaymentMinor&&
         v.itemCount===owner.totalItems&&v.varietyCount===owner.items.length))return;
    watch.statePay={scope,token:owner.chatToken,birth:p.createdAt,baseAt:Date.parse(o.revision),
      composition:stateComposition(owner),member:stateMember(owner),variants:p.variants};
  }
  function acceptScopedStatePayment(watch,owner,event){
    const p=watch.statePay,r=event?.record,scope=watch.stop.stateScope?.();
    if(!p||!scope||watch.role!=='state'||!watch.ready||!owner||owner.chatActive||
       owner.syncState!=='confirmed'||watch.access.orderId!==owner.orderId||
       watch.access.chatToken!==owner.chatToken||p.token!==owner.chatToken||
       p.birth!==owner.createdAt||watch.birth!==p.birth||
       scope.epoch!==p.scope.epoch||scope.recordId!==p.scope.recordId||
       !r||r.id!==scope.recordId||r.snapshot!=null||r.issued!==false||owner.issued!==false||
       r.chat_active!==false||r.deleted!==false||stateComposition(owner)!==p.composition||stateMember(owner)!==p.member||
       !['paid','unpaid'].includes(r.status)||typeof r.revision!=='string'||
       !/^v1:[A-Za-z0-9_-]{43}$/.test(r.revision))return false;
    const facts=window.FlowerPocketBase.readOrderFacts(event,owner.orderId);
    if(!facts||!(facts.at>Math.max(p.baseAt,Date.parse(owner.revision),currentPaymentFacts(owner)?.at||0,watch.statePayAt||0))||
       facts.total<=0||facts.total!==owner.total||facts.items!==owner.totalItems||
       facts.varieties!==owner.items.length||
       (facts.status==='paid'?facts.prepayment!==facts.total:facts.prepayment!==0)||
       !p.variants.some(v=>v&&v.revision===r.revision&&v.status===r.status&&v.issued===false&&
         v.totalMinor===r.total_minor&&v.prepaymentMinor===r.prepayment_minor&&v.debtMinor===r.debt_minor&&
         v.itemCount===r.item_count&&v.varietyCount===r.variety_count))return false;
    watch.statePayAt=facts.at;
    // A newer identical visible state still fences an older in-flight Sheets result.
    // Persist only the verified payment and its local order shape, never a proof tag or lease.
    return commitPaymentView(owner.orderId,watch.access,owner,facts,p.composition);
  }
  function applyRealtimeMessage(id,event){
    const current=session,owner=getOrder(id),watch=realtimeWatches.get(id);
    const transport=window.FlowerPocketBase,message=transport?.readMessage(event,id);
    if(!owner||owner.syncState==='unavailable'||!owner.chatActive||!sameWatchOwner(watch,owner)||
       !message||Date.parse(message.createdAt)<Date.parse(owner.createdAt)-5000)return false;
    rememberMessage(owner,message);
    const priorCache=readCachedChat(watch.access);
    if(priorCache?.active){
      saveConfirmedHistory(watch.access,{summary:{isActive:true},messages:[message]});
    }
    if(!current||current.access.orderId!==id||!current.active||
       (!current.historyVerified&&!(watch?.role==='chat'&&watch.ready))||
       current.warning||currentRealtimeOrder(current)!==owner)return true;
    const before=current.initialHistory||[];
    const previous=before.find(row=>row.messageId===message.messageId);
    const rows=transport.mergeMessages(before,[chatFacts(owner).rows.get(message.messageId)]);
    // Text may already be durably accepted on the VPS and waiting for Sheets.
    // Structured facts come from Sheets. Paint either event without rereading.
    const sending=chatOutbox.get(id);
    const pendingAck=message.type==='text'&&sending?.inFlightMessageId===message.clientMessageId&&confirmedOutboxRow(message,readPendingChat(id),id);
    renderHistory(current,rows);
    if(pendingAck&&sending?.access.chatToken===current.access.chatToken&&
       sending.inFlightMessageId===message.clientMessageId){
      sending.inFlightMessageId=null;sending.sendAttempt=(sending.sendAttempt||0)+1;
      sending.busy=false;sending.retryDelay=0;chatOutbox.delete(id);
      current.pushWelcomeAfterSend=true;
      configureComposer(current);scheduleChatPolling(current);
      if(readPendingChat(id))queueChatDrain(current,0);
      void maybeShowChatPush(current);
    }
    if(current.historyVerified&&!priorCache?.active)saveConfirmedHistory(current.access,{summary:{isActive:true},messages:rows});
    refreshAttachmentHint(current);configureComposer(current);
    if(message.sender!=='client'&&!message.readByClient&&!previous){
      current.unread=Math.max(1,Number(current.unread)||0);
      if(current.historyVerified)void markChatRead(current);
    }
    return true;
  }
  function validRealtimeOwner(id){
    const owner=getOrder(id);
    return owner&&owner.syncState!=='unavailable'&&!api.clientChatClosed()&&api.proof(owner)?owner:null;
  }
  function sameWatchOwner(watch,owner){
    return Boolean(watch&&owner&&watch.scope===api.checkoutGeneration()&&watch.birth===owner.createdAt&&
      watch.access.orderId===owner.orderId&&watch.access.chatToken===owner.chatToken);
  }
  let summaryCovered=new Set();
  const summaryIdentity=order=>JSON.stringify([api.checkoutGeneration(),order.orderId,order.chatToken,order.createdAt]);
  function summaryCovers(order){return summaryRequest&&summaryCovered.has(summaryIdentity(order));}
  function currentRealtimeOrder(current=session){
    const owner=current&&validRealtimeOwner(current.access.orderId);
    return owner&&current.scope===api.checkoutGeneration()&&current.birth===owner.createdAt&&owner.chatToken===current.access.chatToken?owner:null;
  }
  function realtimeViewHeld(current){
    return current.loading||current.busy||current.reliableKey||current.receiptPending||current.detailsPending||current.startChoice||current.initialWaiting;
  }
  function hasRealtimeSignal(id){return realtimeDirty.has(id)||summaryDirty.has(id);}
  function canFlushHistory(current){
    const owner=currentRealtimeOrder(current);
    return Boolean(owner&&owner.chatActive&&current===session&&!current.warning&&!realtimeViewHeld(current)&&hasRealtimeSignal(owner.orderId));
  }
  function canFlushSummary(order,current=session){
    if(!hasRealtimeSignal(order.orderId))return false;
    if(currentRealtimeOrder(current)?.orderId!==order.orderId)return true;
    // During explicit activation neither a timer nor a summary can consume the pending history catch-up.
    return !realtimeViewHeld(current)&&(current.warning||!order.chatActive);
  }
  function consumeRealtimeSignals(id){realtimeDirty.delete(id);summaryDirty.delete(id);}
  function scheduleRealtimeFlush(){
    if(document.hidden||navigator.onLine===false||api.clientChatClosed()||realtimeTimer!==null)return;
    if(!canFlushHistory(session)&&(summaryRequest||!backgroundOrderWindow().some(order=>canFlushSummary(order))))return;
    realtimeTimer=setTimeout(flushRealtime,180);
  }
  function realtimeSignal(id){
    if(!validRealtimeOwner(id))return;
    realtimeDirty.add(id);
    const watch=realtimeWatches.get(id);
    if(watch){watch.synced=false;watch.summaryKnown=false;}
    scheduleRealtimeFlush();
  }
  function summarySignal(id){
    if(!validRealtimeOwner(id))return;
    summaryDirty.add(id);
    const watch=realtimeWatches.get(id);
    if(watch){watch.summaryKnown=false;if(session?.access.orderId===id&&!session.warning)watch.synced=false;}
    scheduleRealtimeFlush();
  }
  function sameRealtimeOrder(id,event){
    const owner=getOrder(id),record=event?.record,p=record?.snapshot;
    if(!owner||owner.syncState!=='confirmed'||!window.FlowerPocketBase?.readOrderFacts(event,id)||
       p?.orderId!==id||p.seasonId!==api.seasonId||p.createdAt!==owner.createdAt||
       typeof record.chat_active!=='boolean'||record.chat_active!==Boolean(owner.chatActive))return false;
    // PocketBase may update its order record when merely relaying a message.
    // Do not request Sheets again unless actual order facts changed.
    const itemKey=items=>Array.isArray(items)?JSON.stringify(items.map(x=>[String(x.id),x.title,x.price,x.qty])
      .sort((a,b)=>a[0].localeCompare(b[0]))):null;
    return p.name===owner.name&&api.receivingCity(p.pickup)===owner.pickup&&String(p.orderLabel||'')===String(owner.orderLabel||'')&&
      p.total===owner.total&&p.prepayment===owner.prepayment&&p.debt===owner.debt&&p.itemCount===owner.totalItems&&
      p.status===owner.status&&p.statusLabel===owner.statusLabel&&p.issued===owner.issued&&
      itemKey(p.items)!==null&&itemKey(p.items)===itemKey(owner.items);
  }
  function textEvent(message){
    return {action:'create',record:{message_key:message.messageId,sender:message.sender,kind:'text',
      payload:message,read_by_client:message.readByClient===true,read_by_seller:message.readBySeller===true}};
  }
  function pullPendingRealtimeText(current,reopen=false){
    if(api.nativeAuthority()||session!==current||!current.active||current.warning)return;
    const id=current.access.orderId,watch=realtimeWatches.get(id);
    if(!watch?.ready||watch.role!=='chat'||watch.access.chatToken!==current.access.chatToken)return;
    const recent=reopen&&typeof watch.stop.recentTexts==='function';
    if(recent?current.recentTextsPulled:!watch.stop.pendingTexts||watch.pendingTextsPulled)return;
    if(recent)current.recentTextsPulled=true;
    watch.pendingTextsPulled=true;
    const result=recent?watch.stop.recentTexts(id):watch.stop.pendingTexts(id);
    void result.then(rows=>{
      if(session!==current||realtimeWatches.get(id)!==watch)return;
      const seen=recent?new Set((current.initialHistory||[]).map(row=>row.messageId)):null;
      for(const row of rows)if(!seen?.has(row.messageId))applyRealtimeMessage(id,textEvent(row));
    }).catch(()=>{});
  }
  async function flushRealtime(){
    realtimeTimer=null;
    if(document.hidden||navigator.onLine===false||api.clientChatClosed())return;
    const current=session;
    // Realtime can only start a read. Never choose an activation action implicitly.
    // loadChat consumes dirty signals only when it actually starts a fresh read.
    if(canFlushHistory(current))void loadChat(current,'chat_history');
    if(!summaryRequest){
      const requested=backgroundOrderWindow().filter(order=>canFlushSummary(order,current)).map(order=>order.orderId);
      if(requested.length)void refreshSummaries(new Set(requested));
    }
    // No timer loop while loading, sending, hidden or waiting for the explicit
    // channel operation. The corresponding completion/visibility event wakes us.
  }
  function backgroundOrderWindow() {
    const focus=session?.access.orderId||(savedSheetMode&&visible(sheetModal)?lastOrderId:'');
    const focused=focus?getOrder(focus):null;
    const result=[], seen=new Set();
    for(const order of focused?[focused,...savedOrders]:savedOrders){
      if(seen.has(order.orderId)||order.syncState==='unavailable'||!api.proof(order))continue;
      seen.add(order.orderId);result.push(order);
      if(result.length>=SAVED_ORDER_SYNC_LIMIT)break;
    }
    return result;
  }
  function syncRealtimeWatches(){
    const transport=window.FlowerPocketBase;
    if(!transport)return;
    const wanted=new Map();
    for(const order of backgroundOrderWindow()){
      const access=api.proof(order);
      // Like the tomato catalog: visibility stops fallback polling, not an
      // already authorized realtime connection. No new subscriptions in a hidden tab.
      if(!api.clientChatClosed()&&access&&order.syncState!=='unavailable'&&(!document.hidden||realtimeWatches.has(access.orderId)))
        wanted.set(access.orderId,{access,birth:order.createdAt,scope:api.checkoutGeneration(),role:order.chatActive?'chat':'state'});
    }
    for(const [id,watch] of realtimeWatches){
      const next=wanted.get(id);
      const sameOwner=next&&next.scope===watch.scope&&next.birth===watch.birth&&next.access.chatToken===watch.access.chatToken;
      if(!sameOwner||next.role!==watch.role){
        realtimeWatches.delete(id);watch.stop();
        if(!sameOwner)consumeRealtimeSignals(id); // never carry a signal to another order birth/proof/generation
      }
    }
    for(const [id,entry] of wanted){
      if(realtimeWatches.has(id))continue;
      const watch={...entry,ready:false,synced:false,generation:0,pendingTextsPulled:false,stop:()=>{}};
      realtimeWatches.set(id,watch);
      watch.stop=transport.connect({
        role:entry.role,
        // Authorization may wait up to 15 seconds for the Sheets lock before it mints a session.
        authorize:()=>api.post('realtime_session',{...entry.access,mode:entry.role},{timeoutMs:35000}),
        onEvent:(kind,event)=>{
          const liveOwner=validRealtimeOwner(id);
          if(realtimeWatches.get(id)!==watch||!sameWatchOwner(watch,liveOwner))return;
          if(kind==='native-thread'){
            const record=event.record,snapshot=record.facts;
            if(record.birth!==entry.birth)return;
            const fields=[record.source_version,record.last_seq,record.read_client_seq,record.read_seller_seq];
            if(event.action!=='delete'&&record.closed===false&&typeof record.active==='boolean'&&fields.every(n=>Number.isSafeInteger(n)&&n>=0)){
              const previous=watch.nativeFrame;
              if(previous&&previous.active===record.active&&fields.every((n,i)=>n<=previous.fields[i]))return;
              watch.nativeFrame={active:record.active,fields};
            }
            if(snapshot?.orderId===id&&snapshot.createdAt===record.birth&&record.closed===false){try{applyRealtimeSnapshot(liveOwner,entry.access,snapshot);}catch{}}
            if(session?.access.orderId===id&&session.access.chatToken===entry.access.chatToken&&!session.warning)realtimeSignal(id);else summarySignal(id);return;
          }
          if(kind==='order'){
            const unchanged=sameRealtimeOrder(id,event);
            const order=getOrder(id);
            const previous=order&&paymentView(order);
            const applied=(entry.role==='state'&&acceptScopedStatePayment(watch,order,event))||
              applyRealtimePayment(id,entry.access,event,!unchanged);
            const bundle=transport.readPaymentBundle?.(event,id);
            const delivered=bundle&&entry.role==='chat'&&applyRealtimeMessage(id,bundle);
            const updated=getOrder(id), next=updated&&paymentView(updated);
            // An authenticated order frame can carry the status without the
            // message (e.g. the archive cursor already passed its row).
            // For an open chat use its existing history+summary reconciliation
            // instead of a summary-only read. Do not repeat history on duplicate frames.
            const paymentChanged=applied&&previous&&next&&
              (previous.status!==next.status||previous.prepayment!==next.prepayment);
            if(!delivered&&paymentChanged&&session?.access.orderId===id&&
               session.access.chatToken===entry.access.chatToken&&entry.role==='chat'&&!session.warning)
              realtimeSignal(id);
            else if(!unchanged)summarySignal(id);
            return;
          }
          if(kind==='message'){
            // The archive sends a canonical order_card with a manual edit.
            // Apply this independent projection if the order record was missed.
            const orderCard=entry.role==='chat'&&event?.record?.kind==='order_card'&&transport.readMessage(event,id);
            if(orderCard?.sender==='system'&&orderCard.type==='order_card'&&
               typeof orderCard.eventId==='string'&&orderCard.eventId&&
               orderCard.messageId.startsWith(orderCard.eventId+'_')&&
               orderCard.snapshot?.notificationId===orderCard.eventId+'_0'&&
               Date.parse(orderCard.snapshot?.revision)<=Date.parse(orderCard.createdAt)){
              applyRealtimeSnapshot(getOrder(id),entry.access,orderCard.snapshot);
            }
            const payment=transport.readPaymentOrderEvent?.(event,id);
            if(payment){
              applyRealtimePayment(id,entry.access,payment);
              const owner=getOrder(id),facts=transport.readOrderFacts(payment,id);
              // A valid payment may arrive before the full snapshot of an add-on.
              // Do not infer the order from the notice: reconcile it once on this event.
              if(owner?.syncState==='confirmed'&&owner.chatToken===entry.access.chatToken&&
                 facts&&payment.record.snapshot?.createdAt===owner.createdAt&&
                 facts.at>Math.max(Date.parse(owner.revision),currentPaymentFacts(owner)?.at||0)&&facts.at>(watch.paymentRefreshAt||0)&&
                 (facts.total!==owner.total||facts.items!==owner.totalItems||facts.varieties!==owner.items?.length)){
                watch.paymentRefreshAt=facts.at;
                realtimeSignal(id);
              }
            }
          }
          if(kind==='message'&&applyRealtimeMessage(id,event))return;
          realtimeSignal(id);
        },
        onState:ready=>{
          if(realtimeWatches.get(id)!==watch||!sameWatchOwner(watch,validRealtimeOwner(id)))return;
          watch.statePay=null;watch.ready=ready;watch.synced=false;watch.summaryKnown=false;watch.generation++;watch.pendingTextsPulled=false;watch.nativeFrame=null;
          if(ready)realtimeSignal(id);
          if(session?.access.orderId===id){
            if(!ready)session.pendingRealtimeWatch=null;
            if(ready)pullPendingRealtimeText(session);
            scheduleChatPolling(session);
          }
        },
      });
    }
  }
  const getOrder = id => savedOrders.find(order => order.orderId === id);
  const element = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };
  const button = (cls, text, handler) => {
    const node = element('button',cls,text);
    node.type='button';
    node.addEventListener('click',handler);
    return node;
  };
  function visible(node) { return node && !node.hidden && getComputedStyle(node).display !== 'none'; }
  function show(node,on) { node.hidden=!on;node.setAttribute('aria-hidden',String(!on)); }
  function errorText(error) {
    const message=String(error?.message||'').trim();
    if(api.isTemporaryReadFailure(error)||!message||/\b(?:load failed|failed to fetch|networkerror|request_timeout|http\s*[45]\d{2}|config)\b/i.test(message)||/^[A-Z][A-Z_0-9]+$/.test(message)){
      // Diagnostics contain no tokens, request bodies, phone numbers or message contents.
      console.warn('Flower chat: request failed',error?.code||'NETWORK_ERROR',Number(error?.httpStatus)||'');
      return navigator.onLine===false?'Нет соединения. Проверьте интернет и повторите.':'Не удалось получить подтверждение. Попробуйте ещё раз.';
    }
    return message;
  }
  function assertSuccess(result) {
    if (result?.success !== true) throw Object.assign(new Error(result?.message || result?.error || 'Сервер не подтвердил действие.'), {code:result?.code});
    return result;
  }
  function belongs(result, access) {
    assertSuccess(result);
    if (result.seasonId !== api.seasonId || result.order?.orderId !== access.orderId ||
        result.summary?.orderId !== access.orderId) throw new Error('Ответ не относится к выбранному заказу.');
    return result;
  }
  function validatedChatRows(messages,access) {
    if (!Array.isArray(messages)) throw new Error('Не получена история чата.');
    const unique=new Map();
    for (const message of messages) {
      if (message?.orderId!==access.orderId || message.seasonId!==api.seasonId ||
          typeof message.messageId!=='string') throw new Error('Ответ содержит неподтверждённое сообщение.');
      unique.set(message.messageId,message);
    }
    return [...unique.values()];
  }
  function rememberCachedChat(access,cached) {
    cachedChats.delete(access.orderId);cachedChats.set(access.orderId,cached);
    while(cachedChats.size>SAVED_ORDER_SYNC_LIMIT){
      const oldest=[...cachedChats.keys()].find(id=>id!==session?.access.orderId);
      if(oldest===undefined)break;
      cachedChats.delete(oldest);
    }
  }
  function forgetChatHistory(access) {
    cachedChats.delete(access.orderId);
    realtimeChats.delete(access.orderId);
    forgetAttachmentCache(access);
    try {
      removeSavedChatCache(historyCacheKey(access.orderId));
      localStorage.removeItem(readMessagesKey(access.orderId));
    } catch {}
  }
  function readCachedChat(access) {
    if(api.clientChatClosed())return null;
    try {
      const cached=cachedChats.get(access.orderId)||JSON.parse(localStorage.getItem(historyCacheKey(access.orderId))||'null');
      if (!cached || cached.orderId!==access.orderId || cached.seasonId!==api.seasonId ||
          cached.chatToken!==access.chatToken || typeof cached.active!=='boolean'||(api.nativeAuthority()&&(cached.chatAuthority!=='pocketbase-v3'||!cached.chatEpoch||(api.nativeEpoch(access)&&cached.chatEpoch!==api.nativeEpoch(access))))) return null;
      validatedChatRows(cached.messages,access);
      cachedChats.set(access.orderId,cached);
      return cached;
    } catch { return null; }
  }
  function historyCursor(cached) {
    if(!cached?.active||typeof cached.cursor!=='string')return null;
    return cached.cursor===''||cached.messages.some(row=>row.messageId===cached.cursor)?cached.cursor:null;
  }
  function historyPayload(access,cached=readCachedChat(access)) {
    // A peer removed the intent: require a fresh full history, not a local cache or key disappearance.
    const base=session?.peerGate&&session.access.orderId===access.orderId&&session.access.chatToken===access.chatToken?null:historyCursor(cached);
    return {base,body:base?{...access,afterMessageId:base,...(cached?.chatEpoch?{chatEpoch:cached.chatEpoch}:{})}:access};
  }
  function healthyChatWatch(access) {
    const watch=realtimeWatches.get(access.orderId);
    return watch?.ready&&watch.role==='chat'&&watch.access.chatToken===access.chatToken&&sameWatchOwner(watch,validRealtimeOwner(access.orderId))?watch:null;
  }
  function chatCacheReady(access,cached) {
    return Boolean(cached?.active&&healthyChatWatch(access)?.synced&&!hasRealtimeSignal(access.orderId));
  }
  function refreshAttachmentHint(current) {
    const owner=getOrder(current.access.orderId);
    const rows=current.initialHistory||[];
    const sizes=rows.filter(row=>row.attachment).map(row=>Number(row.attachment.sizeBytes));
    const used=sizes.reduce((sum,size)=>sum+(Number.isFinite(size)&&size>0?size:0),0);
    const cached=current.historyVerified||readCachedChat(current.access)?.active;
    const observed=Number.isFinite(owner?.attachmentBytes)?owner.attachmentBytes:
      Number.isFinite(owner?.attachmentRemainingBytes)?ATTACHMENT_FILE_MAX-owner.attachmentRemainingBytes:null;
    current.usedBytes=observed===null&&!cached?null:Math.max(0,used,observed??0);
  }
  function saveConfirmedHistory(access,result) {
    if(api.clientChatClosed())return;
    const owner=getOrder(access.orderId);
    if (!owner || owner.chatToken!==access.chatToken || owner.syncState==='unavailable') return;
    const active=result.summary.isActive===true;
    const rows=validatedChatRows(result.messages,access);
    const previous=active?readCachedChat(access):null;
    // Never move the catch-up cursor on SSE alone: newer events may arrive
    // before missing or not-yet-archived rows. Only an authoritative response
    // can advance it. Ignore late responses whose base was already advanced.
    let cursor=active?historyCursor(previous):null;
    if(active&&['full','delta'].includes(result.messagesMode)){
      const next=typeof result.historyCursor==='string'?result.historyCursor:null;
      if(next!==null&&(cursor===null||cursor===result._historyBase||cursor===next||
         (result._serverRows||result.messages).some(row=>row.messageId===cursor)))cursor=next;
    }
    const cached={...access,seasonId:api.seasonId,active,cursor,chatAuthority:api.nativeAuthority()?'pocketbase-v3':'legacy',chatEpoch:api.nativeAuthority()?(result.epoch||previous?.chatEpoch||api.nativeEpoch(access)):'',
      messages:active&&window.FlowerPocketBase
        ?window.FlowerPocketBase.mergeMessages(previous?.active?previous.messages:[],rows):rows};
    rememberCachedChat(access,cached);
    try {
      const value=JSON.stringify(cached),key=historyCacheKey(access.orderId);
      // Cache-only LRU; the full history and access proofs are not evicted here.
      if(value.length<=250000)writeSavedChatCache(key,value);
      else removeSavedChatCache(key);
    } catch {}
  }
  function historyRequestKey(access){return JSON.stringify([api.checkoutGeneration(),access.orderId,access.chatToken,getOrder(access.orderId)?.createdAt]);}
  function fetchChatHistory(access) {
    const key=historyRequestKey(access);
    if(historyRequests.has(key))return historyRequests.get(key);
    const {base,body}=historyPayload(access);
    const request=api.post('chat_history',body).then(result=>({...result,_historyBase:base}));
    historyRequests.set(key,request);
    const release=()=>{if(historyRequests.get(key)===request)historyRequests.delete(key);};
    void request.then(release,release);
    return request;
  }
  // Durable, origin-local delivery of an explicitly chosen channel. Never derive an
  // activation from chatActive, a receipt alone, restoring an order, or opening history.
  const intentPrefix='flowerChannelIntentV1:', intentFlights=new Map(), intentTimers=new Map();
  const intentMax=3;
  const intentKey=j=>api.checkoutScopedKey(intentPrefix+[j.orderId,j.birth,j.kind,j.receiptId||'-'].map(encodeURIComponent).join('|'));
  const readIntent=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
  const intentOwner=j=>{const o=getOrder(j.orderId);return o&&o.createdAt===j.birth&&o.chatToken===j.proof&&o.syncState!=='unavailable'&&api.proof(o)?o:null;};
  function validIntent(k,j){
    return j?.v===1&&j.scope===api.checkoutGeneration()&&j.season===api.seasonId&&api.isOrderId(j.orderId)&&api.isToken(j.proof)&&
      ['explicit','details','max'].includes(j.kind)&&Number.isFinite(Date.parse(j.birth))&&intentKey(j)===k&&
      typeof j.id==='string'&&/^[a-f0-9-]{36}$/i.test(j.id)&&Number.isInteger(j.attempts)&&j.attempts>=0&&j.attempts<=intentMax&&
      (j.reconnectUsed===undefined||typeof j.reconnectUsed==='boolean')&&Number.isFinite(j.after)&&j.after>=0&&(!j.addon||(j.kind==='explicit'&&j.addon.requestId===j.receiptId&&Array.isArray(j.addon.items)&&j.addon.items.length))&&
      (j.kind!=='explicit'||(typeof j.receiptId==='string'&&/^[a-f0-9-]{36}$/i.test(j.receiptId)));
  }
  function persistIntent(k,j){
    const raw=JSON.stringify(j);localStorage.setItem(k,raw);
    if(localStorage.getItem(k)!==raw)throw new Error('Не удалось сохранить выбранное действие.');
  }
  // A receipt, cached channel or active flag alone never authorizes activation.
  function pendingChannel(owner,kind,receiptId=''){
    if(!owner)return null;
    const k=intentKey({orderId:owner.orderId,birth:owner.createdAt,kind,receiptId});
    const j=readIntent(k);
    return validIntent(k,j)&&intentOwner(j)===owner?{k,j}:null;
  }
  function pendingReceiptChannel(owner){
    const r=readIntent(PENDING_SHEET_KEY);
    if(!r||!owner||r.orderId!==owner.orderId||(!owner.requestIds?.includes(r.requestId)&&!validPhoneAddonReceipt_(r,owner.orderId)))return null;
    return pendingChannel(owner,'explicit',r.requestId);
  }
  function armIntent(owner,kind,current=null){
    if(api.clientChatClosed()||!api.proof(owner)||owner.syncState==='unavailable')throw new Error('Заказ недоступен.');
    const receiptId=kind==='explicit'?current?.receiptRequestId||'':'';
    if(kind==='explicit'){
      const receipt=readIntent(PENDING_SHEET_KEY);
      if(!receiptId||receipt?.requestId!==receiptId||receipt.orderId!==owner.orderId||current.receiptKey!==PENDING_SHEET_KEY||
        (!validPhoneAddonReceipt_(receipt,owner.orderId)&&!owner.requestIds?.includes(receiptId)))throw new Error('Не подтверждена квитанция этого заказа.');
    }
    const j={v:1,scope:api.checkoutGeneration(),season:api.seasonId,orderId:owner.orderId,birth:owner.createdAt,proof:owner.chatToken,
      kind,receiptId,id:api.requestId(),startedAt:Date.now(),addon:current?.addonReceipt||null,hour:new Date().getHours(),attempts:0,after:0,terminal:false};
    const k=intentKey(j),old=readIntent(k);
    if(old){if(!validIntent(k,old)||!intentOwner(old))throw new Error('Не подтверждено сохранённое действие.');return k;}
    if(!validIntent(k,j))throw new Error('Не подтверждено выбранное действие.');
    persistIntent(k,j);return k;
  }
  function retireMatchingReceipt(j){
    if(j.kind!=='explicit')return;
    const r=readIntent(PENDING_SHEET_KEY);
    if(r?.requestId!==j.receiptId||r.orderId!==j.orderId)return;
    localStorage.removeItem(PENDING_SHEET_KEY);
    if(!savedSheetMode&&lastOrderId===j.orderId&&(visible(sheetModal)||session?.receiptRequestId===j.receiptId))finishReceipt(false);
  }
  function intentError(k,j,message,temporary){
    const c=session;
    if(!c||c.reliableKey!==k)return;
    if(temporary&&j.attempts<intentMax){showChatError('');return;}
    // The persisted operation survives. A failed view must not block ordinary history or another question.
    c.backGateUntil=0;c.reliableKey='';c.reliableId='';clearStarterIntro(c,true);c.waitingForHistory=false;c.detailsPending=false;
    configureComposer(c);$('orderChatLoading').hidden=true;scheduleChatPolling(c);
    showChatError(message,temporary?()=>requestReliableActivation(c,j.kind==='details'?'chat_payment_details':'chat_activate',true):null);
  }
  function reconcileOtherView(k){
    const c=session;
    if(!c||c.reliableKey!==k||readIntent(k))return;
    // Another tab may already have retired the intent. Never write just because its key disappeared.
    c.reliableKey='';c.peerGate=true;c.detailsPending=false;c.receiptPending=false;c.historyVerified=false;
    clearStarterIntro(c,true);if(!document.hidden)void loadChat(c,'chat_history');
  }
  window.addEventListener('storage',e=>{
    if(e.key?.startsWith(intentPrefix)&&e.newValue===null&&!intentFlights.has(e.key))reconcileOtherView(e.key);
  });
  function scheduleIntent(k,ms,manual=false,returning=false){
    clearTimeout(intentTimers.get(k));intentTimers.delete(k);
    if(document.hidden||navigator.onLine===false)return;
    intentTimers.set(k,setTimeout(()=>{intentTimers.delete(k);kickIntent(k,manual,returning);},Math.max(ms,50)));
  }
  function kickIntent(k,manual=false,returning=false){
    if(intentFlights.has(k))return intentFlights.get(k);
    const run=Promise.resolve().then(async()=>{
      let j=readIntent(k);
      if(!j){reconcileOtherView(k);return;}
      if(!validIntent(k,j)||api.clientChatClosed()||!intentOwner(j))return;
      if(navigator.onLine===false||document.hidden)return;
      // One durable reconciliation reserve after an ambiguous last attempt. A new
      // document or an actual online transition may use it, ordinary focus/polling may not.
      const reserve=returning===true&&!j.terminal&&!j.reconnectUsed&&j.attempts>=intentMax;
      if(j.terminal||(!manual&&!reserve&&j.attempts>=intentMax)){intentError(k,j,'Действие не подтверждено. Заказ сохранён.',!j.terminal);return;}
      if(Date.now()<j.after){scheduleIntent(k,j.after-Date.now(),manual,returning);return;}
      if(reserve)j={...j,reconnectUsed:true};
      // A new document retries the exact same server purpose/receipt, never a new order_submit.
      // The short stored lease handles two tabs; final uniqueness is enforced by the server journal.
      j={...j,startedAt:Number.isFinite(j.startedAt)?j.startedAt:Date.now(),attempts:Math.min(intentMax,j.attempts+1),after:Date.now()+1800};persistIntent(k,j);
      const access={orderId:j.orderId,chatToken:j.proof};let result;
      try{
        if(j.kind==='max'){
          result=assertSuccess(await api.post('order_contact_channel',{...access,orderBirth:j.birth,checkoutGeneration:j.scope,contactChannel:'max'}));
          if(result.seasonId!==j.season||result.orderId!==j.orderId||result.orderBirth!==j.birth||result.checkoutGeneration!==j.scope||result.contactChannel!=='max')throw new Error('Сервер не подтвердил выбор MAX.');
        }else{
          const action=j.kind==='details'?'chat_payment_details':'chat_activate';
          result=belongs(await api.post(action,{...access,orderBirth:j.birth,checkoutGeneration:j.scope,operationId:j.id,greetingHour:j.hour,...(j.addon?{addonReceipt:j.addon}:{})}),access);
          if(result.operationId!==j.id||result.checkoutGeneration!==j.scope||result.orderBirth!==j.birth||result.order.createdAt!==j.birth||result.summary.isActive!==true||result.messagesMode!=='full'||(j.addon&&(result.addonDelivered!==true||result.addonRequestId!==j.receiptId)))throw new Error('Не получено подтверждение активации.');
          validatedChatRows(result.messages,access);
        }
        if(!validIntent(k,j)||!intentOwner(j)||api.clientChatClosed())return;
        const pending=readIntent(k);
        if(pending?.id!==j.id){
          // Our exact HTTP receipt still belongs to this view, but a peer already cleared the durable intent.
          const c=session;
          if(!pending&&j.kind!=='max'&&c?.reliableKey===k&&c.reliableId===j.id){c.reliableKey='';await acceptHistory(c,result,j.addon?'addon':j.kind);if(session===c)scheduleChatPolling(c);}
          return;
        }
        if(j.kind==='max'){
          replaceOnlineSavedOrders(savedOrders.map(o=>o===intentOwner(j)?{...o,contactChannel:'max',contactChannelSynced:true}:o));
        }else{
          updateOrder(access,result);
          saveConfirmedHistory(access,{...result,_serverRows:result.messages}); // Do not mark unread rows read in a detached window.
          retireMatchingReceipt(j); // No UI ownership required; exact match only.
        }
        localStorage.removeItem(k);
      }catch(e){
        const latest=readIntent(k);if(latest?.id!==j.id){reconcileOtherView(k);return;}
        const transient=e?.httpStatus!=null?[408,425,429,500,502,503,504].includes(e.httpStatus):api.isTemporaryReadFailure(e);
        const failure={...latest,after:transient?Date.now()+(latest.attempts===1?1500:5000):0,terminal:!transient||latest.terminal};
        persistIntent(k,failure);if(transient&&!failure.terminal&&failure.attempts<intentMax)scheduleIntent(k,failure.after-Date.now());
        if(j.kind==='max'&&(!transient||failure.attempts>=intentMax))showToast('MAX выбран на этом устройстве. Сервер не подтвердил сохранение.');
        intentError(k,failure,errorText(e),transient);return;
      }
      // Presentation/read acknowledgement is strictly after commit, and only for the current view.
      const c=session;if(j.kind!=='max'&&c?.access.orderId===j.orderId&&c.access.chatToken===j.proof&&
        (c.reliableKey===k||(!c.reliableKey&&j.kind==='explicit'&&c.receiptPending&&c.receiptRequestId===j.receiptId))){
        c.reliableKey='';await acceptHistory(c,result,j.addon?'addon':j.kind);if(session===c)scheduleChatPolling(c);
      }else if(j.kind!=='max'&&c?.access.orderId===j.orderId&&!c.warning&&!c.reliableKey&&!document.hidden){
        void loadChat(c,'chat_history');
      }
    }).catch(e=>{if(session?.reliableKey===k){session.backGateUntil=0;showChatError(errorText(e));}}).finally(()=>intentFlights.delete(k));
    intentFlights.set(k,run);return run;
  }
  function requestReliableActivation(c,action,manual=false){
    try{
      const kind=action==='chat_payment_details'?'details':'explicit',o=getOrder(c.access.orderId);
      if(session!==c||!o||o.chatToken!==c.access.chatToken||(!c.receiptPending&&kind==='explicit')||c.warning)return;
      const k=c.reliableKey||armIntent(o,kind,c),j=readIntent(k);if(!validIntent(k,j)||j.kind!==kind)return;
      if(!c.reliableKey){c.reliableKey=k;c.reliableId=j.id;c.historyEpoch++;}
      if(!c.backGateUntil&&!j.terminal){
        // Fixed UI escape deadline only; it never completes/cancels/restarts an operation.
        const now=Date.now();c.backGateUntil=Math.min(now,Number.isFinite(j.startedAt)?j.startedAt:now)+45000;
      }
      if(kind==='explicit'&&c.receiptPending&&c.receiptRequestId===j.receiptId&&lastOrderId===j.orderId&&!savedSheetMode){
        sheetModal.style.display='none'; // Keep the exact durable receipt until verified delivery.
      }
      const flight=kickIntent(k,manual); // Dispatch is not owned by rendering or a typing timer.
      c.greetingHour=j.hour;
      if(kind==='details'){c.detailsPending=true;showPaymentDetailsPreview(c);}else if(c.addonReceipt)showAddonPreview(c,o);else showInitialPreview(c,o);
      configureComposer(c);return flight;
    }catch(e){c.backGateUntil=0;c.detailsPending=false;showChatError(errorText(e));configureComposer(c);}
  }
  window.confirmFlowerMaxChoice_=choice=>{
    const o=getOrder(choice.orderId);
    if(!o||o.createdAt!==choice.birth||!api.proof(o)||o.syncState==='unavailable'||o.chatActive)return;
    try{
      const k=armIntent(o,'max');
      replaceOnlineSavedOrders(savedOrders.map(x=>x===o?{...x,contactChannel:'max'}:x));
      void kickIntent(k,true);
    }catch{showToast('Не удалось сохранить выбранный способ связи.');}
  };
  let intentResumeInProgress=false;
  async function resumeChannelIntents(returning=false){
    if(intentResumeInProgress||document.hidden||navigator.onLine===false||api.clientChatClosed())return;
    intentResumeInProgress=true;
    try{
      // Do not batch-write all historical choices on startup. Replay explicit pending operations serially.
      for(const k of Object.keys(localStorage))if(k.startsWith(intentPrefix)){
        if(document.hidden||navigator.onLine===false)break;
        const j=readIntent(k);if(validIntent(k,j)&&intentOwner(j))await kickIntent(k,false,returning===true);
      }
    }catch{/* No storage: never invent a channel choice. */}
    finally{intentResumeInProgress=false;}
  }

  function stopChatPolling() {
    if(chatPollTimer!==null)clearTimeout(chatPollTimer);
    chatPollTimer=null;
  }
  function scheduleChatPolling(current) {
    if(session!==current)return;
    stopChatPolling();
    scheduleRealtimeFlush(); // wake held signals when a read, send or explicit activation finishes
    const owner=currentRealtimeOrder(current);
    if(document.hidden||current.warning||current.startChoice&&!current.detailsPending||current.loading||current.busy||current.reliableKey||current.initialWaiting||
       !owner||owner.chatToken!==current.access.chatToken||owner.syncState==='unavailable')return;
    // A verified, healthy realtime chat needs no periodic history request.
    // Pending activation / failed reconciliation must still recover even if SSE is ready.
    if(current.historyVerified&&healthyChatWatch(current.access)?.synced&&
       !current.receiptPending&&!current.pollFailures&&!hasRealtimeSignal(current.access.orderId))return;
    let delay=CHAT_FALLBACK_INTERVAL;
    if(current.receiptPending||current.detailsPending)return; // Scoped intent owns mutation retries.
    chatPollTimer=setTimeout(()=>{
      chatPollTimer=null;
      if(session===current&&!realtimeViewHeld(current))void loadChat(current,'chat_history');
    },delay);
  }
  function noteChatActivity() {
    const current=session;
    if(!current||current.warning||current.startChoice||document.hidden)return;
    current.lastActivityAt=Date.now();
    if(chatPollTimer===null)scheduleChatPolling(current);
  }
  function updateChatHeader(order) {
    if (!order) return;
    $('orderChatTitle').textContent='Чат по заказу '+order.orderId;
    $('orderChatCustomer').textContent=order.name||'';
    const status=$('orderChatStatus'),payment=paymentView(order);
    // Keep the compact chat-only badge; the saved order and payment facts
    // retain their original authoritative labels and amounts.
    const debt=payment===order?order.debt:realtimePayments.get(order.orderId)?.debt;
    status.textContent=payment.status==='debt'&&payment.syncState!=='unavailable'
      ? 'ДОПЛАТА '+money(debt) : api.statusText(payment);
    status.dataset.status=payment.syncState!=='unavailable'&&payment.statusLabel?payment.status:'unknown';
    status.hidden=!status.textContent;
  }
  function orderSignature(order) {
    return JSON.stringify(order && [order.orderId,order.name,order.orderLabel,order.pickup,order.phone,order.items,
      order.total,order.prepayment,order.debt,order.status,order.statusLabel,order.syncState]);
  }
  function savedChatListSignature(){
    return JSON.stringify(savedOrders.map(order=>{
      const summary=summaryView(order),payment=paymentView(order);
      return [order.orderId,order.name,order.dateLabel,order.createdAt,order.total,order.syncState,
        payment.status,payment.statusLabel,payment.debt,payment.prepayment,payment.syncState,
        summary.unread,summary.chatActive,summary.lastMessage,summary.lastAt];
    }));
  }
  window.flowerSavedOrderListKey_=()=>String(api.clientChatClosed())+':'+savedChatListSignature();
  let focusedSavedCard='';
  window.onFlowerSavedOrderCardShown_=order=>{
    detailSignature=orderSignature(order);
    if(focusedSavedCard===order.orderId)return;
    focusedSavedCard=order.orderId;
    syncRealtimeWatches();
    if(order.syncState==='stale'||!realtimeWatches.get(order.orderId)?.summaryKnown)summarySignal(order.orderId);
  };
  window.onFlowerSavedOrderCardHidden_=returningToChat=>{
    focusedSavedCard='';
    if(!returningToChat)syncRealtimeWatches();
  };
  function updateOrder(access,result,extra={}) {
    belongs(result,access);
    const owner=getOrder(access.orderId);
    if (!owner || owner.chatToken!==access.chatToken) return;
    replaceOnlineSavedOrders(api.mergeOrder(savedOrders,result.order,{chatToken:access.chatToken,summary:result.summary,...extra}));
  }
  function replaceReconciledOrders(next) {
    const removed=savedOrders.filter(order=>!next.some(remaining=>remaining.orderId===order.orderId));
    const removedIds=new Set(removed.map(order=>order.orderId));
    const wasOpenChat=Boolean(session&&removedIds.has(session.access.orderId));
    const wasOpenSheet=visible(sheetModal)&&removedIds.has(lastOrderId);
    replaceOnlineSavedOrders(next);
    if(!removed.length)return;
    for (const order of removed) {
      forgetChatHistory(order);
      try { localStorage.removeItem(pendingKey(order.orderId)); } catch {}
    }
    try {
      const receipt=JSON.parse(localStorage.getItem(PENDING_SHEET_KEY)||'null');
      if(receipt&&removedIds.has(receipt.orderId))localStorage.removeItem(PENDING_SHEET_KEY);
    } catch {}
    if(wasOpenSheet) {
      window.returnToOrderChatId_='';
      if(savedSheetMode)closeSavedOrderCard();
      else finishReceipt();
      showToast('Заказ удалён из таблицы.');
    } else if(wasOpenChat) {
      openSavedOrders();
      showToast('Заказ удалён из таблицы.');
    }
  }
  function forgetConfirmedDeletedOrder(expected) {
    if(!expected||getOrder(expected.orderId)!==expected)return false;
    replaceReconciledOrders(savedOrders.filter(order=>order!==expected));
    return true;
  }
  function clearDeniedChat(current) {
    if(session!==current)return;
    closeChatPushPrompt();
    releaseAttachmentViews(current);
    stopChatPolling();
    current.historyEpoch++;
    forgetChatHistory(current.access);
    current.active=false;current.canCompose=false;current.historyVerified=false;current.firstChatDraft=false;current.startChoice=false;current.detailsPending=false;
    current.hasHistory=false;current.renderedChat=null;
    clearStarterIntro(current);
    current.initialHistory=null;
    messagesEl.replaceChildren();$('orderChatLoading').hidden=true;
    configureComposer(current);
    showChatError('Доступ к заказу не подтверждён.');
  }
  function rejectChatAccess(current,expected) {
    const owner=getOrder(current.access.orderId);
    if(owner===expected&&owner?.chatToken===current.access.chatToken){
      try {
        replaceOnlineSavedOrders(savedOrders.map(order=>order===owner?{...order,syncState:'unavailable'}:order));
        return;
      } catch { /* Даже если хранилище недоступно, сам чат закрываем для отправки. */ }
    }
    clearDeniedChat(current);
  }
  function updateTools() {
    const pending=Boolean(readPendingOrderRequest());
    $('retryPendingOrderBtn').hidden=!pending;
    $('flowerRetryOrderBtn').hidden=!pending;
    $('flowerRestoreOrderBtn').hidden=api.clientChatClosed();
  }
  window.onFlowerOrdersUpdated_=() => {
    updateTools();
    const cached=persistedPayments();
    savedOrders.forEach(order=>restorePaymentFacts(order,cached));
    for (const [id,facts] of realtimePayments) {
      const owner=getOrder(id);
      if(!owner||owner.chatToken!==facts.token||owner.createdAt!==facts.createdAt||
         owner.syncState==='unavailable'||Date.parse(owner.revision)>=facts.at)realtimePayments.delete(id);
    }
    syncRealtimeWatches();
    if (session) {
      const order=getOrder(session.access.orderId);
      if (order?.chatToken===session.access.chatToken) {
        updateChatHeader(order);
        if (order.syncState==='unavailable') {
          clearDeniedChat(session);
        } else if(order.syncState==='confirmed'&&!session.historyVerified&&chatPollTimer===null) {
          scheduleChatPolling(session);
        }
      } else {
        forgetChatHistory(session.access);closeChat(false);
      }
    }
    for (const [id,cached] of cachedChats) {
      const owner=getOrder(id);
      if(!owner||owner.chatToken!==cached.chatToken||owner.syncState==='unavailable')forgetChatHistory(cached);
    }
    for(const [id,state] of realtimeChats){
      const owner=getOrder(id);
      if(!owner||owner.chatToken!==state.token||owner.createdAt!==state.birth||owner.syncState==='unavailable')realtimeChats.delete(id);
    }
    renderSavedOrdersSummary();
    if (visible($('savedOrdersModal'))) {
      const signature=savedChatListSignature();
      if (signature!==listSignature) { listSignature=signature;renderSavedOrdersList(); }
    }
    if (savedSheetMode && visible(sheetModal)) {
      const order=getOrder(lastOrderId), signature=orderSignature(order);
      if (order && signature!==detailSignature) {
        detailSignature=signature;
        openSavedOrderCard(order);
      }
    }
  };
  window.getReadChatMessages_=()=>savedOrders.flatMap(order=>
    [...chatFacts(order).readIds].slice(-32).map(id=>order.orderId+':'+id));
  window.getAccountedChatMessages_=()=>savedOrders.flatMap(order=>{
    const rows=[...chatFacts(order).rows.values()].filter(row=>row.sender!=='client').slice(-32);
    return [order.lastIncomingMessageId,...rows.map(row=>row.messageId)].filter(Boolean)
      .map(id=>order.orderId+':'+id);
  });
  window.getOrderChatUnreadTotal_=() => api.clientChatClosed()?0:savedOrders.reduce((total,order)=>total+
    (order.syncState==='confirmed' ? Math.max(0,Number(summaryView(order).unread)||0) : 0),0);
  window.flowerOpticalIncomingSnapshot_=()=>{
    const snapshot=new Map();
    for(const order of savedOrders){
      let at=time(order.lastIncomingAt),messageId=order.lastIncomingMessageId||'';
      const state=realtimeChats.get(order.orderId);
      if(state&&state.token===order.chatToken&&state.birth===order.createdAt){
        for(const row of state.rows.values()){
          if(row.sender==='client'||row.readByClient||row.locallyRead||state.readIds.has(row.messageId)||
             time(row.createdAt)<=state.readAt||isTechnicalCompanion(row))continue;
          const incoming=time(row.createdAt);
          if(incoming>at||(incoming===at&&!messageId)){at=incoming;messageId=row.messageId;}
        }
      }
      snapshot.set(order.orderId,{birth:order.createdAt,at,messageId,
        confirmed:order.syncState==='confirmed',unread:Math.max(0,Number(summaryView(order).unread)||0)});
    }
    return snapshot;
  };
  async function refreshSummaries(ids=null) {
    if (summaryRequest || document.hidden || navigator.onLine===false || !savedOrders.length || api.clientChatClosed()) return summaryRequest;
    const requested=backgroundOrderWindow().filter(order=>!ids||ids.has(order.orderId));
    if (!requested.length) return;
    for(const order of requested)if(canFlushSummary(order))consumeRealtimeSignals(order.orderId);
    summaryCovered=new Set(requested.map(summaryIdentity));
    const watchesAtStart=new Map(requested.map(order=>{
      const watch=realtimeWatches.get(order.orderId),scope=watch?.stop.stateScope?.();
      return [order.orderId,{watch,generation:watch?.generation,scope}];
    }));
    summaryRequest=(async()=>{
      try {
        const orders=api.proofs(requested).map(access=>watchesAtStart.get(access.orderId)?.scope
          ?{...access,paymentProjectionVersion:1}:access);
        const result=await api.post('chat_summaries',{orders});
        summaryFallbackFailures=0;summaryFallbackAfter=0;
        replaceReconciledOrders(api.reconcileSummaries(savedOrders,requested,result));
        for(const entry of result.summaries||[]){
          const id=entry.order?.orderId,start=watchesAtStart.get(id),watch=start?.watch;
          if(watch?.ready&&realtimeWatches.get(id)===watch&&watch.generation===start.generation&&!summaryDirty.has(id)){
            watch.summaryKnown=true;
            if(start.scope){
              watch.statePay=null;
              if(!result.summaryFailures.some(f=>f?.orderId===id)&&
                 result.summaries.filter(e=>e?.order?.orderId===id).length===1)
                bindStatePayment(watch,start,entry,getOrder(id));
            }
          }
        }
      } catch (error) {
        for(const order of requested){const watch=realtimeWatches.get(order.orderId);if(watch)watch.summaryKnown=false;}
        summaryFallbackFailures++;summaryFallbackAfter=Date.now()+Math.min(120000,30000*2**Math.min(summaryFallbackFailures-1,2));
        if(api.isTemporaryReadFailure(error))return;
        // Недоступный сервер не подтверждает прежний статус. Другие и более
        // свежие локальные записи при этом не меняются.
        const next=savedOrders.map(order=>requested.includes(order)&&order.syncState==='confirmed'
          ? {...order,syncState:'stale'}:order);
        if (next.some((order,i)=>order!==savedOrders[i])) {
          try { replaceOnlineSavedOrders(next); } catch { /* Сохранённые ключи оставляем. */ }
        }
      }
    })();
    try { await summaryRequest; } finally { summaryRequest=null;summaryCovered.clear();scheduleRealtimeFlush(); }
  }
  window.refreshChatSummaries_=refreshSummaries;
  window.flowerChatSummariesFresh_=()=>backgroundOrderWindow().every(order=>{
    const watch=realtimeWatches.get(order.orderId);
    return watch?.ready&&watch.summaryKnown&&!summaryDirty.has(order.orderId)&&!realtimeDirty.has(order.orderId);
  });
  window.appendSavedOrderChatControls_=(card,order)=>{
    if (!api.proof(order)) return;
    order=summaryView(order);
    if (order.syncState !== 'unavailable'&&!api.clientChatClosed()) {
      const link=button('saved-order-chat-link','',()=>void openChat(order.orderId,true));
      const icon=element('span','saved-order-chat-icon');
      const img=element('img');img.src='./flower/chat-icon.svg';img.alt='';icon.append(img);
      const copy=element('span','saved-order-chat-copy');
      const preview=order.lastMessage==='Оплата'?'Реквизиты для оплаты':order.lastMessage;
      copy.append(element('strong','',order.chatActive?'Чат по заказу '+order.orderId:'Написать продавцу'),
        element('small','',order.chatActive?(preview||'История переписки'):'Задать вопрос по заказу'));
      const meta=element('span','saved-order-chat-meta');
      meta.append(element('span','saved-order-chat-time',order.chatActive?dateTime(order.lastAt):''));
      if (order.syncState==='confirmed' && order.unread>0)
        meta.append(element('span','saved-order-chat-unread',order.unread));
      link.append(icon,copy,meta);
      link.append(element('span','saved-order-chat-chevron','›'));
      card.append(link);
    }
    const view=button('flower-card-link','Посмотреть карточку',()=>openSavedOrderFromList(view,order.orderId));
    card.append(view);
  };
  let shareTarget=null;
  function canChooseDisplayedChannel(){
    const id=shareId,target=shareTarget,o=getOrder(id),r=readIntent(PENDING_SHEET_KEY);
    if(!target||target.id!==id||lastOrderId!==id||savedSheetMode||target.generation!==api.checkoutGeneration()||
       target.token!==sheetGenerationToken||target.birth!==o?.createdAt||target.proof!==o?.chatToken||
       (target.receiptId&&(r?.orderId!==id||r.requestId!==target.receiptId))){closeShare();return false;}
    if(pendingReceiptChannel(o)){closeShare();void openChat(id,false,true);return false;}
    return true;
  }
  function closeShare() {
    show(shareModal,false);shareId='';shareTarget=null;
    if (!visible(sheetModal)) unlockBody();
  }
  window.openOrderShareChooser_=orderId=>{
    const order=getOrder(orderId);
    const publicReceipt=currentPhoneAddonReceipt_(orderId);
    if(pendingReceiptChannel(order)){void openChat(orderId,false,true);return;}
    if (!api.proof(order)&&!publicReceipt) return showToast('Заказ ещё не подтверждён.');
    if (order?.syncState==='unavailable') return showToast('Заказ больше не доступен.');
    shareId=orderId;
    const r=readIntent(PENDING_SHEET_KEY);
    shareTarget={id:orderId,receiptId:r?.orderId===orderId?r.requestId:'',generation:api.checkoutGeneration(),
      token:sheetGenerationToken,birth:order?.createdAt,proof:order?.chatToken};
    $('shareChannelTitle').textContent=publicReceipt?'Куда отправить дозаказ?':'Куда отправить заказ?';
    $('chooseInternalChat').querySelector('small').textContent=publicReceipt&&!api.proof(order)
      ?'Сначала подтвердите доступ к заказу. Затем откроется чат.'
      :'Откроется чат по заказу с продавцом прямо в каталоге';
    $('chooseInternalChat').disabled=Boolean(publicReceipt&&api.clientChatClosed());
    $('shareChannelError').hidden=true;
    $('chooseMaxChannel').disabled=!generatedFile;
    show(shareModal,true);lockBody();
  };
  window.onFlowerOrderPngReady_=()=>{ if (!shareModal.hidden) $('chooseMaxChannel').disabled=!generatedFile; };
  $('closeShareChannel').addEventListener('click',closeShare);
  shareModal.addEventListener('click',event=>{if(event.target===shareModal)closeShare();});
  $('chooseMaxChannel').addEventListener('click',()=>{
    if(!canChooseDisplayedChannel())return;
    const selected=getOrder(shareId),publicReceipt=currentPhoneAddonReceipt_(shareId);
    if (!generatedFile || (!api.proof(selected)&&!publicReceipt)) return;
    if (selected?.syncState==='unavailable') return showToast('Заказ больше не доступен.');
    // Capturing the exact owner now prevents a late share from marking a newer receipt.
    closeShare();
    if(api.proof(selected))window.confirmFlowerMaxChoice_?.({orderId:selected.orderId,birth:selected.createdAt});
    void shareOrderCardToMax_();
  });
  function finishReceipt(clearStored=true) {
    closeShare();
    try { if(clearStored)localStorage.removeItem(PENDING_SHEET_KEY); } catch { /* Подтверждённый заказ всё равно сохранён. */ }
    lastAddonReceiptForChat=null;phoneAddonReceipt=null;
    if(phoneAddonReceiptVisible)setPhoneAddonReceiptUI_(false);
    ++sheetGenerationToken;generatedFile=null;
    sheetModal.style.display='none';
    if (visible(chatModal)) lockBody();else unlockBody();
    restoreCatalogAfterChat();renderSavedOrdersSummary();
  }
  window.finishFlowerSharedReceipt_=()=>finishReceipt(false); // own receipt removed before native share; never remove a newer receipt
  $('chooseInternalChat').addEventListener('click',()=>{
    if(!canChooseDisplayedChannel())return;
    const id=shareId,publicReceipt=currentPhoneAddonReceipt_(id);
    if (!id) return;
    closeShare();
    if(publicReceipt&&!api.proof(getOrder(id))){
      // Explicitly requested access restoration via the existing ordinary
      // credential check. No token/order/previous history from phone lookup.
      openRestore(publicReceipt);return;
    }
    void openChat(id,true,true);
  });
  async function retryPending() {
    if (!readPendingOrderRequest() || orderSending) return;
    if ($('flowerDataDialog').open) $('flowerDataDialog').close();
    if (visible($('savedOrdersModal'))) closeSavedOrders();
    prepareCheckoutForOpen();
    checkoutModal.style.display='flex';lockBody();
    resumePendingFlowerOrder(false,true);
  }
  bindPanelButton('retryPendingOrderBtn',retryPending);
  bindPanelButton('flowerRetryOrderBtn',retryPending);
  let restoreForAddon=null;
  function openRestore(receipt=null) {
    if(api.clientChatClosed())return showToast('Срок восстановления заказов закончился.');
    restoreForAddon=currentPhoneAddonReceipt_(receipt?.orderId)===receipt?receipt:null;
    if ($('flowerDataDialog').open) $('flowerDataDialog').close();
    if (visible($('savedOrdersModal'))) closeSavedOrders();
    $('restoreOrderId').value=restoreForAddon?.orderId||'';$('restoreOrderId').readOnly=!!restoreForAddon;
    $('restoreOrderPhone').value='+7';
    $('restoreOrderError').hidden=true;show(restoreModal,true);lockBody();
  }
  function closeRestore(returnToInfo=true) {
    if ($('restoreOrderSubmit').disabled) return;
    const addon=restoreForAddon;restoreForAddon=null;$('restoreOrderId').readOnly=false;
    show(restoreModal,false);
    if (addon&&currentPhoneAddonReceipt_(addon.orderId)===addon) {
      lockBody();if(returnToInfo)window.openOrderShareChooser_(addon.orderId);return;
    }
    unlockBody();
    if (returnToInfo) $('flowerDataDialog').showModal();
  }
  bindPanelButton('flowerRestoreOrderBtn',()=>openRestore());
  $('closeRestoreOrder').addEventListener('click',()=>closeRestore());
  restoreModal.addEventListener('click',event=>{if(event.target===restoreModal)closeRestore();});
  $('restoreOrderPhone').addEventListener('input',()=>{
    $('restoreOrderPhone').value=formatPhoneInput($('restoreOrderPhone').value);
  });
  $('restoreOrderSubmit').addEventListener('click',async()=>{
    const submit=$('restoreOrderSubmit'), error=$('restoreOrderError');
    const orderId=api.normalizeOrderId($('restoreOrderId').value);
    let phone=$('restoreOrderPhone').value.replace(/\D/g,'');
    if(phone.length===10)phone='7'+phone;
    if(phone.length===11&&phone[0]==='8')phone='7'+phone.slice(1);
    error.hidden=true;
    if (!orderId || !/^7\d{10}$/.test(phone) ||
        (restoreForAddon&&orderId!==restoreForAddon.orderId)) {
      error.textContent='Укажите номер заказа и полный номер телефона.';
      error.hidden=false;return;
    }
    submit.disabled=true;
    try {
      const payload={orderId,phone};
      const result=belongs(await api.post('chat_recover',payload),{orderId});
      const chatToken=result.chatToken;
      if (!api.isToken(chatToken)) throw new Error('Не подтверждён доступ к заказу.');
      replaceOnlineSavedOrders(api.mergeOrder(savedOrders,result.order,{chatToken,phone:'+'+phone,summary:result.summary,contactChannel:result.contactChannel}));
      const serverRows=validatedChatRows(result.messages,{orderId,chatToken});
      if(result.messagesMode==='full')saveConfirmedHistory({orderId,chatToken},{...result,_serverRows:serverRows,
        historyCursor:typeof result.historyCursor==='string'?result.historyCursor:serverRows.at(-1)?.messageId||''});
      const addon=restoreForAddon;
      submit.disabled=false;closeRestore(false);
      if(addon&&currentPhoneAddonReceipt_(orderId)===addon){
        // Successful authoritative recovery, not a local requestIds assertion.
        void openChat(orderId,true,true);
      }else{openSavedOrders({skipRefresh:true});showToast('Заказ восстановлен.');}
    } catch (err) {
      if(restoreForAddon&&api.isTemporaryReadFailure(err)){
        console.warn('FLOWER_ADDON_RESTORE_FAILED',{code:err?.code,httpStatus:err?.httpStatus});
        error.textContent='Не удалось подтвердить доступ. Дозаказ сохранён; можно отправить карточку в MAX.';
      }else error.textContent=errorText(err);
      error.hidden=false;
    }
    finally {submit.disabled=false;}
  });
  const info=$('flowerDataDialog');
  new MutationObserver(()=>{
    if (!info.open) return;
    updateTools();
  }).observe(info,{attributes:true,attributeFilter:['open']});

  // Four deliveries maximum, not a poller. Fast failures try at 0, 3, 45 and 315 seconds.
  const CHAT_AUTOMATIC_ATTEMPTS=4, CHAT_RETRY_STEPS=[3000,42000,270000];
  const rejectedSendCodes=new Set(['FILE_TOO_LARGE','FILE_TYPE_NOT_SUPPORTED','ATTACHMENT_LIMIT',
    'ATTACHMENTS_DISABLED','MESSAGE_CONFLICT','SEND_REJECTED']);
  function matchesChatFileMeta(file,meta){
    if(!file||!meta||typeof meta.attachmentId!=='string'||!meta.attachmentId||
      file.mime!==meta.mime||typeof meta.fileName!=='string'||!Number.isSafeInteger(meta.sizeBytes))return false;
    const raw=file.base64,bytes=raw.length/4*3-(raw.endsWith('==')?2:raw.endsWith('=')?1:0);
    if(bytes<=0||meta.sizeBytes!==bytes)return false;
    // Flower Chat3 attachment canon (PB core): sanitized base, max 110 characters, suffix from MIME.
    const stem=String(file.fileName||'Чек').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\.[^.]+$/,'').trim().slice(0,110)||'Чек';
    const suffixes={'image/jpeg':['.jpg','.jpeg'],'image/png':['.png'],'image/webp':['.webp'],'application/pdf':['.pdf']};
    return Boolean(suffixes[file.mime]?.some(ext=>meta.fileName===stem+ext)||
      (!api.nativeAuthority()&&meta.fileName===file.fileName));
  }
  function confirmedOutboxRow(message,pending,id,direct=false){
    return Boolean(message&&pending&&!message.provisional&&message.orderId===id&&message.seasonId===api.seasonId&&
      message.sender==='client'&&typeof message.messageId==='string'&&message.messageId&&
      message.clientMessageId===pending.clientMessageId&&message.text===pending.text&&
      (pending.attachment?direct&&message.type==='attachment'&&matchesChatFileMeta(pending.attachment,message.attachment):
        message.type==='text'&&!message.attachment));
  }
  const pendingKey=id=>api.checkoutScopedKey('flowerOnlinePendingChatV1:'+id);
  function readPendingChats(id) {
    if(api.clientChatClosed())return [];
    try {
      const value=JSON.parse(localStorage.getItem(pendingKey(id))||'null');
      if (!value) return [];
      const entries=Array.isArray(value)?value:[value];
      return entries.map(value=>{
      if (!/^[A-Za-z0-9._:-]{10,160}$/.test(String(value.clientMessageId||'')) ||
          typeof value.text!=='string'||value.text.length>2000) return {invalid:true};
      const pending={clientMessageId:value.clientMessageId,text:value.text};
      if (value.attachment) {
        const file=value.attachment;
        if (!allowedFiles.has(file.mime)||typeof file.fileName!=='string'||
            typeof file.base64!=='string'||!file.base64||file.base64.length>1400000) return {invalid:true};
        pending.attachment={mime:file.mime,fileName:file.fileName,base64:file.base64};
      }
      if (!pending.text&&!pending.attachment) return {invalid:true};
      const retryFailures=Number.isSafeInteger(value.retryFailures)&&value.retryFailures>0
        ?Math.min(value.retryFailures,CHAT_AUTOMATIC_ATTEMPTS):0;
      return {...pending,createdAt:value.createdAt||'',retryFailures,
        retryAt:Number.isSafeInteger(value.retryAt)&&value.retryAt>0?value.retryAt:0,
        usedReconnect:value.usedReconnect===true,ownerBirth:typeof value.ownerBirth==='string'?value.ownerBirth:'',
        rejected:rejectedSendCodes.has(value.rejected)?value.rejected:''};
      });
    } catch { return [{invalid:true}]; }
  }
  function readPendingChat(id){return readPendingChats(id)[0]||null;}
  function writePendingChats(id,rows){
    if(api.clientChatClosed())return;
    if(!rows.length)localStorage.removeItem(pendingKey(id));
    else localStorage.setItem(pendingKey(id),JSON.stringify(rows.length===1?rows[0]:rows));
  }
  function removePendingChat(id,messageId){
    writePendingChats(id,readPendingChats(id).filter(row=>row.clientMessageId!==messageId));
  }
  function clearFile(current) {
    current.fileGeneration=(current.fileGeneration||0)+1;
    current.file=null;current.preparingFile=false;fileInput.value='';$('orderChatFilePreview').hidden=true;
  }
  function configureComposer(current) {
    if (session!==current) return;
    const queued=readPendingChats(current.access.orderId);
    const pending=queued[0];
    const chooseStart=current.startChoice===true&&!current.active&&!current.warning;
    const requesting=current.detailsPending===true;
    $('orderChatStartChoices').hidden=!chooseStart||requesting;
    $('orderChatPaymentDetails').disabled=requesting;
    $('orderChatAskOther').disabled=requesting;
    const paymentButton=$('orderChatPaymentDetails');
    (paymentButton.querySelector('.chat-start-label')||paymentButton).textContent=requesting?'Запрашиваем реквизиты…':'Узнать реквизиты для оплаты';
    const enabled=!current.warning&&!chooseStart&&!requesting&&(current.receiptPending?current.firstChatDraft:current.canCompose);
    // A verified order receipt can accept a draft while its chat activates.
    // Local file preparation is part of the draft. Sending still needs confirmation.
    input.disabled=!enabled;
    input.placeholder=requesting?'Отправляем запрос…':chooseStart?'Выберите действие выше':current.active?'Введите сообщение…':'Напишите продавцу…';
    send.disabled=!enabled||(current.preparingFile===true&&!input.value.trim())||Boolean(pending?.invalid);
    send.textContent='➤';
    send.setAttribute('aria-label','Отправить');
    attachButton.hidden=false;
    const pendingFile=queued.some(row=>row.attachment);
    // One queued file at a time protects the existing localStorage outbox from overflow.
    // Never disable because history/config/aggregate quota has not loaded.
    fileInput.disabled=input.disabled||pendingFile;
    attachButton.disabled=fileInput.disabled;
    attachButton.title=pendingFile?'Дождитесь отправки предыдущего вложения':'Прикрепить файл';
    const quota=$('orderChatQuota');
    quota.textContent=Number.isFinite(current.usedBytes)
      ? 'Вложения: '+Math.ceil(current.usedBytes/1024)+' КБ · до 1024 КБ на файл' : 'До 1024 КБ на файл';
    $('orderChatQuotaRow').hidden=false;
  }
  function showChatError(message,retry) {
    const node=$('orderChatError');node.textContent=message||'';node.hidden=!message;
    if (message&&retry) node.append(button('flower-order-secondary','Повторить',retry));
  }
  function closeChat(toList=true) {
    const closing=session;
    const receiptPending=closing?.receiptPending;
    clearStarterIntro(closing);
    closeChatPushPrompt();
    stopChatPolling();
    input.value='';fileInput.value='';$('orderChatFilePreview').hidden=true;
    session=null;show(chatModal,false);
    closeAttachmentViewer();
    const keepReceipt=receiptPending&&visible(sheetModal);
    if(keepReceipt)lockBody();
    else if(toList)openSavedOrders({skipRefresh:true});
    else unlockBody();
    // Leave fullscreen before observers measure the destination dialog.
    finishMobileChatLayout?.();
    // Give the browser a frame to show the previous panel before clearing
    // potentially long history and resuming catalogue work.
    let finished=false;
    const afterPaint=()=>{
      if(finished)return;
      finished=true;
      for(const url of closing?.attachmentUrls?.values()||[])URL.revokeObjectURL(url);
      closing?.attachmentUrls?.clear();
      if(session)return; // A newly opened chat owns the shared message panel.
      messagesEl.replaceChildren();
      syncRealtimeWatches();scheduleRealtimeFlush();
      if(keepReceipt)return;
      restoreCatalogAfterChat();
      if(toList&&visible($('savedOrdersModal'))&&!window.flowerChatSummariesFresh_?.())void refreshSummaries();
    };
    requestAnimationFrame(()=>setTimeout(afterPaint,0));
    setTimeout(afterPaint,160); // also drain in a hidden or power-saving tab
  }
  function scrollChatToEnd(current) {
    if(session!==current||!visible(chatModal))return;
    messagesEl.scrollTop=messagesEl.scrollHeight;
    // Cached rows can be rendered while hidden. Repeat after layout exactly
    // as in the tomato chat, otherwise the first measured height is zero.
    if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
      if(session===current&&visible(chatModal))messagesEl.scrollTop=messagesEl.scrollHeight;
    });
  }
  async function openChat(orderId,explicit=false,fromReceipt=false) {
    if(api.clientChatClosed())return showToast('Срок переписки этого сезона закончился.');
    const order=getOrder(orderId),access=api.proof(order);
    if (!access || order.syncState==='unavailable') return showToast('Заказ недоступен.');
    const existingReceipt=pendingReceiptChannel(order);
    const receiptPending=!savedSheetMode&&lastOrderId===orderId&&(Boolean(existingReceipt)||(fromReceipt&&visible(sheetModal)));
    const resumed=receiptPending?existingReceipt:pendingChannel(order,'details');
    if (visible(sheetModal) && !receiptPending) return;
    let addonReceipt=null,addonPreviewReceipt=null;
    if(receiptPending&&String($('sheetTitle').textContent||'').trim().startsWith('ДОЗАКАЗ')){
      let stored=null;
      try{stored=JSON.parse(localStorage.getItem(PENDING_SHEET_KEY)||'null');}catch{}
      const memory=lastAddonReceiptForChat;
      const publicReceipt=currentPhoneAddonReceipt_(orderId);
      const source=publicReceipt|| (memory?.orderId===orderId?memory:stored?.mode==='addon'&&stored.orderId===orderId?stored:null);
      const items=source?.addonItems||source?.items;
      if(!source?.requestId||(!publicReceipt&&!order.requestIds?.includes(source.requestId))||!Array.isArray(items)||!items.length){
        showToast('Не найдена квитанция дозаказа. Заказ повторно не оформляйте.');
        return;
      }
      // The server checks authorization and the exact durable receipt before
      // emitting any messages. Phone-only mode is a receipt-format marker,
      // never a capability and never an input phone/address.
      addonReceipt={requestId:source.requestId,...(publicReceipt?{phoneAddon:true}:{}),
        items:items.map(item=>({id:String(item.id),title:String(item.title),price:Number(item.price),qty:Number(item.qty)}))};
      if(explicit&&api.nativeAuthority()&&source===memory&&memory.fresh&&!memory.previewShown)addonPreviewReceipt=memory;
    }
    if (visible($('savedOrdersModal'))) closeSavedOrders();
    closeChatPushPrompt();
    stopChatPolling();
    releaseAttachmentViews(session);
    clearStarterIntro(session);
    const cached=readCachedChat(access);
    const cacheReady=!receiptPending&&order.chatActive===true&&chatCacheReady(access,cached);
    const verifiedCache=!receiptPending&&order.chatActive===true&&historyCursor(cached)!==null;
    const watch=realtimeWatches.get(orderId);
    const waitForRealtime=verifiedCache&&watch?.role==='chat'&&watch.access.chatToken===access.chatToken&&!watch.ready;
    let receiptRequestId='';
    if(receiptPending){
      try{const receipt=JSON.parse(localStorage.getItem(PENDING_SHEET_KEY)||'null');
        if(receipt?.orderId===orderId)receiptRequestId=receipt.requestId||'';
      }catch{}
    }
    const current={access,birth:order.createdAt,scope:api.checkoutGeneration(),receiptPending,receiptRequestId,receiptKey:PENDING_SHEET_KEY,addonReceipt,addonPreviewReceipt,busy:false,loading:false,active:order.chatActive===true,canCompose:!receiptPending,historyVerified:cacheReady||verifiedCache,
      pollFailures:0,historyEpoch:0,lastActivityAt:Date.now(),warning:false,file:null,
      hasHistory:false,usedBytes:null,
      firstChatDraft:explicit&&receiptPending&&!addonReceipt&&order.syncState==='confirmed',
      pushWelcomeNeedsFirstMessage:(explicit&&receiptPending&&!addonReceipt)||
        (order.contactChannel==='max'&&!order.chatActive&&!receiptPending)};
    if(resumed){
      current.reliableKey=resumed.k;current.reliableId=resumed.j.id;current.historyEpoch++;
      if(resumed.j.kind==='details'){current.detailsPending=true;current.startChoice=true;}
    }
    session=current;input.value='';fileInput.value='';messagesEl.replaceChildren();
    syncRealtimeWatches(); // Promote this order into the same bounded realtime window.
    $('orderChatFilePreview').hidden=true;$('orderChatMaxWarning').hidden=true;
    updateChatHeader(order);
    showChatError('');
    // Capture the pending server acknowledgement before cached rendering records displayed IDs.
    if(current.active&&!receiptPending)current.unread=Number(summaryView(order).unread)||0;
    if ((!receiptPending||order.chatActive===true) && cached &&
        (cached.active&&order.chatActive!==false || !cached.active&&order.chatActive!==true)) {
      renderHistory(current,window.FlowerPocketBase&&order.chatActive
        ?window.FlowerPocketBase.mergeMessages(cached.messages,[...chatFacts(order).rows.values()]):cached.messages);
    } else if(order.chatActive&&window.FlowerPocketBase&&chatFacts(order).rows.size){
      renderHistory(current,[...chatFacts(order).rows.values()]);
    } else if (!receiptPending&&order.chatActive===false) {
      // Сводка уже подтвердила, что переписка не начиналась.
      renderHistory(current,[]);
    }
    $('orderChatLoading').hidden=current.hasHistory;
    show(chatModal,true);lockBody();scrollChatToEnd(current);
    if(current.active&&!receiptPending){
      rememberRead(order);
    }
    refreshAttachmentHint(current);configureComposer(current);
    if(resumed){
      void requestReliableActivation(current,resumed.j.kind==='details'?'chat_payment_details':'chat_activate');
      return;
    }
    if (!receiptPending&&order.contactChannel==='max'&&!order.chatActive) {
      if(!order.contactChannelSynced){try{void kickIntent(armIntent(order,'max'));}catch{} } // Only this owner's existing explicit choice, no startup fan-out.
      current.warning=true;$('orderChatLoading').hidden=true;$('orderChatMaxWarning').hidden=false;
      configureComposer(current);
      return;
    }
    if(!receiptPending)void api.prewarmChatAccess(access,()=>session===current&&visible(chatModal)).catch(()=>{});
    pullPendingRealtimeText(current,cacheReady);
    if(cacheReady||waitForRealtime){
      // Cached conversation is usable while SSE connects. Its ready event
      // catches up once; if it does not connect, the existing fallback does.
      scheduleChatPolling(current);
      if(readPendingChat(orderId))queueChatDrain(current,0);
      void markChatRead(current);void maybeShowChatPush(current);
    }else{
      // A new/empty cache or an actual connection gap needs reconciliation.
      // loadChat consumes a queued signal only when a fresh history request starts.
      void loadChat(current,receiptPending?'chat_activate':'chat_history');
    }
  }
  // Возврат из карточки — только чтение; явный выбор вызывается из кнопки.
  window.openOrderChat_=orderId=>openChat(orderId,false);
  // Botanical Push Welcome 1.2: invitation only inside a verified active chat.
  // The actual Web Push transport is unchanged; permission requires a click.
  const pushPrompt=$('flowerChatPushPrompt');
  const pushEnable=$('flowerChatPushEnable');
  const pushLater=$('flowerChatPushLater');
  const pushNotice=$('flowerChatPushNotice');
  const PUSH_DISMISS_PREFIX='flowerChatPushWelcomeDismissedV2:';
  const pushDismissedOrders=new Set();
  let pushPublicKey='',pushSubscribedOrders='',pushRegistration=null,pushConfigRequest=null;
  let pushKeyCheckedAt = null; // Only Push-key absence; checkout config retains its 15-second TTL.
  let pushPromptSession=null,pushPromptBusy=false;
  function chatPushSupported(){
    return 'serviceWorker' in navigator&&'Notification' in window&&'PushManager' in window;
  }
  function pushDismissalKey(current){
    const {orderId}=current.access;
    const createdAt=Date.parse(getOrder(orderId)?.createdAt||'')||0;
    return api.checkoutScopedKey(PUSH_DISMISS_PREFIX+JSON.stringify([orderId,createdAt]));
  }
  function pushInvitationDismissed(current){
    const key=pushDismissalKey(current);
    if(pushDismissedOrders.has(key))return true;
    try{return localStorage.getItem(key)==='1';}catch{return false;}
  }
  function rememberPushDismissal(current){
    const key=pushDismissalKey(current);
    pushDismissedOrders.add(key);
    try{localStorage.setItem(key,'1');}catch{}
  }
  function setPushNotice(message=''){
    if(!pushNotice)return;
    pushNotice.textContent=message;
    pushNotice.hidden=!message;
  }
  function closeChatPushPrompt(){
    pushPromptSession=null;
    if(pushPrompt?.open)pushPrompt.close();
  }
  function dismissChatPushPrompt(){
    if(pushPromptSession)rememberPushDismissal(pushPromptSession);
    closeChatPushPrompt();
  }
  async function getChatPushKey(){
    if(pushPublicKey)return true;
    if(pushKeyCheckedAt !== null && Date.now()-pushKeyCheckedAt < 60000)return false;
    if(!pushConfigRequest){
      pushConfigRequest=(async()=>{
        const config=await api.getConfig();
        pushKeyCheckedAt = Date.now();
        if(!/^[A-Za-z0-9_-]{87}$/.test(config.pushPublicKey||''))return false;
        pushPublicKey=config.pushPublicKey;return true;
      })().catch(()=>false).finally(()=>{pushConfigRequest=null;});
    }
    return pushConfigRequest;
  }
  async function registerChatPush() {
    if(!chatPushSupported()||!pushPublicKey||Notification.permission!=='granted')return false;
    // The existing server subscription upserts each proof without deleting
    // other orders. Include a selected older order, never fan out across history.
    const orders=api.proofs(backgroundOrderWindow());
    if(!orders.length)return false;
    // Include the access proof, not only the number (a number can be reused).
    const orderList=JSON.stringify(orders.map(order=>[order.orderId,order.chatToken]).sort((a,b)=>a[0].localeCompare(b[0])));
    if(orderList===pushSubscribedOrders)return true;
    if(pushRegistration){
      await pushRegistration;
      if(orderList===pushSubscribedOrders)return true;
      return registerChatPush();
    }
    pushRegistration=(async()=>{
      let timer;
      let worker;
      try{
        worker=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(new Error('Service Worker не готов.')),8000);
        })]);
      }finally{clearTimeout(timer);}
      const binary=atob((pushPublicKey+'=').replace(/-/g,'+').replace(/_/g,'/'));
      const applicationServerKey=Uint8Array.from(binary,char=>char.charCodeAt(0));
      let subscription=await worker.pushManager.getSubscription();
      const existingKey=subscription?.options?.applicationServerKey;
      if(existingKey){
        const existingBytes=new Uint8Array(existingKey);
        if(existingBytes.length!==applicationServerKey.length||
            existingBytes.some((value,index)=>value!==applicationServerKey[index])){
          if(!await subscription.unsubscribe())throw new Error('Старая подписка ещё активна.');
          subscription=null;
        }
      }
      if(!subscription)subscription=await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
      assertSuccess(await api.post('chat_push_subscribe',{orders,subscription:subscription.toJSON()}));
      pushSubscribedOrders=orderList;
      return true;
    })().finally(()=>{pushRegistration=null;});
    return pushRegistration;
  }
  async function prepareChatPush() {
    if(!savedOrders.length||!chatPushSupported()||Notification.permission==='denied')return false;
    if(!await getChatPushKey())return false;
    if(Notification.permission==='denied')return false;
    if(Notification.permission==='granted')void registerChatPush().catch(()=>{});
    return true;
  }
  function chatPushWelcomeReady(current){
    const owner=getOrder(current.access.orderId);
    return session===current&&owner?.chatToken===current.access.chatToken&&owner.syncState!=='unavailable'&&
      current.active&&current.historyVerified&&!current.receiptPending&&!current.warning&&!current.initialWaiting&&
      !current.busy&&!current.preparingFile&&!current.file&&!input.value.trim()&&!readPendingChat(current.access.orderId)&&
      (!current.pushWelcomeNeedsFirstMessage||current.pushWelcomeAfterSend)&&
      Boolean(current.initialHistory?.length)&&!document.hidden&&visible(chatModal)&&
      !visible($('orderChatAttachmentViewer'))&&chatPushSupported();
  }
  async function maybeShowChatPush(current){
    if(!current||current.pushWelcomeChecked||current.pushWelcomePending||!chatPushWelcomeReady(current))return;
    if(Notification.permission==='denied'||(Notification.permission==='default'&&pushInvitationDismissed(current))){
      current.pushWelcomeChecked=true;return;
    }
    // Do not steal focus while writing. After confirmed send, the empty
    // composer may be blurred to close the mobile keyboard before the dialog.
    if(document.activeElement===input&&!current.pushWelcomeAfterSend)return;
    current.pushWelcomePending=true;
    try{
      if(!await getChatPushKey()||!chatPushWelcomeReady(current))return;
      if(Notification.permission==='granted'&&await registerChatPush().catch(()=>false)){
        current.pushWelcomeChecked=true;return;
      }
      if(!chatPushWelcomeReady(current))return;
      if(Notification.permission==='denied'||pushInvitationDismissed(current)){
        current.pushWelcomeChecked=true;return;
      }
      if(!pushPrompt||typeof pushPrompt.showModal!=='function'||pushPrompt.open)return;
      if(document.activeElement===input){
        if(!current.pushWelcomeAfterSend)return;
        input.blur();
      }
      pushPromptSession=current;
      setPushNotice();
      if(pushEnable){pushEnable.disabled=pushPromptBusy;pushEnable.textContent=pushPromptBusy?'Подключаем…':'Включить уведомления';}
      try{pushPrompt.showModal();current.pushWelcomeChecked=true;}catch{pushPromptSession=null;}
    }finally{current.pushWelcomePending=false;}
  }
  async function enableChatPush(fromPrompt=false){
    if(pushPromptBusy||!chatPushSupported()||!pushPublicKey)return;
    const originatingSession=pushPromptSession;
    const showing=()=>fromPrompt&&pushPrompt?.open&&pushPromptSession===originatingSession;
    pushPromptBusy=true;
    if(pushEnable){pushEnable.disabled=true;pushEnable.textContent='Подключаем…';}
    setPushNotice();
    try{
      // Do not await config or network before this call: Safari requires
      // a direct user gesture for the system permission dialog.
      const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      if(permission==='granted'){
        if(!await registerChatPush())throw new Error('Подписка не подтверждена.');
        if(showing())closeChatPushPrompt();
        showToast('Уведомления подключены');
      }else if(permission==='denied'){
        if(showing())closeChatPushPrompt();
        showToast('Уведомления запрещены в настройках устройства.');
      }else{
        if(showing())setPushNotice('Разрешение не выдано. Можно попробовать ещё раз.');
      }
    }catch{
      const message='Не удалось подключить уведомления. Попробуйте ещё раз.';
      if(showing())setPushNotice(message);else showToast(message);
    }finally{
      pushPromptBusy=false;
      if(pushEnable){pushEnable.disabled=false;pushEnable.textContent='Включить уведомления';}
    }
  }
  pushEnable?.addEventListener('click',()=>void enableChatPush(true));
  pushLater?.addEventListener('click',dismissChatPushPrompt);
  pushPrompt?.addEventListener('cancel',event=>{event.preventDefault();dismissChatPushPrompt();});
  // Prevent the catalogue's custom modal keyboard handling from closing chat.
  // Native dialog retains focus trapping and handles Escape through cancel.
  pushPrompt?.addEventListener('keydown',event=>{
    if(event.key==='Escape'||event.key==='Tab')event.stopPropagation();
  });
  const savedModal=$('savedOrdersModal');
  if(savedModal&&typeof MutationObserver==='function'){
    // Preserve silent registration for already granted permission; never invite from the list.
    new MutationObserver(()=>{if(visible(savedModal)&&chatPushSupported()&&Notification.permission==='granted')void prepareChatPush();})
      .observe(savedModal,{attributes:true,attributeFilter:['style','aria-hidden','hidden']});
  }
  $('closeOrderChat').addEventListener('click',()=>{
    if(visible($('orderChatAttachmentViewer')))return closeAttachmentViewer();
    const c=session;
    if(c&&Date.now()<c.backGateUntil&&(c.reliableKey||c.peerGate||!c.historyVerified||!c.active||c.receiptPending||c.detailsPending||c.initialWaiting))return;
    closeChat(); // Only this arrow waits; forced close and OS navigation still work.
  });
  $('closeOrderChatAttachment').addEventListener('click',closeAttachmentViewer);
  $('orderChatMaxBack').addEventListener('click',()=>closeChat());
  $('orderChatMaxContinue').addEventListener('click',()=>{
    if (!session) return;
    const current=session;
    current.warning=false;$('orderChatMaxWarning').hidden=true;
    current.startChoice=!current.active;
    configureComposer(current);
    if(current.active)void loadChat(current,'chat_history');
  });
  $('orderChatAskOther').addEventListener('click',()=>{
    const current=session;
    if(!current||current.warning||!current.startChoice||current.detailsPending)return;
    current.startChoice=false;
    configureComposer(current);
    void api.prewarmChatAccess(current.access,()=>session===current&&visible(chatModal)).catch(()=>{});
    void loadChat(current,'chat_history');
    input.focus();
  });
  $('orderChatPaymentDetails').addEventListener('click',()=>{
    const current=session;
    if(!current||current.warning||!current.startChoice||current.detailsPending)return;
    current.detailsPending=true;
    void loadChat(current,'chat_payment_details');
  });

  const dateTime=value=>{
    const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):'';
  };
  const chatDate=value=>{
    const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}):'';
  };
  function cardSnapshot(message,current) {
    const snapshot=message.snapshot;
    return snapshot?.orderId===current.access.orderId && snapshot.seasonId===api.seasonId?snapshot:null;
  }
  function appendOrderCard(container,message,current) {
    const snapshot=cardSnapshot(message,current);
    const card=button('chat-structured-card chat-order-card','',()=>{
      if (session!==current) return;
      const order=getOrder(current.access.orderId);
      if (!order) return;
      closeChat(false);window.returnToOrderChatId_=order.orderId;openSavedOrderCard(order);
    });
    card.disabled=message.provisional===true;
    card.append(element('span','chat-order-title','Заказ '+current.access.orderId));
    if (snapshot) {
      const customer=[snapshot.name,api.receivingCity(snapshot.pickup)].map(value=>String(value||'').trim()).filter(Boolean).join(' · ');
      if (customer) card.append(element('span','chat-order-customer',customer));
      card.append(element('span','chat-order-summary',
        'Сумма: '+money(snapshot.total)+' · Кол-во: '+Number(snapshot.itemCount||0)+' шт.'));
    } else card.append(element('span','chat-order-summary','Данные карточки не подтверждены'));
    const action=element('span','chat-order-action');
    const chevron=element('b','','›');chevron.setAttribute('aria-hidden','true');
    action.append(element('span','','Открыть заказ'),chevron);
    card.append(action,element('small','chat-message-time',dateTime(message.createdAt)));
    container.append(card);
  }
  async function copySbpText(value,host) {
    try {
      if(typeof navigator.clipboard?.writeText==='function'){
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch { /* На локальном HTTP или при запрете Clipboard API. */ }
    if(typeof document.execCommand!=='function')return false;
    const field=document.createElement('textarea'),previousFocus=document.activeElement;
    field.value=value;
    field.setAttribute('readonly','');
    field.setAttribute('aria-hidden','true');
    Object.assign(field.style,{position:'fixed',left:'0',top:'0',width:'1px',height:'1px',opacity:'0',pointerEvents:'none'});
    host.append(field);
    try {
      field.focus({preventScroll:true});
      field.select();
      field.setSelectionRange?.(0,value.length);
      return document.execCommand('copy')===true;
    } catch { return false; }
    finally { field.remove();previousFocus?.focus?.({preventScroll:true}); }
  }
  function appendPaymentCard(container,message,current) {
    const data=cardSnapshot(message,current), card=element('div','chat-structured-card chat-payment-card');
    card.append(element('span','chat-payment-label',data?.debt>0?'К ОПЛАТЕ':'ОПЛАТА ЗАКАЗА'));
    if (data) {
      card.append(element('strong','',data.debt>0?money(data.debt):'Доплата не требуется'));
      const details=element('div','chat-payment-details');
      const detail=(label,value,note=false)=>{
        if (!value) return;
        const row=element('div','chat-payment-detail'+(note?' note':''));
        row.append(element('span','',label),element('b','',value));details.append(row);
      };
      if (data.configured && data.debt>0) {
        detail('СБП',data.sbpPhone);
        const bankRow=element('div','chat-payment-detail');
        const banks=element('div','chat-payment-banks');
        for(const name of String(data.bank||'').split(/[\r\n,;|▪•·●\uFE0F]+/).map(value=>value.trim()).filter(Boolean)) {
          const item=element('div','chat-payment-bank-item');
          const normalized=name.toUpperCase().replace(/\s+/g,' ').replace(/[–—]/g,'-');
          const logo=['СБЕРБАНК','СБЕР'].includes(normalized)?'./flower/sber.png':
            ['Т-БАНК','Т БАНК','ТИНЬКОФФ'].includes(normalized)?'./flower/tbank.png':'';
          if(logo) {
            const image=element('img','chat-payment-bank-logo');image.src=logo;image.alt='';image.setAttribute('aria-hidden','true');
            item.append(image);
          }
          item.append(element('b','',name));banks.append(item);
        }
        bankRow.append(element('span','','Банк'),banks);details.append(bankRow);
        detail('Получатель',data.recipient);
      }
      if (data.paymentText) detail('Важно',data.paymentText,true);
      card.append(details);
      if (data.configured && data.debt>0 && /^\+7\d{10}$/.test(data.sbpPhone)) {
        const copy=button('chat-copy-phone','Скопировать номер СБП',async()=>{
          const owner=getOrder(current.access.orderId);
          if(session!==current||owner?.chatToken!==current.access.chatToken||owner.syncState==='unavailable')return;
          if(await copySbpText(data.sbpPhone,card)){
            copy.textContent='✓ Скопировано';
            setTimeout(()=>{copy.textContent='Скопировать номер СБП';},1600);
          } else {
            showToast('Скопируйте номер вручную.');
            window.prompt('Скопируйте номер:',data.sbpPhone);
          }
        });
        card.append(copy);
      }
    } else card.append(element('small','','Не получены подтверждённые данные оплаты.'));
    card.append(element('small','chat-message-time',dateTime(message.createdAt)));
    container.append(card);
  }
  const attachmentScope=access=>JSON.stringify([api.seasonId,access.orderId,access.chatToken,...(api.checkoutGeneration()?[api.checkoutGeneration()]:[])]);
  const attachmentLoadKey=(access,id,mime,size)=>attachmentScope(access)+'|'+JSON.stringify([id,mime,size]);
  // Локальный ключ: этот URL никогда не запрашивается по сети.
  const attachmentCacheKey=(id,size)=>location.origin+'/__flower_chat_attachment_cache__/'+encodeURIComponent(id)+'?size='+size;
  function attachmentAccessValid(access) {
    if(api.clientChatClosed())return false;
    const owner=getOrder(access.orderId);
    return !!owner&&owner.chatToken===access.chatToken&&owner.syncState!=='unavailable';
  }
  async function attachmentCacheName(access) {
    try {
      if(!globalThis.caches||!globalThis.crypto?.subtle||!globalThis.location?.origin||
         location.origin==='null')return null;
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(attachmentScope(access)));
      const name='flower-chat-attachments-v1-'+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
      api.rememberAttachmentCacheName(name);return name;
    } catch {return null;}
  }
  function forgetAttachmentCache(access) {
    if(!access?.chatToken)return;
    const prefix=attachmentScope(access)+'|';
    for(const key of attachmentLoads.keys())if(key.startsWith(prefix))attachmentLoads.delete(key);
    void attachmentCacheName(access).then(name=>name&&caches.delete(name)).catch(()=>{});
  }
  function loadAttachment(current,attachment) {
    const access=current.access, id=attachment?.attachmentId, size=Number(attachment?.sizeBytes);
    if(typeof id!=='string'||!id||!allowedFiles.has(attachment.mime)||!Number.isSafeInteger(size)||
       size<1||size>1048576||!attachmentAccessValid(access))return Promise.reject(new Error('Вложение недоступно.'));
    const key=attachmentLoadKey(access,id,attachment.mime,size);
    if(attachmentLoads.has(key))return attachmentLoads.get(key);
    const pending=(async()=>{
      const name=await attachmentCacheName(access);
      let cache=null,cacheKey='';
      if(name)try {
        cache=await caches.open(name);
        cacheKey=attachmentCacheKey(id,size);
        const hit=await cache.match(cacheKey);
        if(hit){
          const blob=await hit.blob();
          if(blob.size===size&&blob.type===attachment.mime&&attachmentAccessValid(access))return blob;
        }
      }catch{cache=null;}
      // Небольшие вложения загружаются последовательно, а повторный рендер
      // использует уже начатый запрос либо готовый Blob.
      const request=attachmentNetwork.catch(()=>{}).then(async()=>{
        if(!attachmentAccessValid(access)||session?.access.chatToken!==access.chatToken||
           session?.access.orderId!==access.orderId)throw new Error('Вложение недоступно.');
        const result=assertSuccess(await api.post('chat_attachment',{...access,attachmentId:id}));
        const file=result.attachment;
        if(!file||file.attachmentId!==id||file.mime!==attachment.mime||Number(file.sizeBytes)!==size||
           typeof file.base64!=='string'||file.base64.length>1400000||!attachmentAccessValid(access))
          throw new Error('Не удалось подтвердить вложение.');
        const bytes=Uint8Array.from(atob(file.base64),char=>char.charCodeAt(0));
        if(bytes.length!==size)throw new Error('Файл загружен не полностью.');
        const blob=new Blob([bytes],{type:file.mime});
        if(cache&&attachmentLoads.get(key)===pending&&attachmentAccessValid(access))
          try{await cache.put(cacheKey,new Response(blob,{headers:{'Content-Type':file.mime}}));}catch{}
        return blob;
      });
      attachmentNetwork=request.catch(()=>{});
      return request;
    })();
    attachmentLoads.set(key,pending);
    void pending.catch(()=>{if(attachmentLoads.get(key)===pending)attachmentLoads.delete(key);});
    return pending;
  }
  function localAttachmentBlob(file) {
    if(!allowedFiles.has(file.mime)||typeof file.base64!=='string'||file.base64.length>1400000)
      throw new Error('Вложение недоступно.');
    const bytes=Uint8Array.from(atob(file.base64),char=>char.charCodeAt(0));
    if(!bytes.length||bytes.length>1048576)throw new Error('Вложение недоступно.');
    return new Blob([bytes],{type:file.mime});
  }
  function rememberSentAttachment(current,message,pending) {
    const file=pending.attachment,confirmed=message.attachment,access=current.access;
    if(!file||!confirmed?.attachmentId||confirmed.mime!==file.mime||!attachmentAccessValid(access))return;
    try {
      const key=attachmentLoadKey(access,confirmed.attachmentId,file.mime,Number(confirmed.sizeBytes));
      if(attachmentLoads.has(key))return;
      const blob=localAttachmentBlob(file);
      if(blob.size!==Number(confirmed.sizeBytes))return;
      const ready=Promise.resolve(blob);
      attachmentLoads.set(key,ready);
      const urls=current.attachmentUrls,pendingId='pending_'+pending.clientMessageId;
      if(urls?.has(pendingId)){
        urls.set(confirmed.attachmentId,urls.get(pendingId));
        urls.delete(pendingId);
      }
      void (async()=>{
        const name=await attachmentCacheName(access);
        if(!name||attachmentLoads.get(key)!==ready||!attachmentAccessValid(access))return;
        const cache=await caches.open(name);
        if(attachmentLoads.get(key)===ready&&attachmentAccessValid(access))
          await cache.put(attachmentCacheKey(confirmed.attachmentId,blob.size),
            new Response(blob,{headers:{'Content-Type':blob.type}}));
      })().catch(()=>{});
    } catch { /* История сможет прочитать подтверждённый файл с сервера. */ }
  }
  async function attachmentUrl(current,attachment,localFile) {
    if(session!==current||!attachmentAccessValid(current.access))throw new Error('Вложение недоступно.');
    const urls=current.attachmentUrls||(current.attachmentUrls=new Map());
    const key=attachment.attachmentId;
    if(urls.has(key))return urls.get(key);
    const blob=localFile?localAttachmentBlob(localFile):await loadAttachment(current,attachment);
    if(session!==current||!attachmentAccessValid(current.access))throw new Error('Вложение недоступно.');
    // Удалённое вложение разрешаем по метаданным текущего сообщения.
    if(!urls.has(key))urls.set(key,URL.createObjectURL(blob));
    return urls.get(key);
  }
  function closeAttachmentViewer() {
    attachmentViewerGeneration++;
    const viewer=$('orderChatAttachmentViewer');
    show(viewer,false);
    $('orderChatAttachmentContent').replaceChildren();
    for(const id of ['orderChatAttachmentOpen','orderChatAttachmentDownload']){
      const link=$(id);link.hidden=true;link.removeAttribute('href');
    }
  }
  function releaseAttachmentViews(current) {
    closeAttachmentViewer();
    for(const url of current?.attachmentUrls?.values()||[])URL.revokeObjectURL(url);
    current?.attachmentUrls?.clear();
  }
  async function openAttachment(current,attachment,localFile) {
    if(session!==current||!attachmentAccessValid(current.access))return;
    closeAttachmentViewer();
    const generation=attachmentViewerGeneration;
    const viewer=$('orderChatAttachmentViewer'),content=$('orderChatAttachmentContent');
    const filename=String(attachment.fileName||'Вложение');
    $('orderChatAttachmentTitle').textContent=filename;
    content.append(element('p','chat-attachment-viewer-note','Открываем вложение…'));
    show(viewer,true);
    $('closeOrderChatAttachment').focus?.();
    try{
      const url=await attachmentUrl(current,attachment,localFile);
      if(session!==current||generation!==attachmentViewerGeneration)return;
      if(attachment.mime.startsWith('image/')){
        const image=element('img','chat-attachment-full');image.alt=filename;image.src=url;
        content.replaceChildren(image);
      }else content.replaceChildren(element('div','chat-attachment-document','PDF'),element('p','chat-attachment-viewer-note',filename));
      const open=$('orderChatAttachmentOpen'),download=$('orderChatAttachmentDownload');
      open.href=url;open.hidden=false;
      download.href=url;download.download=filename;download.hidden=false;
    }catch{
      if(session===current&&generation===attachmentViewerGeneration)
        content.replaceChildren(button('flower-order-secondary','Открыть повторно',()=>void openAttachment(current,attachment,localFile)));
    }
  }
  function renderAttachment(current,attachment,localFile) {
    const name=String(attachment.fileName||'Вложение');
    const isImage=attachment.mime?.startsWith('image/');
    const tile=button('chat-attachment-preview','',()=>void openAttachment(current,attachment,localFile));
    tile.setAttribute('aria-label','Открыть '+name);
    const info=element('span','chat-attachment-file-info');
    const icon=element('span','chat-attachment-file-icon',isImage?'Фото':'PDF');
    const caption=element('span','chat-attachment-file-name',name);
    info.append(icon,caption);tile.append(info);
    if(isImage){
      const image=element('img','chat-attachment-image');image.alt=name;image.decoding='async';image.hidden=true;
      tile.append(image);
      image.addEventListener('error',()=>{image.hidden=true;info.hidden=false;});
      void attachmentUrl(current,attachment,localFile).then(url=>{
        if(session!==current)return;
        image.src=url;image.hidden=false;info.hidden=true;
        if(messagesEl.scrollHeight-messagesEl.scrollTop-messagesEl.clientHeight<150)scrollChatToEnd(current);
      }).catch(()=>{});
    }
    return tile;
  }
  // A local pacing window for newly confirmed checkout/activation only. It does
  // not delay, synthesize or persist any server message.
  function beginStarterIntro(current,mode,previewRows,expectedEventId='') {
    const intro={mode,previewRows,priorHasHistory:current.hasHistory,phase:'typing',
      startedAt:performance.now(),eventId:'',expectedEventId,orderCardId:'',paymentId:'',promotions:new Map(),
      immediate:window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true};
    current.starterIntro=intro;current.initialWaiting=true;current.previewRows=previewRows;
    if(mode==='addon')renderHistory(current,current.initialHistory||[]);
    else renderHistory(current,previewRows,true);
    $('orderChatLoading').hidden=true;
    intro.timer=setTimeout(()=>{
      if(session!==current||current.starterIntro!==intro)return;
      intro.timer=null;
      if(intro.eventId)revealStarterReply(current,intro);
      else {
        intro.phase='waiting';
        // Keep the same dots while the real response is pending.
        current.renderedChat?.dots?.setAttribute('aria-label',mode==='addon'?'Ожидаем подтверждение дозаказа':'Ожидаем ответ');
      }
    },STARTER_REPLY_MS);
  }
  function showInitialPreview(current,order) {
    if(current.initialWaiting||current.hasHistory||order.chatActive)return;
    const base={orderId:order.orderId,seasonId:api.seasonId,sender:'client',createdAt:new Date().toISOString(),provisional:true};
    beginStarterIntro(current,'explicit',[
      {...base,messageId:'preview_text',type:'text',text:flowerOrderGreetingText_(current.greetingHour)},
      {...base,messageId:'preview_order',type:'order_card',snapshot:{...order,itemCount:order.totalItems}},
    ]);
    configureComposer(current);
    current.hasHistory=false;
  }
  function showPaymentDetailsPreview(current) {
    if(current.active||current.starterIntro)return;
    beginStarterIntro(current,'details',[{orderId:current.access.orderId,seasonId:api.seasonId,sender:'client',
      createdAt:new Date().toISOString(),messageId:'preview_payment_question',type:'text',
      text:PAYMENT_DETAILS_QUESTION,provisional:true,pendingDelivery:'…'}]);
  }
  function showAddonPreview(current,order) {
    const receipt=current.addonPreviewReceipt;
    if(!receipt||receipt.previewShown||current.starterIntro||!order)return;
    current.addonPreviewReceipt=null;receipt.previewShown=true;
    const existing=current.initialHistory||[];
    const expected=receipt.previewEventId||'';
    if(expected&&existing.some(row=>row.eventId===expected))return;
    // Without a non-secret replay key and with an existing add-on already in
    // view, conservatively wait for exact server metadata instead of duplicating a bubble.
    const ambiguous=!expected&&existing.some(row=>row.eventId?.startsWith('addon_'));
    const cents=Math.round(receipt.addedTotal*100),texts=[];
    if(!ambiguous&&Number.isSafeInteger(cents)&&cents>=0){
      const now=new Date();
      let hour=now.getHours();
      try{hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',hourCycle:'h23'}).format(now));}catch{}
      const lead=order.chatActive?'🌷 Дозаказ к заказу '+order.orderId:
        flowerOrderGreeting_(hour)+'! Направляю дозаказ к заказу '+order.orderId+'. 🌷';
      const fraction=cents%100;
      const total=String(Math.floor(cents/100)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+
        (fraction?','+String(fraction).padStart(2,'0').replace(/0$/,''):'');
      let text=lead+'\nСумма дозаказа: '+total+' ₽.\nДобавлено:';
      for(const item of current.addonReceipt.items){
        const line='\n№ '+item.id+' — '+item.title.trim()+' × '+item.qty+' шт.';
        if(text.length+line.length>1900){texts.push(text);text='Продолжение дозаказа '+order.orderId+':';}
        text+=line;
      }
      texts.push(text);
    }
    const base={orderId:order.orderId,seasonId:api.seasonId,sender:'client',createdAt:new Date().toISOString(),provisional:true};
    beginStarterIntro(current,'addon',texts.map((text,i)=>({...base,messageId:'addon_preview_'+i,type:'text',text})),expected);
  }
  function clearStarterIntro(current,restore=false) {
    const intro=current?.starterIntro;
    if(!intro)return;
    clearTimeout(intro.timer);
    current.starterIntro=null;current.previewRows=null;current.initialWaiting=false;
    if(restore&&session===current){
      const rows=current.initialHistory||[];
      renderHistory(current,rows);
      current.hasHistory=Boolean(rows.length||intro.priorHasHistory||current.historyVerified);
    }
  }
  function paintStarterReply(current) {
    renderHistory(current,current.initialHistory||[]);
    configureComposer(current);
    if(!current.initialWaiting){
      scheduleRealtimeFlush();
      queueChatDrain(current,0);
      void markChatRead(current);
      void maybeShowChatPush(current);
    }
  }
  function revealStarterReply(current,intro,paint=true) {
    clearTimeout(intro.timer);intro.timer=null;
    const gap=intro.paymentId&&!intro.immediate&&!document.hidden;
    intro.phase=gap?'card':'done';
    current.initialWaiting=Boolean(gap);
    if(gap)intro.timer=setTimeout(()=>{
      if(session!==current||current.starterIntro!==intro)return;
      intro.phase='done';current.initialWaiting=false;
      paintStarterReply(current);
    },STARTER_CARD_GAP_MS);
    if(paint)paintStarterReply(current);
  }
  function acceptStarterReply(current,result,mode) {
    const intro=current.starterIntro;
    if(!intro||intro.mode!==mode||intro.eventId)return;
    const eventId=result._starterEventId;
    if(result.duplicate!==false||typeof eventId!=='string'||!eventId.startsWith('start_')){
      clearStarterIntro(current);return;
    }
    const group=validatedChatRows(result.messages,current.access).filter(row=>row.eventId===eventId);
    const buyer=group.find(row=>row.messageId===eventId+'_0'&&row.sender==='client'&&row.type==='text');
    const thanksIndex=intro.previewRows.length;
    const thanks=group.find(row=>row.messageId===eventId+'_'+thanksIndex&&row.sender==='seller'&&row.type==='text'&&row.text);
    const order=thanksIndex===2?group.find(row=>row.messageId===eventId+'_1'&&row.sender==='client'&&row.type==='order_card'):null;
    if(!buyer||buyer.text!==intro.previewRows[0].text||!thanks||(thanksIndex===2&&!order)){
      clearStarterIntro(current);return;
    }
    intro.eventId=eventId;
    intro.paymentId=group.find(row=>row.messageId===eventId+'_'+(thanksIndex+1)&&row.sender==='seller'&&row.type==='payment_card')?.messageId||'';
    intro.promotions.set(buyer.messageId,intro.previewRows[0].messageId);
    if(order)intro.promotions.set(order.messageId,intro.previewRows[1].messageId);
    // A slow response paints as soon as the real messages arrive, not 3s later.
    if(intro.immediate||document.hidden||performance.now()-intro.startedAt>=STARTER_REPLY_MS)
      revealStarterReply(current,intro,false);
  }
  function acceptAddonReply(current,result) {
    const intro=current.starterIntro;
    if(intro?.mode!=='addon'||intro.eventId)return;
    const eventId=result._addonEventId;
    if(result.addonDelivered!==true||result.addonRequestId!==current.addonReceipt?.requestId||
       typeof eventId!=='string'||!/^addon_[A-Za-z0-9_-]{20,50}$/.test(eventId)||
       (intro.expectedEventId&&intro.expectedEventId!==eventId)||
       (current.initialHistory||[]).some(row=>row.eventId===eventId)){
      clearStarterIntro(current);return;
    }
    const birth=getOrder(current.access.orderId)?.createdAt;
    const group=result._serverRows.filter(row=>row.eventId===eventId&&row.orderBirth===birth);
    const orderIndex=group.findIndex(row=>row.type==='order_card'&&row.sender==='system');
    const order=group[orderIndex];
    const next=group[orderIndex+1];
    // Newly activated add-on threads can contain one server-authored courtesy reply.
    // Existing histories and already-active threads keep the original sequence.
    const thanks=next?.sender==='seller'&&next?.type==='text'&&next.text?next:null;
    const payment=group[orderIndex+(thanks?2:1)];
    const validCard=(row,type)=>row?.sender==='system'&&row.type===type&&
      row.snapshot?.notificationId===eventId+'_0'&&cardSnapshot(row,current);
    // A delta that has already passed these rows, or an unexpected group, is
    // ordinary history. Never make up a missing message or delay another group.
    if(orderIndex<1||!validCard(order,'order_card')||(payment&&!validCard(payment,'payment_card'))||
       group.length!==orderIndex+1+Number(Boolean(thanks))+Number(Boolean(payment))||group.some((row,i)=>row.messageId!==eventId+'_'+i||
         (i<orderIndex&&(row.sender!=='client'||row.type!=='text'||!row.text)))){
      clearStarterIntro(current);return;
    }
    intro.eventId=eventId;intro.orderCardId=order.messageId;intro.thanksId=thanks?.messageId||'';intro.paymentId=payment?.messageId||'';
    for(let i=0;i<orderIndex&&i<intro.previewRows.length;i++)
      intro.promotions.set(group[i].messageId,intro.previewRows[i].messageId);
    if(intro.immediate||document.hidden||performance.now()-intro.startedAt>=STARTER_REPLY_MS)
      revealStarterReply(current,intro,false);
  }
  function bookingChatNotice(message) {
    if(message.sender!=='system'||message.type!=='system'||typeof message.text!=='string')return null;
    const match=/^🗓\uFE0F? Запись (подтверждена|перенесена) на ((?:0[1-9]|[12]\d|3[01])\.(?:0[1-9]|1[0-2])\.\d{2} к (?:[01]?\d|2[0-3]):[0-5]\d)$/u.exec(message.text);
    if(!match||match[0]!==message.text)return null;
    if(match[1]==='подтверждена'){
      const [day,clock]=match[2].split(' к '),[d,m]=day.split('.');
      const months=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
      return {title:'📅 Вы записаны на получение заказа',date:'Дата: '+Number(d)+' '+months[Number(m)-1],clock};
    }
    return {title:'🗓️ Запись '+match[1],when:match[2]};
  }
  function makeChatRow(message,current) {
    const sender=['client','seller','system'].includes(message.sender)?message.sender:'system';
    const row=element('div','chat-message '+sender);
    if (message.type==='order_card') appendOrderCard(row,message,current);
    else if(message.type==='payment_card') appendPaymentCard(row,message,current);
    else {
      const bubble=element('div','chat-message-bubble');
      if (sender==='seller') bubble.append(element('strong','chat-role-label','Продавец'));
      const booking=bookingChatNotice(message);
      if(booking){
        bubble.append(element('span','chat-booking-title',booking.title));
        if(booking.date){
          const day=element('span','chat-booking-title',booking.date),clock=element('span','chat-booking-title','Время: ');
          day.style.marginTop='.55em';clock.append(element('strong','',booking.clock));bubble.append(day,clock);
        }else bubble.append(element('strong','chat-booking-when',booking.when));
      }
      else if(message.text) bubble.append(element('span',message.provisional&&message.messageId.startsWith('addon_preview_')?'chat-addon-copy':'',message.text));
      if(message.attachment) bubble.append(renderAttachment(current,message.attachment,message.localFile));
      bubble.append(element('small','chat-message-time',message.pendingDelivery&&message.pendingDelivery!=='…'?message.pendingDelivery:dateTime(message.createdAt)));
      row.append(bubble);
    }
    return row;
  }
  function renderHistory(current,messages,preview=false) {
    let rows=validatedChatRows(messages,current.access);
    const intro=current.starterIntro;
    if(!preview) {
      current.initialHistory=rows;
      if(intro){
        if(!intro.eventId)rows=intro.mode==='addon'
          ?[...rows.filter(row=>!intro.expectedEventId||row.eventId!==intro.expectedEventId),...intro.previewRows]
          :[...intro.previewRows,...rows];
        else if(intro.phase==='typing')rows=intro.mode==='addon'
          ?rows.filter(row=>row.messageId!==intro.orderCardId&&row.messageId!==intro.thanksId&&row.messageId!==intro.paymentId)
          :rows.filter(row=>row.eventId!==intro.eventId||row.sender!=='seller');
        else if(intro.phase==='card')rows=rows.filter(row=>row.messageId!==intro.paymentId);
      }
    }
    const waiting=preview||current.initialWaiting===true;
    const dotsKind=intro&&(intro.phase==='typing'||intro.phase==='waiting')?'starter':'';
    if(!waiting&&session===current&&current.active&&!current.warning&&!document.hidden){
      if(api.nativeAuthority())current.displayedNativeMessageId=rows.filter(row=>!row.provisional&&Number.isSafeInteger(row.seq)&&row.orderBirth===getOrder(current.access.orderId)?.createdAt).at(-1)?.messageId||'';
      rememberDisplayedMessages(current,rows);
    }
    {
      for(const pending of readPendingChats(current.access.orderId)){
        if(pending.invalid)continue;
        const confirmed=rows.find(message=>confirmedOutboxRow(message,pending,current.access.orderId));
        if(confirmed){
          rememberSentAttachment(current,confirmed,pending);
          removePendingChat(current.access.orderId,pending.clientMessageId);
        }else if(pending.attachment&&rows.some(row=>confirmedOutboxRow(row,pending,current.access.orderId,true))){
          // This is a real server row, so do not paint another copy. Metadata from history/SSE
          // is not a receipt for the exact submitted binary; retain the durable payload for replay.
          continue;
        }else{
          const messageId='pending_'+pending.clientMessageId,file=pending.attachment;
          rows=[...rows,{sender:'client',type:file?'attachment':'text',text:pending.text,
            messageId,createdAt:pending.createdAt||current.pendingAt||new Date().toISOString(),
            attachment:file?{attachmentId:messageId,mime:file.mime,fileName:file.fileName}:null,
            localFile:file,pendingDelivery:pending.rejected?'Не отправлено':pending.retryFailures>=CHAT_AUTOMATIC_ATTEMPTS&&current.inFlightMessageId!==pending.clientMessageId?'Не подтверждено':'…'}];
        }
      }
    }
    const keys=rows.map(row=>JSON.stringify([row.messageId,row.sender,row.type,row.text,row.createdAt,
      row.provisional,row.pendingDelivery,row.snapshot,row.attachment]));
    const previous=current.renderedChat;
    const prior=previous&&messagesEl.children.length===previous.childCount?previous:null;
    if(prior&&prior.dotsKind===dotsKind&&keys.length===prior.entries.length&&keys.every((key,index)=>key===prior.entries[index].key)){
      if(intro?.phase==='done')clearStarterIntro(current);
      return;
    }
    const stick=!current.hasHistory || messagesEl.scrollHeight-messagesEl.scrollTop-messagesEl.clientHeight<120;
    const position=messagesEl.scrollTop;
    const oldKeys=new Map((prior?.entries||[]).map(entry=>[entry.key,entry]));
    const oldIds=new Map((prior?.entries||[]).map(entry=>[entry.messageId,entry]));
    const oldDividers=new Map();
    for(const entry of prior?.entries||[])if(entry.divider){
      if(!oldDividers.has(entry.day))oldDividers.set(entry.day,[]);
      oldDividers.get(entry.day).push(entry.divider);
    }
    const entries=[],children=[],reused=new Set();
    let previousDay='';
    for(let index=0;index<rows.length;index++){
      const message=rows[index],key=keys[index],day=chatDate(message.createdAt);
      let divider=null;
      if(day&&day!==previousDay){
        divider=oldDividers.get(day)?.shift()||element('div','chat-date-divider',day);
        children.push(divider);previousDay=day;
      }
      let node=oldKeys.get(key)?.node;
      const optimistic=intro?.promotions.get(message.messageId);
      if(!node&&optimistic){
        node=oldIds.get(optimistic)?.node;
        if(node){
          if(message.type==='order_card'){
            node.replaceChildren();appendOrderCard(node,message,current);
          }else{
            const copy=node.querySelector('.chat-addon-copy');
            if(copy&&copy.textContent!==message.text)copy.textContent=message.text;
            const timestamp=node.querySelector('.chat-message-time');
            if(timestamp)timestamp.textContent=dateTime(message.createdAt);
          }
        }
      }
      if(!node||reused.has(node))node=makeChatRow(message,current);
      reused.add(node);children.push(node);
      entries.push({key,messageId:message.messageId,node,day:previousDay,divider});
    }
    let dots=null;
    if(dotsKind){
      dots=prior?.dotsKind===dotsKind?prior.dots:element('div','chat-initial-dots order-chat-loading');
      if(!dots.firstElementChild){
        dots.setAttribute('role','status');
        dots.setAttribute('aria-label',intro.mode==='addon'
          ?(intro.phase==='typing'?'Готовим карточки дозаказа':'Ожидаем подтверждение дозаказа')
          :(intro.phase==='typing'?'Продавец печатает…':'Ожидаем ответ'));
        for(let i=0;i<3;i++){
          const dot=element('span','','●');dot.setAttribute('aria-hidden','true');dots.append(dot);
        }
      }
      children.push(dots);
    }
    // Existing messages and date dividers stay mounted across both reveal steps.
    // Inserting an earlier starter row also preserves later SSE/draft bubbles.
    const expected=new Set(children);
    for(const node of [...messagesEl.children])if(!expected.has(node))node.remove();
    let cursor=messagesEl.firstElementChild;
    for(const node of children){
      if(node===cursor)cursor=cursor.nextElementSibling;
      else messagesEl.insertBefore(node,cursor);
    }
    current.hasHistory=true;current.renderedChat={entries,dotsKind,dots,childCount:children.length};
    if(stick)scrollChatToEnd(current);
    else messagesEl.scrollTop=position;
    if(intro?.phase==='done')clearStarterIntro(current);
  }
  async function markChatRead(current) {
    if(session!==current||!current.active||current.initialWaiting||!current.unread||document.hidden||current.markingRead)return;
    if(api.nativeAuthority()&&!current.displayedNativeMessageId)return;
    current.markingRead=true;
    const owner=getOrder(current.access.orderId);
    if(owner&&!api.nativeAuthority())rememberRead(owner);
    try {
      const read=assertSuccess(await api.post('chat_read',{...current.access,...(api.nativeAuthority()?{throughMessageId:current.displayedNativeMessageId}:{})}));
      if(read.orderId!==current.access.orderId)throw new Error('Не подтверждено чтение.');
      current.unread=api.nativeAuthority()?Math.max(0,Number(read.unread)||0):0;
      const latest=getOrder(current.access.orderId),through=time(read.clientReadAt);
      if(api.nativeAuthority()){
        if(latest?.chatToken===current.access.chatToken&&latest.createdAt===read.orderCreatedAt){
          const state=chatFacts(latest);state.serverReadAt=Math.max(state.serverReadAt,through||0);persistChatRead(latest.orderId,state);
          // Do not suppress a newer realtime summary using a late receipt.
          if(time(latest.lastAt)<=time(read.lastAt) && through>=(time(latest.clientReadAt)||0))try{replaceOnlineSavedOrders(savedOrders.map(order=>order===latest?{...order,clientReadAt:read.clientReadAt||order.clientReadAt||'',unread:current.unread,unreadTechnical:read.unreadTechnical===true,unreadEvents:read.unreadEvents||[]}:order));}catch{}
          else current.unread=Math.max(current.unread,Number(latest.unread)||0);
          if(current.unread)realtimeSignal(latest.orderId);
        }
        return;
      }
      if(latest?.chatToken===current.access.chatToken&&through){
        const state=chatFacts(latest);
        state.serverReadAt=Math.max(state.serverReadAt,through);
        state.readAt=Math.max(state.readAt,state.serverReadAt);
        persistChatRead(latest.orderId,state);
        const newer=[...state.rows.values()].some(row=>row.sender!=='client'&&time(row.createdAt)>through&&!row.readByClient);
        if(!current.unread&&!newer&&time(latest.lastIncomingAt??latest.lastAt)<=through){
          try{replaceOnlineSavedOrders(savedOrders.map(order=>order===latest?{...order,unread:0,unreadTechnical:false}:order));}catch{}
        }else current.unread=1;
      }else if(typeof read.clientReadAt!=='string')void refreshSummaries(new Set([current.access.orderId])); // old server compatibility
    } catch { /* Не помечаем непрочитанное без ответа сервера. */ }
    finally { current.markingRead=false; }
  }
  async function acceptHistory(current,result,starterMode='') {
    belongs(result,current.access);
    if(current.receiptPending&&current.addonReceipt&&
       (result.addonDelivered!==true||result.addonRequestId!==current.addonReceipt.requestId))return;
    if(!['full','delta'].includes(result.messagesMode))throw new Error('Не получена история.');
    if (session!==current) return;
    const owner=getOrder(current.access.orderId);
    if (!owner||owner.chatToken!==current.access.chatToken||owner.syncState==='unavailable')return;
    const serverRows=validatedChatRows(result.messages,current.access);
    const peerConfirmed=current.peerGate&&result.messagesMode==='full'&&result.order.createdAt===current.birth&&
      result.summary.isActive===true&&api.paymentSatisfied(result,!api.nativeAuthority());
    if(result.messagesMode==='delta'){
      const cached=readCachedChat(current.access);
      if(!cached?.active||!result._historyBase||!cached.messages.some(row=>row.messageId===result._historyBase))
        throw Object.assign(new Error('Не удалось объединить историю.'),{code:'NETWORK_ERROR'});
    }
    // Older servers omit historyCursor. Derive it only from the authoritative
    // response, never from merged realtime messages.
    result={...result,_serverRows:serverRows,historyCursor:typeof result.historyCursor==='string'
      ?result.historyCursor:serverRows.at(-1)?.messageId||result._historyBase||''};
    if(result.message){
      const sent=validatedChatRows([result.message],current.access);
      result.messages=window.FlowerPocketBase.mergeMessages(serverRows,sent);
    }
    if(result.summary.isActive===true&&window.FlowerPocketBase){
      const cached=readCachedChat(current.access),state=chatFacts(owner);
      // A history request started before the SSE event must not erase the
      // message already delivered to the screen.
      result={...result,messages:window.FlowerPocketBase.mergeMessages(
        window.FlowerPocketBase.mergeMessages(cached?.active?cached.messages:[],result.messages),[...state.rows.values()])};
    }else if(result.summary.isActive!==true)realtimeChats.delete(current.access.orderId);
    updateOrder(current.access,result);
    const confirmedWatch=healthyChatWatch(current.access);
    if(confirmedWatch&&!summaryDirty.has(current.access.orderId))confirmedWatch.summaryKnown=true;
    if(session!==current)return;
    current.active=result.summary.isActive===true;
    if(current.active){
      current.startChoice=false;current.detailsPending=false;
      if(starterMode==='addon')acceptAddonReply(current,result);
      else if(starterMode)acceptStarterReply(current,result,starterMode);
      // Another tab may already have activated this chat. No artificial replay.
      if(current.starterIntro&&!current.starterIntro.eventId)clearStarterIntro(current);
    }
    current.historyVerified=true;
    current.pollFailures=0;
    current.canCompose=current.active||!current.receiptPending;
    // Old cached read flags are not a reason to mark the whole chat again.
    const reconciled=getOrder(current.access.orderId);
    const serverReadAt=reconciled?chatFacts(reconciled).serverReadAt:0;
    const incomingAt=time(result.summary.lastIncomingAt??result.summary.lastAt);
    // A local preview may have been read while the network was down. Keep
    // publishing that receipt until Sheets confirms it, but ignore old counts
    // once the server's own acknowledgement covers the incoming message.
    const outstanding=incomingAt&&incomingAt<=serverReadAt?0:Number(result.summary.unread)||0;
    current.unread=Math.max(outstanding,reconciled?Number(summaryView(reconciled).unread)||0:0);
    if(current.active&&!current.initialWaiting&&!document.hidden)rememberRead(getOrder(current.access.orderId));
    renderHistory(current,result.messages);
    if(peerConfirmed)current.peerGate=false;
    saveConfirmedHistory(current.access,result);
    refreshAttachmentHint(current);
    pullPendingRealtimeText(current);
    const order=getOrder(current.access.orderId);
    updateChatHeader(order);
    if (!current.active&&current.receiptPending) {
      showChatError('Сервер не подтвердил активацию чата.');
    } else {
      const firstActivation=current.receiptPending&&current.firstChatDraft;
      if (current.receiptPending) {
        // Только подтверждённая история активного чата завершает отправку.
        // При потере ответа итоговая карточка остаётся для безопасного повтора.
        current.receiptPending=false;
        // Delivery already retired only this exact receipt. A newer receipt is never closed here.
      }
      const pending=readPendingChat(current.access.orderId);
      showChatError('');
      configureComposer(current);scheduleRealtimeFlush();
      if(pending&&!pending.invalid){
        // A text queued during activation takes priority over chat_read.
        if(firstActivation&&!pending.attachment){
          await drainChat(current);
          if(session!==current)return;
        }else queueChatDrain(current,0);
      }
      if(current.active)void maybeShowChatPush(current);
      else closeChatPushPrompt();
      await markChatRead(current);
    }
  }
  async function loadChat(current,action=current.detailsPending?'chat_payment_details':current.receiptPending?'chat_activate':'chat_history',manualActivation=false) {
    if (session!==current||current.warning)return;
    if(action==='chat_activate'||action==='chat_payment_details')return requestReliableActivation(current,action,manualActivation);
    if(current.loading||current.busy||current.reliableKey||document.hidden||navigator.onLine===false)return;
    const owner=currentRealtimeOrder(current);
    if(!owner)return;
    stopChatPolling();
    current.loading=true;
    const epoch=current.historyEpoch;
    const syncWatch=healthyChatWatch(current.access),syncGeneration=syncWatch?.generation;
    if (!current.hasHistory) $('orderChatLoading').hidden=false;
    configureComposer(current);
    const before=owner;
    try {
      // A joined request may predate the current SSE signal. Leave it queued in
      // that case; one fresh authoritative read follows, never a parallel read.
      if(!historyRequests.has(historyRequestKey(current.access)))consumeRealtimeSignals(current.access.orderId);
      const result=await fetchChatHistory(current.access);
      if(session!==current||current.historyEpoch!==epoch||currentRealtimeOrder(current)?.createdAt!==before.createdAt)return;
      await acceptHistory(current,result);
      if(session===current&&current.historyEpoch===epoch&&current.historyVerified&&
         syncWatch&&healthyChatWatch(current.access)===syncWatch&&syncWatch.generation===syncGeneration&&
         !hasRealtimeSignal(current.access.orderId))syncWatch.synced=true;
    } catch (error) {
      if (session===current&&current.historyEpoch===epoch&&currentRealtimeOrder(current)?.createdAt===before.createdAt) {
        if(current.starterIntro?.mode==='addon')clearStarterIntro(current,true);
        if(error?.code==='ORDER_NOT_FOUND') {
          // Запоздалый ответ не стирает карточку и переписку, если после
          // начала запроса уже пришёл более свежий подтверждённый снимок.
          if(!forgetConfirmedDeletedOrder(before))void refreshSummaries();
          return;
        }
        if(error?.code==='CHAT_ACCESS_DENIED'){
          rejectChatAccess(current,before);
          return;
        }
        const prior=getOrder(current.access.orderId);
        const temporary=api.isTemporaryReadFailure(error)||error?.code==='FLOWER_ORDER_API';
        if(action==='chat_history'&&!current.receiptPending&&temporary&&
           prior?.chatToken===current.access.chatToken&&prior.syncState!=='unavailable') {
          // Временная ошибка фонового чтения — не отмена доступа и не
          // новое состояние заказа. Успешный ответ или отправка сбросят счётчик.
          current.pollFailures++;
          current.active=prior.chatActive===true;
          current.canCompose=true;
          current.waitingForHistory=!current.hasHistory;
          if(!readPendingChat(current.access.orderId))showChatError('');
          return;
        }
        current.pollFailures++;
        current.active=false;
        current.canCompose=false;
        current.firstChatDraft=false;
        current.historyVerified=false;
        if(!current.hasHistory) {
          messagesEl.replaceChildren();current.renderedChat=null;
          clearStarterIntro(current);current.initialHistory=null;
        }
        if (!temporary&&prior===before && prior?.chatToken===current.access.chatToken) {
          try {replaceOnlineSavedOrders(savedOrders.map(order=>order===prior?
            {...order,syncState:'stale'}:order));} catch { /* Оставляем ключ. */ }
        }
        updateChatHeader(getOrder(current.access.orderId));
        showChatError(errorText(error),()=>void loadChat(current,action));
      }
    } finally {
      current.loading=false;
      if(session===current){
        $('orderChatLoading').hidden=!current.waitingForHistory||current.hasHistory;
        configureComposer(current);
        scheduleChatPolling(current);
      }
    }
  }
  attachButton.addEventListener('click',()=>{if(!fileInput.disabled)fileInput.click();});
  fileInput.addEventListener('change',async()=>{
    const current=session,file=fileInput.files?.[0];
    if (!current || !file) return;
    if (fileInput.disabled||current.warning||!allowedFiles.has(file.type)||!file.size||
        (file.type==='application/pdf'&&file.size>ATTACHMENT_FILE_MAX)) {
      clearFile(current);configureComposer(current);showChatError('Выберите JPEG, PNG, WebP или PDF. Максимум 1 МБ на файл.');return;
    }
    const generation=(current.fileGeneration||0)+1;
    current.fileGeneration=generation;current.file=null;current.preparingFile=true;
    $('orderChatFileName').textContent=file.name;$('orderChatFilePreview').hidden=false;
    showChatError('');configureComposer(current);
    try {
      const prepared=await encodeFile(file);
      if(session===current&&current.fileGeneration===generation)current.file=prepared;
    } catch (error) {
      if(session===current&&current.fileGeneration===generation){clearFile(current);showChatError(errorText(error));}
    } finally {
      if(session===current){
        if(current.fileGeneration===generation)current.preparingFile=false;
        configureComposer(current);
      }
    }
  });
  $('removeOrderChatFile').addEventListener('click',()=>{if(session){clearFile(session);configureComposer(session);}});
  async function encodeFile(file) {
    const limit=ATTACHMENT_FILE_MAX;
    let blob=file,name=file.name;
    if(file.type!=='application/pdf'&&file.size>limit){
      let decoded,close=()=>{};
      try{
        try{decoded=await createImageBitmap(file,{imageOrientation:'from-image'});close=()=>decoded.close?.();}
        catch{
          const url=URL.createObjectURL(file);close=()=>URL.revokeObjectURL(url);
          decoded=new Image();await new Promise((resolve,reject)=>{decoded.onload=resolve;decoded.onerror=reject;decoded.src=url;});
        }
        let w=decoded.width||decoded.naturalWidth,h=decoded.height||decoded.naturalHeight;
        const ratio=Math.min(1,1600/Math.max(w,h));w=Math.max(1,Math.round(w*ratio));h=Math.max(1,Math.round(h*ratio));
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
        if(!ctx)throw Error('Не удалось подготовить фото.');
        // Botanical Attachment Fix 1.0: Safari may decode WebP but return PNG
        // when asked to encode it. Keep the actual MIME and fall back to JPEG.
        const target=Math.min(limit,350*1024);
        let quality=.84,mime='image/webp',best=null;
        const encode=async type=>{
          try{
            const result=await new Promise(resolve=>canvas.toBlob(resolve,type,quality));
            return result?.type===type&&result.size>0?result:null;
          }catch{return null;}
        };
        try{
          for(let i=0;i<10;i++){
            canvas.width=w;canvas.height=h;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(decoded,0,0,w,h);
            let candidate=await encode(mime);
            if(!candidate&&mime==='image/webp'){
              mime='image/jpeg';candidate=await encode(mime);
            }
            if(!candidate)break;
            if(!best||candidate.size<best.size)best=candidate;
            if(candidate.size<=target)break;
            if(quality>.54)quality-=.08;else{w=Math.max(1,Math.round(w*.84));h=Math.max(1,Math.round(h*.84));}
          }
        }finally{canvas.width=0;canvas.height=0;}
        if(!best)throw Error('Не удалось сжать фото. Попробуйте выбрать другое фото или скриншот.');
        blob=best;
        name=(file.name||'Изображение').replace(/\.[^.]+$/,'')+(blob.type==='image/webp'?'.webp':'.jpg');
      }finally{close();}
    }
    if(!blob||blob.size>limit)throw Error('Размер файла превышает 1 МБ.');
    const bytes=new Uint8Array(await blob.arrayBuffer());
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return {mime:blob.type,fileName:name,base64:btoa(binary)};
  }
  function showPausedChat(current){
    if(session!==current)return;
    showChatError('Нет подтверждения отправки. Сообщение сохранено на этом устройстве.',
      ()=>{if(session===current)void drainChat(current,true);});
  }
  function updateChatPending(id,messageId,changes){
    const rows=readPendingChats(id),index=rows.findIndex(row=>row.clientMessageId===messageId);
    if(index<0)return null;
    const updated={...rows[index],...changes};
    rows[index]=updated;writePendingChats(id,rows);return updated;
  }
  function showRejectedChat(current,pending){
    if(session!==current)return;
    const file=Boolean(pending.attachment),id=current.access.orderId;
    const reasons={FILE_TOO_LARGE:'Файл слишком большой.',FILE_TYPE_NOT_SUPPORTED:'Этот формат файла не поддерживается.',
      ATTACHMENT_LIMIT:'Достигнут лимит вложений.',ATTACHMENTS_DISABLED:'Вложения сейчас недоступны.',
      MESSAGE_CONFLICT:'Сервис не подтвердил содержимое сообщения.'};
    showChatError((reasons[pending.rejected]||'Сервис отклонил сообщение.')+
      (file?' Выберите другое вложение.':' Проверьте текст перед новой отправкой.'),()=>{
      if(session!==current||readPendingChat(id)?.clientMessageId!==pending.clientMessageId)return;
      if(pending.text&&input.value.trim()){showChatError('Сначала сохраните набранный текст.');return;}
      removePendingChat(id,pending.clientMessageId);
      if(pending.text)input.value=pending.text;
      renderHistory(current,current.initialHistory||[]);configureComposer(current);
      showChatError(file?'Выберите файл заново или отправьте текст.':'Проверьте текст и отправьте его сами.');queueChatDrain(current,0);
    });
  }
  function queueChatDrain(current,delay){
    const id=current.access.orderId,worker=chatOutbox.get(id),pending=readPendingChat(id);
    if(!current.canCompose||current.receiptPending||current.warning||current.startChoice||current.detailsPending||worker?.busy||worker?.drainTimer||
       getOrder(id)?.chatToken!==current.access.chatToken||!pending||pending.invalid)return;
    if(pending.rejected){showRejectedChat(current,pending);return;}
    if(pending.retryFailures>=CHAT_AUTOMATIC_ATTEMPTS){showPausedChat(current);return;}
    chatOutbox.set(id,current);
    if(document.hidden||navigator.onLine===false)return;
    current.drainTimer=setTimeout(()=>{current.drainTimer=null;void drainChat(current);},Math.max(delay,Math.min(270000,pending.retryAt-Date.now())));
  }
  async function drainChat(current,manual=false,renderedId=null){
    const id=current.access.orderId,worker=chatOutbox.get(id);
    if(document.hidden||!current.canCompose||current.receiptPending||current.busy||current.warning||current.startChoice||current.detailsPending||
       (worker!==current&&(worker?.busy||worker?.drainTimer)))return;
    const before=getOrder(id);
    if(!before||before.chatToken!==current.access.chatToken||before.syncState==='unavailable'){
      if(worker===current)chatOutbox.delete(id);
      return;
    }
    const pending=readPendingChat(id);
    if(!pending||pending.invalid){if(worker===current)chatOutbox.delete(id);return;}
    if(pending.rejected){showRejectedChat(current,pending);return;}
    if(pending.ownerBirth&&pending.ownerBirth!==before.createdAt)return;
    if(!manual&&pending.retryFailures>=CHAT_AUTOMATIC_ATTEMPTS){showPausedChat(current);return;}
    if(!manual&&pending.retryAt>Date.now()){queueChatDrain(current,0);return;}
    if(navigator.onLine===false){queueChatDrain(current,0);return;}
    const count=Math.min(CHAT_AUTOMATIC_ATTEMPTS,pending.retryFailures+1);
    try{
      if(!updateChatPending(id,pending.clientMessageId,{retryFailures:count,
        retryAt:Date.now()+(CHAT_RETRY_STEPS[count-1]||0)}))return;
    }catch{showPausedChat(current);return;}
    // Build the wire object explicitly: local retry state and identity never leave the device.
    const wirePending={clientMessageId:pending.clientMessageId,text:pending.text,createdAt:pending.createdAt,
      ...(pending.attachment?{attachment:pending.attachment}:{})};
    // С момента отправки поздний ответ более раннего чтения не может
    // перезаписать историю, подтверждённую отправкой сообщения.
    current.historyEpoch++;
    if(current.drainTimer){clearTimeout(current.drainTimer);current.drainTimer=null;}
    chatOutbox.set(id,current);
    if(session===current){stopChatPolling();showChatError('');}
    current.lastActivityAt=Date.now();
    current.busy=true;configureComposer(current);
    const attempt=(current.sendAttempt||0)+1;current.sendAttempt=attempt;
    let permanent=false;
    try {
      current.inFlightMessageId=pending.clientMessageId;current.pendingAt=new Date().toISOString();
      if(session===current&&renderedId!==pending.clientMessageId)renderHistory(current,current.initialHistory||[]);
      const watch=realtimeWatches.get(id);
      if(!api.nativeAuthority()&&!pending.attachment&&current.active&&watch?.role==='chat'&&
         watch.access.chatToken===current.access.chatToken&&watch.stop.sendText){
        const fast=await watch.stop.sendText(id,pending.clientMessageId,pending.text);
        const message=fast?.message;
        if(fast?.success===true&&confirmedOutboxRow(message,pending,id)){
          // PocketBase's committed queue is the safety net if this tab closes.
          // Archive immediately using the same immutable clientMessageId,
          // without making the composer or next message wait for Google.
          const owner=getOrder(id);
          if(owner?.chatToken===current.access.chatToken&&owner.syncState!=='unavailable')
            void api.post('chat_send',{...wirePending,...current.access,historyResponse:'receipt'}).catch(()=>{});
          if(current.sendAttempt!==attempt)return;
          removePendingChat(id,pending.clientMessageId);
          current.retryDelay=0;current.pushWelcomeAfterSend=true;
          if(!applyRealtimeMessage(id,textEvent(message))&&current.historyVerified){
            const rows=window.FlowerPocketBase.mergeMessages(current.initialHistory||[],[message]);
            current.initialHistory=rows;
            saveConfirmedHistory(current.access,{summary:{isActive:true},messages:rows});
          }
          return;
        }
      }
      const {base,body}=historyPayload(current.access);
      const result=belongs({...await api.post('chat_send',{...wirePending,...body},{foreground:session===current&&!document.hidden&&(manual||renderedId===pending.clientMessageId)}),_historyBase:base},current.access);
      if(current.sendAttempt!==attempt)return;
      if (!confirmedOutboxRow(result.message,pending,id,true))
        throw new Error('Не получено подтверждение отправки.');
      rememberSentAttachment(current,result.message,pending);
      removePendingChat(current.access.orderId,pending.clientMessageId);
      current.retryDelay=0;
      if (session===current) {
        if(result.summary.isActive===true)current.pushWelcomeAfterSend=true;
        await acceptHistory(current,result);
      } else {
        updateOrder(current.access,result);
        const serverRows=validatedChatRows(result.messages,current.access);
        saveConfirmedHistory(current.access,{...result,_serverRows:serverRows,
          historyCursor:typeof result.historyCursor==='string'?result.historyCursor:serverRows.at(-1)?.messageId||base||'',
          messages:window.FlowerPocketBase.mergeMessages(serverRows,[result.message])});
        if(session?.access.orderId===id&&session.access.chatToken===current.access.chatToken)realtimeSignal(id);
      }
    } catch (error) {
      if(current.sendAttempt!==attempt)return;
      if(error?.code==='ORDER_NOT_FOUND'&&forgetConfirmedDeletedOrder(before)){permanent=true;return;}
      if(error?.code==='CHAT_ACCESS_DENIED'){permanent=true;rejectChatAccess(current,before);return;}
      const http=Number(error?.httpStatus)||0;
      const transient=http?[408,425,429].includes(http)||http>=500:api.isTemporaryReadFailure(error);
      if(rejectedSendCodes.has(error?.code)||(!transient&&http>=400&&http<500)){
        permanent=true;
        const code=rejectedSendCodes.has(error.code)?error.code:'SEND_REJECTED';
        try{updateChatPending(id,pending.clientMessageId,{rejected:code});}catch{}
        showRejectedChat(current,{...pending,rejected:code});return;
      }
      // No new ID, no confirmation on error. Reservation was saved before the POST,
      // so losing the page in flight cannot replenish the automatic attempt budget.
      const remaining=readPendingChat(id);
      if(remaining?.clientMessageId!==pending.clientMessageId)return;
      if(!transient){
        try{updateChatPending(id,pending.clientMessageId,{retryFailures:CHAT_AUTOMATIC_ATTEMPTS,retryAt:0});}
        catch{permanent=true;}
        showPausedChat(current);
      }
    } finally {
      if(current.sendAttempt===attempt){
        current.inFlightMessageId=null;current.busy=false;
        if(chatOutbox.get(id)===current)chatOutbox.delete(id);
        if(session===current){
          if(current.historyVerified&&getOrder(current.access.orderId)?.syncState!=='unavailable')renderHistory(current,current.initialHistory||[]);
          configureComposer(current);scheduleChatPolling(current);
          void maybeShowChatPush(current);
        }
        const next=session?.access.orderId===id&&session.access.chatToken===current.access.chatToken?session:current;
        if(!permanent)queueChatDrain(next,0);
      }
    }
  }
  composer.addEventListener('submit',async event=>{
    event.preventDefault();
    const current=session;
    if(!current||current.warning||current.startChoice||current.detailsPending||(current.receiptPending?!current.firstChatDraft:!current.canCompose))return;
    const text=input.value.trim(),file=current.file;
    if(current.preparingFile&&!text)return;
    if(!text&&!file){await drainChat(current,true);return;}
    if(readPendingChat(current.access.orderId)?.invalid)return;
    let renderedId=null;
    try{
      const pending={clientMessageId:api.requestId(),text,createdAt:new Date().toISOString(),ownerBirth:getOrder(current.access.orderId)?.createdAt||''};
      if(file)pending.attachment=file;
      if(session!==current)return;
      writePendingChats(current.access.orderId,[...readPendingChats(current.access.orderId),pending]);
      input.value='';
      if(!current.preparingFile)clearFile(current);
      if(current.receiptPending&&!current.historyVerified&&current.previewRows)renderHistory(current,current.previewRows,true);
      else renderHistory(current,current.initialHistory||[]);
      renderedId=pending.clientMessageId;
    }catch(error){if(session===current)showChatError(errorText(error));}
    finally{if(session===current)configureComposer(current);}
    await drainChat(current,false,renderedId);
  });
  messagesEl.addEventListener('pointerdown',noteChatActivity,{passive:true});
  composer.addEventListener('pointerdown',noteChatActivity,{passive:true});
  input.addEventListener('input',()=>{
    noteChatActivity();
    if(session?.preparingFile)configureComposer(session);
  });
  input.addEventListener('blur',()=>{if(session)void maybeShowChatPush(session);});
  // Only on startup/first foreground; inspect scoped keys, never all histories, never poll.
  // Legacy outboxes without birth evidence retain their existing explicit-open behavior.
  let startupOutboxChecked=false;
  function recoverStartupOutbox(){
    if(startupOutboxChecked||document.hidden||api.clientChatClosed())return;
    startupOutboxChecked=true;
    try{
      for(let n=0;n<localStorage.length;n++){
        const key=localStorage.key(n),match=/^flowerOnlinePendingChatV1:(#[0-9]+)/.exec(key||'');
        if(!match||key!==pendingKey(match[1]))continue;
        const id=match[1],owner=getOrder(id),access=api.proof(owner);
        if(!access||owner.syncState==='unavailable'||owner.chatActive!==true||chatOutbox.has(id)||session?.access.orderId===id)continue;
        const head=readPendingChat(id);
        if(!head||head.invalid||head.rejected||head.retryFailures>=CHAT_AUTOMATIC_ATTEMPTS||
          !head.ownerBirth||head.ownerBirth!==owner.createdAt)continue;
        queueChatDrain({access,active:true,canCompose:true,historyEpoch:0},0);
      }
    }catch{/* Storage unavailable: never invent a message or send an untracked retry. */}
  }
  function wakeChatConnection(current){
    const id=current.access.orderId,worker=chatOutbox.get(id),head=readPendingChat(id);
    if(!head||head.invalid||head.rejected||worker?.busy||head.usedReconnect||
      head.retryFailures===0||head.retryFailures>=CHAT_AUTOMATIC_ATTEMPTS||head.retryAt<=Date.now())return;
    try{
      updateChatPending(id,head.clientMessageId,{usedReconnect:true,retryAt:0});
      if(worker?.drainTimer){clearTimeout(worker.drainTimer);worker.drainTimer=null;}
    }catch{/* Keep the persisted deadline if writing fails. */}
  }
  function resume(event) {
    if (!document.hidden) pushKeyCheckedAt = null;
    syncRealtimeWatches();
    if (document.hidden) {
      const intro=session?.starterIntro;
      if(intro){
        intro.immediate=true;
        if(intro.eventId)revealStarterReply(session,intro);
      }
      stopChatPolling();clearTimeout(realtimeTimer);realtimeTimer=null;
      // iOS may suspend SSE in the background without delivering onState(false).
      for(const watch of realtimeWatches.values()){watch.synced=false;watch.summaryKnown=false;watch.pendingTextsPulled=false;}
      return;
    }
    lastRealtimeResumeAt=Date.now();
    recoverStartupOutbox();
    resumeChannelIntents(event?.type==='online');
    const current=session&&!session.warning?session:null;
    if(event?.type==='online'&&navigator.onLine!==false){
      for(const waiting of new Set([current,...chatOutbox.values()]))if(waiting)wakeChatConnection(waiting);
    }
    if(current){
      const watch=healthyChatWatch(current.access);
      if(watch){watch.synced=false;watch.pendingTextsPulled=false;}
      pullPendingRealtimeText(current);
      // Reconcile on SSE-ready, or use the existing fallback if it stays down.
      const reconnecting=realtimeWatches.get(current.access.orderId);
      const deferUntilReady=current.historyVerified&&!current.receiptPending&&
        reconnecting?.role==='chat'&&reconnecting.generation>0&&!reconnecting.ready&&reconnecting.access.chatToken===current.access.chatToken;
      if(realtimeViewHeld(current))realtimeSignal(current.access.orderId);
      else if(deferUntilReady)scheduleChatPolling(current);
      else void loadChat(current,'chat_history');
      queueChatDrain(current,0);
    }
    const others=backgroundOrderWindow().filter(order=>order.orderId!==current?.access.orderId);
    if(summaryRequest){for(const order of others)if(!summaryCovers(order))summarySignal(order.orderId);}
    else if(others.length)void refreshSummaries(new Set(others.map(order=>order.orderId)));
    for(const waiting of chatOutbox.values())queueChatDrain(waiting,0);
    scheduleRealtimeFlush();
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('online',resume);
  // Some browser/PWA foreground transitions only deliver focus. Catch up stale
  // watches once; a verified healthy SSE connection does not generate reads.
  let realtimeFocusTimer=null,lastRealtimeResumeAt=0;
  window.addEventListener('focus',()=>{
    clearTimeout(realtimeFocusTimer);
    if(document.hidden||navigator.onLine===false||api.clientChatClosed())return;
    realtimeFocusTimer=setTimeout(()=>{
      realtimeFocusTimer=null;
      if(document.hidden||navigator.onLine===false||api.clientChatClosed()||Date.now()-lastRealtimeResumeAt<1000)return;
      syncRealtimeWatches();let catchup=false;
      for(const order of backgroundOrderWindow()){
        const watch=realtimeWatches.get(order.orderId),current=session?.access.orderId===order.orderId?session:null;
        if(current&&!current.warning&&(current.active||order.chatActive)){
          if((!current.historyVerified||!watch?.ready||!watch.synced||order.syncState==='stale')&&!current.loading){realtimeSignal(order.orderId);catchup=true;}
        }else if(!summaryCovers(order)&&(!watch?.ready||!watch.summaryKnown||order.syncState==='stale')){summarySignal(order.orderId);catchup=true;}
      }
      if(catchup)lastRealtimeResumeAt=Date.now();
      scheduleRealtimeFlush();
    },180);
  });
  function savedOrdersFromOtherTab() {
    return loadSavedOrders({fromOtherTab:true}).map(incoming=>{
      const cachedState=incoming.syncState;
      const cached={...incoming,syncState:'stale'};
      const current=getOrder(incoming.orderId);
      // The other tab can share a snapshot, but not establish a new order identity
      // or overturn an access denial verified in this tab.
      if(!current||current.chatToken!==incoming.chatToken||current.createdAt!==incoming.createdAt)return cached;
      if(current.syncState==='unavailable')return current;
      const at=Date.parse(incoming.revision),floor=Date.parse(current.revision);
      const payment=currentPaymentFacts(current);
      if(!Number.isFinite(at)||at<floor||at<(payment?.at||0))return current;
      if(cachedState!=='confirmed')return at===floor?current:cached;
      const {total,prepayment,debt,status,issued}=incoming;
      if(debt!==Math.max(0,Math.round((total-prepayment)*100)/100)||
         status!==(issued?'issued':prepayment>0?(debt>0?'debt':'paid'):'unpaid')||
         (payment?.at===at&&(payment.status!==status||payment.total!==total||
           payment.prepayment!==prepayment||payment.debt!==debt||
           payment.items!==incoming.totalItems||payment.varieties!==incoming.items.length)))return current;
      try{
        const [verified]=api.mergeOrder([],{...incoming,itemCount:incoming.totalItems,
          varietyCount:incoming.items.length},{chatToken:incoming.chatToken});
        if(at===floor&&orderSignature(verified)!==orderSignature({...current,phone:'',syncState:'confirmed'}))return current;
        // Keep chat metadata from the existing shared-cache path; take order facts
        // only from the same complete, validated snapshot.
        const {phone,requestIds,...snapshot}=verified;
        return {...incoming,...snapshot};
      }catch{return current;}
    });
  }
  window.addEventListener('storage',event=>{
    if(event.key===SAVED_ORDERS_KEY) {
      replaceOnlineSavedOrders(savedOrdersFromOtherTab(),{persist:false});
      if(session&&getOrder(session.access.orderId)?.chatToken!==session.access.chatToken)closeChat();
      // Обычный интервал подтвердит состояние. Не запускаем циклический
      // опрос между двумя вкладками в ответ на каждую запись localStorage.
    } else if(event.key===PENDING_ORDER_REQUEST_KEY) {renderSavedOrdersSummary();updateTools();}
    else if(event.key&&event.key.startsWith('flowerChatReadV1:'+api.seasonId+':')) {
      const order=savedOrders.find(row=>readMessagesKey(row.orderId)===event.key);
      if(order&&order.syncState!=='unavailable'){
        mergeStoredChatRead(order.orderId,chatFacts(order));
        paintChatSummary();
      }
    }
  });
  let legacyFallbackTick=0;
  setInterval(()=>{
    if(!api.nativeAuthority()&&++legacyFallbackTick%2!==0)return;
    if(document.hidden||Date.now()<summaryFallbackAfter)return;
    const ids=new Set(backgroundOrderWindow().filter(order=>{
      const watch=realtimeWatches.get(order.orderId),active=session?.access.orderId===order.orderId&&!session.warning;
      return (!watch?.ready&&!active)||(watch?.ready&&watch.summaryKnown===false&&(!active||watch.synced));
    }).map(order=>order.orderId));
    if(ids.size)void refreshSummaries(ids);
  },15000);
  // The URL remains the single one-shot notification intent (also used on
  // a true cold launch). A warm click only changes history state, never reloads.
  let notificationObserver=null;
  function clearNotificationObserver(){
    notificationObserver?.disconnect();notificationObserver=null;
  }
  function waitForNotificationModal(){
    if(notificationObserver)return;
    notificationObserver=new MutationObserver(openNotificationChat);
    const nodes=new Set([...accessibleDialogs,...document.querySelectorAll('dialog'),$('orderChatAttachmentViewer')]);
    for(const node of nodes)if(node)notificationObserver.observe(node,{attributes:true,attributeFilter:['style','hidden','open']});
  }
  function openNotificationChat(){
    const url=new URL(window.location.href);
    const orderId=url.searchParams.get('chat');
    if(orderId===null){clearNotificationObserver();return;}
    if(document.hidden)return; // A focused suspended page may resume a tick later.
    const order=getOrder(orderId);
    const canOpen=api.proof(order)&&order.syncState!=='unavailable'&&!api.clientChatClosed();
    const alreadyOpen=canOpen&&session?.access.orderId===orderId&&session.access.chatToken===order.chatToken&&visible(chatModal);
    if(canOpen&&!alreadyOpen){
      // Never discard an unfinished checkout, receipt, unsent chat draft or
      // native/attachment dialog just because a notification was tapped.
      const blocked=accessibleDialogs.some(node=>node!==chatModal&&node!==$('savedOrdersModal')&&isDialogVisible(node))||
        Boolean(document.querySelector('dialog[open]'))||visible($('orderChatAttachmentViewer'))||
        (session&&visible(chatModal)&&(session.receiptPending||session.busy||session.preparingFile||session.file||input.value.trim()));
      if(blocked){waitForNotificationModal();return;}
    }
    clearNotificationObserver();
    url.searchParams.delete('chat');
    window.history.replaceState(window.history.state,'',url);
    if(alreadyOpen)return; // Preserve this very chat's scroll, draft and outbox.
    if(canOpen)void openChat(orderId,false);
    else if(api.isOrderId(orderId))showToast(api.clientChatClosed()
      ?'Срок переписки этого сезона закончился.':order?.syncState==='unavailable'
      ?'Заказ недоступен.':'Восстановите доступ к заказу, чтобы открыть чат.');
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)openNotificationChat();});
  navigator.serviceWorker?.addEventListener('message',event=>{
    const data=event.data,port=event.ports?.[0];
    if(!navigator.serviceWorker.controller||event.source!==navigator.serviceWorker.controller||data?.type!=='flower-notification-prepare'||
      data.version!==1||!api.isOrderId(data.orderId)||!port)return;
    const {orderId}=data;
    // Do not open anything until the same, private channel commits.
    // If the worker falls back to navigation, a delayed prepare is harmless.
    const timer=setTimeout(()=>port.close(),5000);
    port.onmessage=commit=>{
      clearTimeout(timer);port.close();
      if(commit.data?.type!=='flower-notification-open'||commit.data.version!==1||commit.data.orderId!==orderId)return;
      const url=new URL(location.href);
      url.searchParams.set('chat',orderId);
      history.replaceState(history.state,'',url);
      openNotificationChat();
    };
    try{port.postMessage({type:'flower-notification-ready',version:1,orderId});}
    catch{clearTimeout(timer);port.close();}
  });
  updateTools();renderSavedOrdersSummary();void refreshSummaries();syncRealtimeWatches();
  // A retired/closed page must still learn about a new generation once on open.
  if(api.clientChatClosed()&&(savedOrders.length||api.clientCacheRetired()))void api.getConfig().catch(()=>{});
  setTimeout(recoverStartupOutbox,0);
  if(!savedSheetMode&&visible(sheetModal)&&pendingReceiptChannel(getOrder(lastOrderId)))void openChat(lastOrderId,false,true);
  setTimeout(()=>resumeChannelIntents(true),0);
  window.addEventListener('pageshow',e=>resumeChannelIntents(e.persisted===true));
  queueMicrotask(openNotificationChat);
})();
;

/* ========== 12. flower-experience.js ========== */
/* Flower catalog UI: reuse the catalog's existing data and cart update path. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function initLoaderGlassDock() {
    const screen = $('loadingScreen');
    if (!screen || typeof MutationObserver !== 'function') return;

    // Наблюдаем только визуальный момент уже существующего перелёта.
    // Не меняем ни загрузку товаров/фото, ни время анимации тюльпана.
    const dock = () => {
      if (!screen.isConnected) { observer.disconnect(); return; }
      if (!screen.classList.contains('is-finishing')) return;
      observer.disconnect();
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
      const header = document.querySelector('.header');
      const rect = header?.getBoundingClientRect();
      if (!rect || !(rect.width > 0 && rect.height > 0)) return;
      const origin = screen.getBoundingClientRect();
      const geometry = {
        left: rect.left - origin.left, top: rect.top - origin.top,
        width: rect.width, height: rect.height,
      };
      for (const [name, value] of Object.entries(geometry)) {
        screen.style.setProperty('--flower-loader-dock-' + name, value + 'px');
      }
      screen.style.setProperty('--flower-loader-dock-radius', getComputedStyle(header).borderRadius || 'var(--radius-panel)');
    };
    const observer = new MutationObserver(dock);
    observer.observe(screen, {attributes: true, attributeFilter: ['class']});
    if (screen.parentElement) observer.observe(screen.parentElement, {childList: true});
    dock();
  }
  initLoaderGlassDock();

  const mainButton = $('openCartBtn');
  const mainCount = $('cartCount'), mainPrice = $('cartPrice');
  const mini = $('flowerMiniCart'), miniButton = $('flowerMiniCartButton');
  const miniCount = $('flowerMiniCount'), miniPrice = $('flowerMiniPrice');
  const categoryMenu = $('flowerCategoryMenu'), categoryToggle = $('flowerCategoryToggle');
  const categoryName = $('flowerCategoryName');
  const categoryLabel = $('flowerCategoryLabel');
  const numbersById = new Map();
  const decoratedProductCards = new WeakSet();
  let numberedProducts = null;
  if (!mainButton || !mini) return;

  function syncMiniCart() {
    miniCount.textContent = mainCount.textContent.trim();
    miniPrice.textContent = mainPrice.textContent.trim();
    miniButton.setAttribute('aria-label', 'Корзина: ' + miniCount.textContent + ', ' + miniPrice.textContent);
  }
  function updateMiniCartVisibility() {
    const rect = mainButton.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const mainVisible = rect.width > 0 && center >= 0 && center <= window.innerHeight;
    mini.hidden = mainVisible;
    document.body.classList.toggle('flower-mini-cart-visible', !mainVisible);
  }
  function initMiniCart() {
    miniButton.addEventListener('click', event => openCartFrom(miniButton, event));
    const totalsObserver = new MutationObserver(syncMiniCart);
    for (const node of [mainCount, mainPrice]) totalsObserver.observe(node, {childList: true, characterData: true, subtree: true});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(updateMiniCartVisibility, {threshold: [0, .5, 1]}).observe(mainButton);
    } else {
      window.addEventListener('scroll', updateMiniCartVisibility, {passive: true});
    }
    window.addEventListener('resize', updateMiniCartVisibility);
    syncMiniCart();
    updateMiniCartVisibility();
  }

  function initCartClear() {
    const button = $('clearCartBtn'), dialog = $('clearCartDialog');
    const canClear = () => {
      if (getTopVisibleDialog() !== cartModal || cartModal.classList.contains('flower-overlay-closing') || !cart.length) return false;
      if (orderSending || readPendingOrderRequest()) {
        showToast('Дождитесь подтверждения текущего заказа');
        return false;
      }
      return true;
    };
    const sync = () => {
      button.hidden = !cart.length;
      if (dialog.open && (button.hidden || !isDialogVisible(cartModal))) dialog.close();
    };
    const observer = new MutationObserver(sync);
    observer.observe($('cartItems'), {childList: true});
    observer.observe(cartModal, {attributes: true, attributeFilter: ['style']});
    sync();

    button.addEventListener('click', () => {
      window.FlowerUI.afterPanelPress(button, () => {
        if (!dialog.open && canClear()) dialog.showModal();
      });
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation();
    });
    $('clearCartNo').addEventListener('click', () =>
      window.FlowerUI.afterPanelPress($('clearCartNo'), () => { if (dialog.open) dialog.close(); }));
    $('clearCartYes').addEventListener('click', () => {
      if (!dialog.open) return;
      dialog.close();
      if (!canClear()) return;
      cart = [];
      rejectedOrderItems = [];
      if (cartRemovalNotices.length) $('dismissCartRemovalNotice').click();
      updateCart();
      $('cartBackBtn').focus({preventScroll: true});
      showToast('Корзина очищена');
    });
  }

  function syncCategorySelection() {
    categoryName.textContent = categoryLabel.textContent.trim() || 'Все цветы';
    categoryToggle.setAttribute('aria-label', 'Выбрать раздел. ' + categoryName.textContent);
  }
  function closeCategoryMenu(restoreFocus = false) {
    categoryMenu.open = false;
    categoryToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) categoryToggle.focus({preventScroll: true});
  }
  function initCategoryMenu() {
    const panel = categoryMenu.querySelector('.flower-category-panel');
    const hint = document.createElement('button');
    hint.type = 'button';
    hint.className = 'flower-category-scroll-hint';
    hint.textContent = 'Ещё ↓';
    hint.setAttribute('aria-label', 'Прокрутить список к следующим категориям');
    hint.disabled = true;
    hint.setAttribute('aria-hidden', 'true');
    // Scoped styles: no separate CSS file needs to be replaced.
    const hintStyles = document.createElement('style');
    hintStyles.textContent = `
      .flower-category-panel .flower-category-scroll-hint {
        position: sticky;
        bottom: -4px;
        z-index: 2;
        display: block;
        width: 100%;
        box-sizing: border-box;
        margin: 0;
        padding: 10px 0 8px;
        text-align: center;
        font: inherit;
        font-size: 14px;
        letter-spacing: 0.5px;
        font-weight: 700;
        color: #40553a;
        background: rgba(215, 225, 205, 0.85);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(100, 125, 80, 0.12);
        border-radius: 12px;
        cursor: pointer;
        touch-action: manipulation;
        pointer-events: auto;
        transition: opacity 0.2s ease, transform 0.15s ease;
      }
      .flower-category-panel .flower-category-scroll-hint:active:not(:disabled) {
        transform: scale(0.97);
      }
      .flower-category-panel .flower-category-scroll-hint:focus-visible {
        outline: 2px solid #40553a;
        outline-offset: -3px;
      }
      .flower-category-panel .flower-category-scroll-hint:disabled {
        opacity: 0;
        pointer-events: none;
        cursor: default;
      }
      @media (prefers-reduced-motion: reduce) {
        .flower-category-panel .flower-category-scroll-hint {
          transition: none;
        }
      }
    `;
    document.head.appendChild(hintStyles);
    panel.appendChild(hint);

    const updateScrollHint = () => {
      const hasMore = categoryMenu.open &&
        panel.scrollHeight - panel.scrollTop - panel.clientHeight > 5;
      hint.disabled = !hasMore;
      hint.setAttribute('aria-hidden', String(!hasMore));
    };
    const updatePanelHeight = () => {
      if (!categoryMenu.open) return;
      const top = categoryToggle.getBoundingClientRect().bottom + 8;
      const available = window.innerHeight - top - (mini.hidden ? 16 : 90);
      panel.style.maxHeight = Math.max(0, Math.min(520, available)) + 'px';
      requestAnimationFrame(updateScrollHint);
    };
    hint.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (hint.disabled) return;
      panel.scrollBy({
        top: Math.max(1, Math.floor(panel.clientHeight * 0.8)),
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth',
      });
    });
    panel.addEventListener('scroll', updateScrollHint, { passive: true });
    window.addEventListener('resize', updatePanelHeight);
    const categoryList = $('flowerCategories');
    if (categoryList) {
      new MutationObserver(() => requestAnimationFrame(updateScrollHint))
        .observe(categoryList, {childList: true, subtree: true});
    }
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(updateScrollHint);
      observer.observe(panel);
      if (categoryList) observer.observe(categoryList);
    }
    new MutationObserver(syncCategorySelection).observe(categoryLabel, {childList: true, characterData: true, subtree: true});
    categoryToggle.addEventListener('click', event => {
      event.preventDefault();
      window.FlowerUI.afterPanelPress(categoryToggle, () => {
        categoryMenu.open = !categoryMenu.open;
        categoryToggle.setAttribute('aria-expanded', String(categoryMenu.open));
      });
    });
    categoryMenu.addEventListener('toggle', () => {
      categoryToggle.setAttribute('aria-expanded', String(categoryMenu.open));
      if (categoryMenu.open) updatePanelHeight();
      else updateScrollHint();
    });
    document.addEventListener('click', event => {
      if (categoryMenu.open && !categoryMenu.contains(event.target)) closeCategoryMenu();
    }, true);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !categoryMenu.open) return;
      event.preventDefault();
      closeCategoryMenu(true);
    });
    syncCategorySelection();
  }

  function productNumber(id, index) {
    // Examples until the table supplies numeric item IDs.
    const examples = {CL01: '2', CL02: '3', PT01: '4', CL03: '10', PT02: '13', CL04: '14', PT03: '15', BG01: '16', LB01: '17', LB02: '18'};
    return /^\d+$/.test(String(id)) ? String(id) : examples[id] || String(index + 1);
  }
  function prefixTitle(title, number) {
    if (!title || !number) return;
    let prefix = title.querySelector('.flower-product-number');
    if (!prefix) {
      prefix = document.createElement('span');
      prefix.className = 'flower-product-number';
      title.prepend(prefix, document.createTextNode(' '));
    }
    prefix.textContent = number;
    prefix.setAttribute('aria-label', 'Номер ' + number);
  }
  function decorateCartNumbers() {
    if (typeof cart === 'undefined') return;
    const ordered = getItemsInCatalogOrder(cart);
    $('cartItems').querySelectorAll('.cart-item').forEach((row, index) => {
      prefixTitle(row.querySelector('.cart-item-title'), numbersById.get(String(ordered[index]?.id)));
    });
  }
  function decorateProductNumbers() {
    // Keep numbers for every product, even those not yet rendered or filtered out.
    if (typeof products !== 'undefined' && numberedProducts !== products) {
      numberedProducts = products;
      numbersById.clear();
      products.forEach((product, index) => numbersById.set(String(product.id), productNumber(product.id, index)));
    }
    $('catalog').querySelectorAll('.product').forEach((card, index) => {
      if (decoratedProductCards.has(card)) return;
      decoratedProductCards.add(card);
      const number = numbersById.get(card.dataset.productId) || productNumber(card.dataset.productId, index);
      numbersById.set(card.dataset.productId, number);
      card.dataset.flowerNumber = number;
      prefixTitle(card.querySelector('.product-title'), number);
      const name = card.dataset.flowerName || card.getAttribute('aria-label');
      card.dataset.flowerName = name;
      card.setAttribute('aria-label', number + ' ' + name);
      card.querySelector('.product-right .plus')?.setAttribute('aria-label', 'Увеличить количество: ' + number + ' ' + name);
      card.querySelector('.product-right .minus')?.setAttribute('aria-label', 'Уменьшить количество: ' + number + ' ' + name);
      card.querySelector('.product-right .qty-value')?.setAttribute('aria-live', 'polite');
    });
    decorateCartNumbers();
  }
  function initProductNumbers() {
    new MutationObserver(decorateProductNumbers).observe($('catalog'), {childList: true});
    new MutationObserver(decorateCartNumbers).observe($('cartItems'), {childList: true});
    document.addEventListener('click', event => {
      const card = event.target.closest?.('.product');
      if (card) $('popup').dataset.flowerNumber = card.dataset.flowerNumber;
    }, true);
    new MutationObserver(() => prefixTitle($('popupTitle'), $('popup').dataset.flowerNumber)).observe($('popupTitle'), {childList: true});
    decorateProductNumbers();
  }

  function createCartFlower(index) {
    const variants = [
      {kind: 'pink', petals: 5, rx: 5.9, ry: 7.4, color: '#ed91af', accent: '#e875a0', line: '#ce6490', center: '#ffdf79'},
      {kind: 'sun', petals: 8, rx: 3.7, ry: 7.5, color: '#ffd36b', accent: '#f5be4e', line: '#dba445', center: '#b97932'},
      {kind: 'lilac', petals: 5, rx: 5.8, ry: 7.6, color: '#b6a0e1', accent: '#a68bd6', line: '#8e75ba', center: '#fff0ad'},
      {kind: 'blue', petals: 6, rx: 4.8, ry: 7.4, color: '#91c6ef', accent: '#76b3df', line: '#669dcb', center: '#ffe6a1'},
      {kind: 'daisy', petals: 8, rx: 3.5, ry: 7.5, color: '#fffef6', accent: '#f5f4e6', line: '#bbc6a6', center: '#edba45'},
      {kind: 'coral', petals: 5, rx: 6, ry: 7.3, color: '#ffa58d', accent: '#f58b76', line: '#df7665', center: '#fff1b1'},
    ];
    const variant = variants[index % variants.length];
    const namespace = 'http://www.w3.org/2000/svg';
    const flower = document.createElementNS(namespace, 'svg');
    flower.setAttribute('class', 'flower-cart-particle');
    flower.setAttribute('viewBox', '0 0 32 32');
    flower.setAttribute('aria-hidden', 'true');
    flower.setAttribute('focusable', 'false');
    flower.setAttribute('data-flower-kind', variant.kind);
    for (let i = 0; i < variant.petals; i++) {
      const petal = document.createElementNS(namespace, 'ellipse');
      petal.setAttribute('cx', '16');
      petal.setAttribute('cy', '9');
      petal.setAttribute('rx', variant.rx);
      petal.setAttribute('ry', variant.ry);
      petal.setAttribute('transform', `rotate(${360 * i / variant.petals} 16 16)`);
      petal.setAttribute('fill', i % 2 ? variant.accent : variant.color);
      petal.setAttribute('stroke', variant.line);
      petal.setAttribute('stroke-width', '.7');
      flower.appendChild(petal);
    }
    const center = document.createElementNS(namespace, 'circle');
    center.setAttribute('cx', '16');
    center.setAttribute('cy', '16');
    center.setAttribute('r', variant.petals === 8 ? '4.7' : '4');
    center.setAttribute('fill', variant.center);
    flower.appendChild(center);
    return flower;
  }

  function scatterCartFlowers(target) {
    const rect = target.getBoundingClientRect();
    const width = window.innerWidth || document.documentElement.clientWidth;
    const height = window.innerHeight || document.documentElement.clientHeight;
    if (!rect.width || !rect.height || rect.right < 0 || rect.left > width ||
        rect.bottom < 0 || rect.top > height) return;
    const sizes = [24, 28, 22, 26, 28, 20, 23, 25, 26];
    // Полный круг даже у края: центр слегка отступает внутрь экрана,
    // а каждый луч сокращается по своей длине, не меняя направления.
    const inset = Math.max(...sizes) / 2 + 38;
    const keepCenterVisible = (value, limit) => {
      const edge = Math.min(inset, limit / 2);
      return Math.max(edge, Math.min(limit - edge, value));
    };
    const centerX = keepCenterVisible(rect.left + rect.width / 2, width);
    const centerY = keepCenterVisible(rect.top + rect.height / 2, height);
    sizes.forEach((size, index) => {
      const flower = createCartFlower(index);
      if (typeof flower.animate !== 'function') return;
      const margin = size / 2 + 4;
      const clamp = (value, limit) => Math.max(margin, Math.min(limit - margin, value));
      const room = (position, direction, limit) => {
        if (Math.abs(direction) < .000001) return Infinity;
        return (direction > 0 ? limit - margin - position : margin - position) / direction;
      };
      const angle = -Math.PI / 2 + index * 2 * Math.PI / sizes.length;
      const x = Math.cos(angle), y = Math.sin(angle);
      const startX = clamp(centerX + x * Math.min(24, rect.width * .22), width);
      const startY = clamp(centerY + y * Math.min(13, rect.height * .25), height);
      const distance = Math.max(0, Math.min(80 + (index % 3) * 11,
        room(startX, x, width), room(startY, y, height)));
      const dx = Math.round(x * distance);
      const dy = Math.round(y * distance);
      const turn = (index % 2 ? -1 : 1) * (75 + index * 8);
      flower.style.width = flower.style.height = size + 'px';
      flower.style.left = (startX - size / 2) + 'px';
      flower.style.top = (startY - size / 2) + 'px';
      document.body.appendChild(flower);
      const animation = flower.animate([
        {transform: 'translate(0, 0) scale(.35)', opacity: 0},
        {transform: `translate(${dx * .34}px, ${dy * .34}px) rotate(${turn * .3}deg) scale(1)`, opacity: 1, offset: .28},
        {transform: `translate(${dx}px, ${dy}px) rotate(${turn}deg) scale(.65)`, opacity: 0},
      ], {duration: 890 + (index % 3) * 65, easing: 'cubic-bezier(.16,.7,.25,1)'});
      animation.onfinish = animation.oncancel = () => flower.remove();
    });
  }

  function pulseCart(target) {
    if (!target?.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    target.animate([{transform: 'scale(1)'}, {transform: 'scale(1.07)', offset: .45}, {transform: 'scale(1)'}], {duration: 260, easing: 'ease-out'});
    scatterCartFlowers(target);
  }
  function flyToCart(photo, target, origin) {
    if (!step6MotionAllowed() || !photo?.complete || !photo.naturalWidth) return;
    const r = origin.getBoundingClientRect(), tr = target.getBoundingClientRect();
    const el = document.createElement('img');
    el.className = 'flower-cart-flight';
    el.src = photo.getAttribute('src')===photo.dataset.startupBlob ? photo.dataset.photoUrl : (photo.currentSrc || photo.src);
    el.alt = '';
    el.setAttribute('aria-hidden', 'true');
    el.style.left = (r.left+r.width/2-24)+'px';
    el.style.top = (r.top+r.height/2-26)+'px';
    document.body.appendChild(el);
    // Qwen: original quadratic Bezier + original easeInOutQuad, 640 ms.
    const sx=r.left+r.width/2-24,sy=r.top+r.height/2-26,ex=tr.left+tr.width/2-24,ey=tr.top+tr.height/2-26,cx=(sx+ex)/2,cy=Math.min(sy,ey)-130;
    const t0=performance.now(),D=640;
    (function step(t){
      if(document.hidden){el.remove();return;}
      const k=Math.min(1,(t-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      const x=(1-e)*(1-e)*sx+2*(1-e)*e*cx+e*e*ex,y=(1-e)*(1-e)*sy+2*(1-e)*e*cy+e*e*ey;
      el.style.transform=`translate3d(${x-sx}px,${y-sy}px,0) scale(${1-.62*e}) rotate(${e*22}deg)`;el.style.opacity=k>.85?String((1-k)/.15):'1';
      if(k<1)requestAnimationFrame(step);else{el.remove();pulseCart(target);}
    })(t0);
  }
  function onCatalogClick(event) {
    const action = event.target.closest?.('.add-btn, .plus');
    const card = action?.closest('.product');
    if (!card || action.disabled || document.body.style.overflow === 'hidden') return;
    const id = card.dataset.productId;
    const before = getCartQuantity(id);
    const photo = card.querySelector('.product-image img');
    // A trusted click can flush capture microtasks before the native button handler.
    // Observe this very click on the same button, after its existing handler.
    action.addEventListener('click', clicked => {
      if (clicked !== event || getCartQuantity(id) <= before) return;
      syncMiniCart();
      updateMiniCartVisibility();
      flyToCart(photo, mini.hidden ? mainButton : miniButton, photo);
    }, {once: true});
  }

  document.addEventListener('click', onCatalogClick, true);
  initMiniCart();
  initCartClear();
  initCategoryMenu();
  initProductNumbers();
})();
;

/* Botanical Crystal Touch — isolated from catalogue, cart and chat logic. */
(() => {
  function initCrystalTouch() {
    const image = document.getElementById('logoFlower');
    const tile = image?.closest('.logo-flower-wrap');
    if (!tile || tile.classList.contains('crystal-touch')) return;
    tile.classList.add('crystal-touch');
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-label', 'Коснуться стеклянного тюльпана');
    tile.tabIndex = 0;
    image.draggable = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pointer = null, startX = 0, startY = 0, key = null;
    const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
    const enabled = () => !reduced.matches && !tile.closest('.season-closed') && !document.getElementById('loadingScreen');
    function pose(x = 0, y = 0, angle = 0, scale = 1) {
      tile.style.setProperty('--crystal-x', `${x}px`);
      tile.style.setProperty('--crystal-y', `${y}px`);
      tile.style.setProperty('--crystal-angle', `${angle}deg`);
      tile.style.setProperty('--crystal-scale', scale);
    }
    function press() {
      tile.classList.remove('is-crystal-glint');
      tile.classList.add('is-crystal-pressed');
      pose(0, 1.5, 0, .94);
    }
    function finish(glint) {
      const previous = pointer;
      pointer = null;
      key = null;
      tile.classList.remove('is-crystal-pressed');
      pose();
      if (previous !== null && tile.hasPointerCapture?.(previous)) {
        try { tile.releasePointerCapture(previous); } catch {}
      }
      if (glint && enabled()) tile.classList.add('is-crystal-glint');
      else tile.classList.remove('is-crystal-glint');
    }
    tile.addEventListener('pointerdown', e => {
      if (!enabled() || pointer !== null || key !== null || !e.isPrimary || e.button !== 0) return;
      pointer = e.pointerId;
      startX = e.clientX; startY = e.clientY;
      try { tile.setPointerCapture(pointer); } catch {}
      press();
    });
    tile.addEventListener('pointermove', e => {
      if (e.pointerId !== pointer) return;
      const dx = clamp((e.clientX - startX) * .38, 12);
      const dy = clamp((e.clientY - startY) * .28, 8);
      pose(dx, dy + 1, clamp(dx * .85, 10), .96);
    });
    tile.addEventListener('pointerup', e => { if (e.pointerId === pointer) finish(true); });
    tile.addEventListener('pointercancel', e => { if (e.pointerId === pointer) finish(false); });
    tile.addEventListener('lostpointercapture', e => { if (e.pointerId === pointer) finish(false); });
    tile.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (enabled() && !e.repeat && pointer === null && key === null) { key = e.key; press(); }
    });
    tile.addEventListener('keyup', e => { if (key !== null && e.key === key) { e.preventDefault(); finish(true); } });
    tile.addEventListener('blur', () => { if (key !== null) finish(false); });
    window.addEventListener('blur', () => finish(false));
    document.addEventListener('visibilitychange', () => { if (document.hidden) finish(false); });
    tile.addEventListener('animationend', e => {
      if (e.animationName === 'crystal-touch-glint') tile.classList.remove('is-crystal-glint');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCrystalTouch, { once: true });
  else initCrystalTouch();
})();

/* Botanical Messenger Layout 2.1 — mobile chat uses one visual viewport; other modal fit retained.
   No requests, polling, dependencies or global scrollIntoView for forms. */
(() => {
  'use strict';
  const root = document.documentElement, body = document.body;
  const vv = window.visualViewport;
  const ids = ['cartModal','checkoutModal','clientModal','orderSelectModal','orderLabelModal',
    'savedOrdersModal','sheetModal','popup','shareChannelModal','orderChatModal',
    'restoreOrderModal','orderChatAttachmentViewer','clearCartDialog','flowerDataDialog','flowerChatPushPrompt'];
  const modals = ids.map(id => document.getElementById(id)).filter(Boolean);
  const chat = document.getElementById('orderChatModal');
  const messages = document.getElementById('orderChatMessages');
  const coarse = () => matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  let messengerChat = false;
  // Browser overlays: track the visible viewport even without keyboard focus.
  // Leave native dialogs, installed PWAs and the verified mobile messenger alone.
  const browserScreens = modals.filter(el => el !== chat && !chat?.contains(el) && el.tagName !== 'DIALOG');
  const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  function fitBrowserScreens(shown, h, width, offset, left, unzoomed) {
    const enabled = phoneLayout() && !installed() && !messengerChat;
    for (const el of browserScreens) {
      const on = enabled && shown.includes(el);
      if (!on) { if (el.classList.contains('botanical-browser-screen')) el.classList.remove('botanical-browser-screen'); continue; }
      // Do not chase pinch zoom. The existing screen remains stable until scale returns to 1.
      if (!unzoomed) continue;
      set(el,'--botanical-browser-top',`${offset}px`);
      set(el,'--botanical-browser-left',`${left}px`);
      set(el,'--botanical-browser-width',`${Math.max(1,width)}px`);
      set(el,'--botanical-browser-height',`${Math.max(1,h)}px`);
      if (!el.classList.contains('botanical-browser-screen')) el.classList.add('botanical-browser-screen');
    }
  }
  // Read-only measurement for diagnostics; never used to enlarge the viewport.
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden','true');
  probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;min-height:0;max-height:none;box-sizing:content-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);border:0;visibility:hidden;pointer-events:none;overflow:hidden';
  const measureLarge = () => {
    if(!probe.isConnected)body.appendChild(probe);
    const css=getComputedStyle(probe), large=parseFloat(css.height)||0,
      safeTop=parseFloat(css.paddingTop)||0,safeBottom=parseFloat(css.paddingBottom)||0;
    probe.remove();
    return {large,safeTop,safeBottom};
  };
  // iPhone / Android phones, including landscape. Desktop and tablets retain modal fit.
  const phoneLayout = () => coarse() && (Math.min(screen.width||innerWidth,screen.height||innerHeight)<=600 || innerWidth<=600);
  function setMessengerMode(on){
    if(messengerChat===on)return;
    messengerChat=on;
    root.classList.toggle('botanical-messenger-open',on);
    chat?.classList.toggle('botanical-messenger',on);
    if(!on)for(const k of ['top','left','width','height','offset'])chat?.style.removeProperty('--botanical-messenger-'+k);
    // Switching the body from/to fixed positioning changes page coordinates.
    // Re-read them in update(), and once more on the next animation frame.
    schedule();
  }
  finishMobileChatLayout=()=>setMessengerMode(false);
  function fitMessenger(h,w,pageTop,pageLeft,offset){
    if(!chat)return;
    set(chat,'--botanical-messenger-top',`${pageTop}px`);
    set(chat,'--botanical-messenger-left',`${pageLeft}px`);
    set(chat,'--botanical-messenger-width',`${Math.max(1,w)}px`);
    set(chat,'--botanical-messenger-height',`${Math.max(1,h)}px`);
    set(chat,'--botanical-messenger-offset',`${Math.max(0,offset)}px`);
  }
  const visible = el => !!el && el.isConnected && !el.hidden &&
    !el.closest('[hidden]') && (el.tagName !== 'DIALOG' || el.open) && el.getClientRects().length > 0;
  const editable = el => el instanceof HTMLElement && !el.matches(':disabled,[readonly]') &&
    (el.isContentEditable || el.matches('textarea,input:not([type]),input[type=text],input[type=search],input[type=tel],input[type=password],input[type=email],input[type=url],input[type=number]')) && visible(el) && getComputedStyle(el).visibility!=='hidden';
  let frame = 0, lock = null, activeFit = null, keyboard = false;
  let baseline = vv?.height || innerHeight, baselineWidth = innerWidth;
  let lastGeometry = '', lastField = null, lastModal = null;
  let touch = null;
  const set = (el,key,val) => { if(el.style.getPropertyValue(key)!==val) el.style.setProperty(key,val); };
  function freeze() {
    if (lock) return;
    lock = {x:scrollX,y:scrollY};
    set(root,'--botanical-locked-top',`${-lock.y}px`);
    set(root,'--botanical-locked-left',`${-lock.x}px`);
    root.classList.add('botanical-scroll-lock');
    document.addEventListener('touchstart',startTouch,{passive:true,capture:true});
    document.addEventListener('touchmove',moveTouch,{passive:false,capture:true});
    document.addEventListener('touchend',endTouch,{passive:true,capture:true});
    document.addEventListener('touchcancel',endTouch,{passive:true,capture:true});
  }
  function thaw() {
    if (!lock) return;
    const pos = lock; lock = null;
    document.removeEventListener('touchstart',startTouch,true);
    document.removeEventListener('touchmove',moveTouch,true);
    document.removeEventListener('touchend',endTouch,true);
    document.removeEventListener('touchcancel',endTouch,true);
    endTouch();
    root.classList.remove('botanical-scroll-lock');
    root.style.removeProperty('--botanical-locked-top');
    root.style.removeProperty('--botanical-locked-left');
    // Force layout before restoration; do not override existing app navigation later.
    void body.offsetHeight;
    window.scrollTo({left:pos.x,top:pos.y,behavior:'instant'});
  }
  function topModal(list) {
    const native = list.filter(el=>el.tagName==='DIALOG');
    if(native.length) return native.at(-1);
    return list.reduce((top,el)=>{
      if(!top||top.contains(el))return el;
      if(el.contains(top))return top;
      return (Number(getComputedStyle(el).zIndex)||0)>=(Number(getComputedStyle(top).zIndex)||0)?el:top;
    },null);
  }
  function scrollContainer(el, boundary) {
    for (let p = el.parentElement; p && boundary.contains(p); p=p.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight+1) return p;
      if (p===boundary) break;
    }
    return null;
  }
  function revealField(field, modal) {
    const scroller = scrollContainer(field,modal);
    if (!scroller) return;
    const r=field.getBoundingClientRect(), b=scroller.getBoundingClientRect();
    const top=b.top+scroller.clientTop, bottom=top+scroller.clientHeight;
    if(r.bottom>bottom-10)scroller.scrollTop+=r.bottom-bottom+10;
    else if(r.top<top+10)scroller.scrollTop-=top+10-r.top;
  }
  function resetFit() {
    if(!activeFit)return;
    activeFit.classList.remove('botanical-viewport-fit'); activeFit=null;
  }
  function update() {
    frame=0;
    if(document.hidden)return;
    const shown=modals.filter(visible), top=topModal(shown), chatOpen=shown.includes(chat);
    // Use real visibility, not aria-hidden (some legacy overlays don't update it).
    const useMessenger=chatOpen&&phoneLayout();
    if(!useMessenger)setMessengerMode(false);
    if(shown.length&&coarse())freeze();else thaw();
    if(useMessenger)setMessengerMode(true);
    let field=document.activeElement;
    if(field instanceof HTMLElement && field.closest('[role="dialog"],dialog,.saved-orders-modal') && !visible(field))field.blur();
    field=editable(document.activeElement)?document.activeElement:null;
    const h=vv?.height||innerHeight, width=vv?.width||innerWidth, offset=vv?.offsetTop||0, left=vv?.offsetLeft||0;
    const unzoomed=!vv||Math.abs(vv.scale-1)<.025;
    fitBrowserScreens(shown,h,width,offset,left,unzoomed);
    if(Math.abs(innerWidth-baselineWidth)>40){ baselineWidth=innerWidth; baseline=Math.max(h,innerHeight); }
    if(!field&&!keyboard&&unzoomed)baseline=h;
    const loss=Math.max(baseline,innerHeight)-h;
    const wasKeyboard=keyboard;
    keyboard=Boolean(coarse()&&unzoomed&&loss>85&&(field||keyboard));
    if(!keyboard&&!field&&unzoomed)baseline=h;
    root.classList.toggle('botanical-keyboard-open',keyboard);
    root.classList.toggle('botanical-keyboard-compact',keyboard&&h<290);
    const owner=field&&[...modals].reverse().find(el=>el.contains(field)&&shown.includes(el));
    const target=keyboard&&unzoomed
      ? (owner || (activeFit&&shown.includes(activeFit)?activeFit:null) || (chatOpen?chat:null))
      : null;
    // The full-screen mobile chat owns its own geometry. Do not apply generic modal fitting to it.
    const fit=target&&target.tagName!=='DIALOG'&&!(messengerChat&&(target===chat||chat.contains(target)))?target:null;
    root.classList.toggle('botanical-chat-open',chatOpen&&keyboard&&!messengerChat);
    const pageTop=vv?.pageTop??(scrollY+offset), pageLeft=vv?.pageLeft??(scrollX+left);
    // Preserve native pinch zoom rather than resizing the UI during the gesture.
    const geometry=[fit?.id||'',h,width,offset,left,keyboard,messengerChat,pageTop,pageLeft,unzoomed].join('|');
    const changed=geometry!==lastGeometry||field!==lastField||top!==lastModal;
    if(changed){
      // Capture BEFORE modifying the grid height. Do not jump to the bottom for a reader of older messages.
      const stick=chatOpen&&messages&&messages.scrollHeight-messages.scrollTop-messages.clientHeight<100;
      const oldTop=chatOpen ? messages?.scrollTop||0 : 0;
      if(activeFit!==fit){resetFit();activeFit=fit;}
      if(messengerChat&&unzoomed)fitMessenger(h,width,pageTop,pageLeft,offset);
      if(fit){
        set(root,'--botanical-vv-top',`${Math.max(0,offset)}px`);
        set(root,'--botanical-vv-left',`${Math.max(0,left)}px`);
        set(root,'--botanical-vv-width',`${Math.max(1,width)}px`);
        set(root,'--botanical-vv-height',`${Math.max(1,h)}px`);
        fit.classList.add('botanical-viewport-fit');
      }
      if(chatOpen&&messages&&(messengerChat||fit===chat||wasKeyboard!==keyboard||lastGeometry.startsWith('orderChatModal|'))){
        void messages.offsetHeight;
        messages.scrollTop=stick?messages.scrollHeight:oldTop;
      }
      if(keyboard&&field&&fit&&fit!==chat&&fit.contains(field))revealField(field,fit);
      // Let a buyer swipe through search results while the keyboard stays open.
      // Re-centering this field on every visualViewport scroll undoes the gesture.
      if(keyboard&&field&&field.id!=='searchInput'&&!owner&&!shown.length){
        const r=field.getBoundingClientRect();
        const bottom=offset+h;
        if(r.bottom>bottom-12)window.scrollBy({top:r.bottom-bottom+12,behavior:'instant'});
        else if(r.top<offset+8)window.scrollBy({top:r.top-offset-8,behavior:'instant'});
      }
      lastGeometry=geometry;lastField=field;lastModal=top;
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  // Observe only actual overlay state, never message or catalogue mutations.
  const observer=new MutationObserver(schedule);
  modals.forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['hidden','open','style','class','aria-hidden']}));
  let focusTimers=[];
  function focusChanged(){
    schedule();
    // Bounded recovery after iOS/Android keyboard animation; no periodic timer.
    focusTimers.forEach(clearTimeout);focusTimers=[];
    if(messengerChat)focusTimers=[80,250,450,700].map(delay=>setTimeout(()=>{if(messengerChat)schedule();},delay));
  }
  document.addEventListener('focusin',focusChanged);document.addEventListener('focusout',focusChanged);
  window.addEventListener('scroll',()=>{if(messengerChat)schedule();},{passive:true});
  vv?.addEventListener('resize',schedule,{passive:true});vv?.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',schedule);
  // Legacy iOS: stop a vertical gesture only if no scrollable child of the top modal can consume it.
  // Never block pinch, horizontal motion, editable fields, selection or native dialog gestures.
  function startTouch(e){
    const t=e.touches[0]; touch=e.touches.length===1&&t?{x:t.clientX,y:t.clientY}:null;
  }
  function moveTouch(e){
    if(!lock||!touch||e.touches.length!==1||!e.cancelable)return;
    const t=e.touches[0], dx=t.clientX-touch.x, dy=t.clientY-touch.y;
    touch={x:t.clientX,y:t.clientY};
    if(Math.abs(dy)<Math.abs(dx)||Math.abs(dy)<1)return;
    const top=lastModal;
    if(!visible(top)||top.tagName==='DIALOG')return;
    const target=e.target instanceof Element?e.target:null;
    if(!target||target.closest('input,textarea,[contenteditable=true]')||window.getSelection()?.toString())return;
    if(top.contains(target)){
      for(let p=target;p&&top.contains(p);p=p.parentElement){
        if(/(auto|scroll)/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight+1){
          if(dy>0&&p.scrollTop>1||dy<0&&p.scrollTop+p.clientHeight<p.scrollHeight-1)return;
        }
        if(p===top)break;
      }
    }
    e.preventDefault();
  }
  function endTouch(){touch=null;}
  // Read-only, local diagnostics. Five taps on the heading within 4 seconds.
  let debugTaps=0,debugAt=0;
  function viewportSnapshot(){
    const rect=el=>{const r=el?.getBoundingClientRect();return r?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)}:null;};
    const {large,safeTop,safeBottom}=measureLarge();
    const pageTop=vv?.pageTop??(scrollY+(vv?.offsetTop||0));
    const viewportBottom=pageTop+(vv?.height||innerHeight);
    const chatBottom=chat?.getBoundingClientRect().bottom+scrollY;
    return {version:'2.1',css:getComputedStyle(root).getPropertyValue('--botanical-viewport-revision').trim(),standalone:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,standaloneLayout:messengerChat,keyboard,
      statusBar:document.querySelector('meta[name=apple-mobile-web-app-status-bar-style]')?.content,viewportBottom:Math.round(viewportBottom),chatBottom:Math.round(chatBottom),gap:Math.round((viewportBottom-chatBottom)*10)/10,
      screen:[screen.width,screen.height],inner:[innerWidth,innerHeight],root:[root.clientWidth,root.clientHeight],
      visual:vv?{height:Math.round(vv.height),top:Math.round(vv.offsetTop),scale:vv.scale}:null,
      large,safeTop,safeBottom,scrollY,bodyPosition:getComputedStyle(body).position,
      chat:rect(chat),sheet:rect(chat?.querySelector('.order-chat-sheet')),composer:rect(document.getElementById('orderChatComposer')),
      input:rect(document.getElementById('orderChatInput'))};
  }
  // Compare in layout coordinates; the browser's own chrome is not part of this box.
  function modalSnapshot(id) {
    const el = id ? document.getElementById(id) : topModal(modals.filter(visible));
    if (!el || !visible(el)) return null;
    const r=el.getBoundingClientRect(), top=vv?.offsetTop||0, left=vv?.offsetLeft||0;
    const height=vv?.height||innerHeight, width=vv?.width||innerWidth;
    const round=n=>Math.round(n*10)/10;
    const {safeTop,safeBottom}=measureLarge();
    return {version:'browser-fit-1.0',modal:el.id,standalone:installed(),fit:el.classList.contains('botanical-browser-screen'),
      screen:[screen.width,screen.height],inner:[innerWidth,innerHeight],root:[root.clientWidth,root.clientHeight],
      viewport:{top:round(top),bottom:round(top+height),left:round(left),right:round(left+width),height:round(height),scale:vv?.scale||1},
      overlay:{top:round(r.top),bottom:round(r.bottom),left:round(r.left),right:round(r.right),height:round(r.height)},
      gapTop:round(r.top-top),gapBottom:round(top+height-r.bottom),gapLeft:round(r.left-left),gapRight:round(left+width-r.right),
      safeTop,safeBottom,scrollY,bodyPosition:getComputedStyle(body).position};
  }
  window.BotanicalViewport=Object.freeze({snapshot:viewportSnapshot,modalSnapshot});
  let cartTaps=0,cartTapAt=0;
  document.getElementById('cartTitle')?.addEventListener('click',()=>{
    const now=Date.now();if(now-cartTapAt>4000)cartTaps=0;cartTapAt=now;
    if(++cartTaps<5)return;cartTaps=0;
    const d=modalSnapshot('cartModal');if(!d)return;
    alert('Botanical Browser Fit 1.0\nPWA: '+d.standalone+' / fit: '+d.fit+'\nScreen: '+d.screen.join(' × ')+'\nInner: '+d.inner.join(' × ')+' / root: '+d.root.join(' × ')+'\nVisual: '+d.viewport.top+'…'+d.viewport.bottom+' / h '+d.viewport.height+' / scale '+d.viewport.scale+'\nOverlay: '+d.overlay.top+'…'+d.overlay.bottom+'\nDOM gap top/bottom: '+d.gapTop+' / '+d.gapBottom+' px\nSafe: '+d.safeTop+' / '+d.safeBottom+' / scroll: '+d.scrollY);
  });
  chat?.querySelector('.order-chat-heading')?.addEventListener('click',()=>{
    const now=Date.now();if(now-debugAt>4000)debugTaps=0;debugAt=now;
    if(++debugTaps<5)return;debugTaps=0;
    const data=viewportSnapshot();
    alert('Viewport '+data.version+' / CSS '+(data.css||'?')+'\n'+
      'PWA: '+data.standalone+' / layout: '+data.standaloneLayout+' / keyboard: '+data.keyboard+'\n'+
      'Screen: '+data.screen.join(' × ')+'\nInner: '+data.inner.join(' × ')+' / root: '+data.root.join(' × ')+'\n'+
      'Visual: '+(data.visual?`${data.visual.height}, top ${data.visual.top}, scale ${data.visual.scale}`:'—')+'\n'+
      '100vh: '+data.large+' / safe: '+data.safeTop+' / '+data.safeBottom+'\n'+
      'Body: '+data.bodyPosition+' / scroll: '+data.scrollY+'\n'+
      'Chat: '+data.chat?.top+'…'+data.chat?.bottom+' / sheet: '+data.sheet?.bottom+'\n'+
      'Composer: '+data.composer?.bottom+' / input: '+data.input?.bottom+'\n'+
      'Status bar: '+data.statusBar+' / DOM gap: '+data.gap+' px');
  });
  schedule();
})();


/* Botanical Optical Motion 1.0 — Qwen ambient physics (18 petals). */
(function(){
  const RM=matchMedia("(prefers-reduced-motion: reduce)");
  const root=document.documentElement;
  const active=()=>!RM.matches&&!document.hidden&&root.classList.contains("qwen-exact")&&!root.classList.contains("botanical-messenger-open")&&!root.classList.contains("flower-catalog-preparing");
  const cv=document.getElementById("qwen-floating-petals"),ctx=cv.getContext("2d");if(!ctx)return;
  const DPR=Math.min(devicePixelRatio||1,1.75);
  const COLS=["rgba(232,154,174,.5)","rgba(201,162,232,.45)","rgba(159,224,189,.45)","rgba(242,207,143,.5)","rgba(159,212,232,.4)"];
  let W=0,H=0,ps=[],raf=null,last=0;
  function size(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(DPR,0,0,DPR,0,0)}
  function make(top){const s=5+Math.random()*7;return{x:Math.random()*W,y:top?-20-Math.random()*60:Math.random()*H,s,vy:13+Math.random()*17,ph:Math.random()*Math.PI*2,fr:.4+Math.random()*.7,amp:14+Math.random()*22,rot:Math.random()*Math.PI*2,vr:(Math.random()-.5)*1.4,c:COLS[Math.floor(Math.random()*COLS.length)]}}
  function init(){size();const n=8;ps=Array.from({length:n},()=>make(false))}
  function frame(t){
    if(!active()){raf=null;return;}
    raf=requestAnimationFrame(frame);
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    ctx.clearRect(0,0,W,H);
    for(const p of ps){
      p.y+=p.vy*dt;p.ph+=p.fr*dt;p.rot+=p.vr*dt;
      const x=p.x+Math.sin(p.ph)*p.amp;
      if(p.y>H+26){Object.assign(p,make(true));continue}
      ctx.save();ctx.translate(x,p.y);ctx.rotate(p.rot+Math.sin(p.ph)*.4);
      ctx.beginPath();ctx.moveTo(0,-p.s);
      ctx.bezierCurveTo(p.s*.95,-p.s*.55,p.s*.95,p.s*.6,0,p.s);
      ctx.bezierCurveTo(-p.s*.95,p.s*.6,-p.s*.95,-p.s*.55,0,-p.s);
      ctx.fillStyle=p.c;ctx.fill();ctx.restore();
    }
  }
  function sync(){
    const on=active();cv.hidden=!on;
    if(root.classList.contains("optical-background-paused")===on)root.classList.toggle("optical-background-paused",!on);
    if(!on){if(raf!==null)cancelAnimationFrame(raf);raf=null;}
    else if(raf===null){last=performance.now();raf=requestAnimationFrame(frame);}
  }
  init();sync();
  addEventListener("resize",()=>{if(W!==innerWidth||H!==innerHeight){init();sync();}},{passive:true});
  document.addEventListener("visibilitychange",sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:["class"]});
  if(RM.addEventListener)RM.addEventListener("change",sync);else if(RM.addListener)RM.addListener(sync);
})();
