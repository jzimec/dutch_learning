/* Cache public static app assets only; refresh in background. */
const CACHE='woordica-static-v20261207-2';
const ROOT=new URL('./',self.location.href);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&/^dutch[-_]?learning|^woordica/i.test(k)).map(k=>caches.delete(k))))])));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname)||req.headers.has('Authorization'))return;
 const relative=url.pathname.slice(ROOT.pathname.length);
 const nav=req.mode==='navigate'&&(relative===''||relative==='index.html');
 const asset=['learning-data.js','dutch-auth.js','dialogue-ai-config.js'].includes(relative);
 if(!nav&&!asset)return;
 // Explicit version query on navigation requests forces a fresh release check.
 const force=nav&&url.searchParams.has('v');
 const key=nav?new Request(new URL('index.html',ROOT)):req;
 const cachePromise=caches.open(CACHE);
 const fresh=cachePromise.then(async cache=>{
   const response=await fetch(new Request(req,{cache:'no-cache'}));
   if(response.ok&&response.type==='basic'&&!response.redirected)await cache.put(key,response.clone());
   return response;
 });
 event.waitUntil(fresh.then(()=>{},()=>{}));
 event.respondWith(cachePromise.then(async cache=>{
   const cached=await cache.match(key);
   if(cached&&!force)return cached;
   try{return await fresh;}catch(e){return cached||Response.error();}
 }));
});
