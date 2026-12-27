// Always use the live app and records. Never cache laboratory data.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request,{cache:'no-cache'}).catch(()=>new Response(
   '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>LabTurno</title><body style="font:17px system-ui;color:#184782;background:#f5f8fd;padding:10%"><h1>LabTurno</h1><p>Necesitas conexión para consultar o guardar registros.</p><a href="./">Reintentar</a>',
   {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})))
 }
})
