// Service worker: permite instalar la app y abrirla rápido (los datos siempre vienen de la nube)
const CACHE = 'ibcol-v272';
const ARCHIVOS = ['./', './index.html', './css/styles.css', './js/config.js', './js/logo.js', './js/catalogos.js', './js/demo-seed.js',
  './js/store.js', './js/pdf.js', './js/ui.js', './js/app.js', './js/ia.js', './js/formatos.js', './js/consecutivos.js', './js/inventario.js', './js/revision.js', './js/dictado.js', './js/modulos.js', './js/cotizaciones.js', './js/almacenamiento.js', './js/editables.js', './js/google.js', './js/comites.js', './js/rondas.js', './js/protkb.js', './js/tvpdf.js', './js/tecnovigilancia.js', './js/tvcarga.js', './js/temperatura.js', './js/protplantillas.js', './js/protocolos.js', './js/capeqkb.js', './js/pptbase.js', './js/pptx.js', './js/ilustraciones.js', './js/virtual.js', './js/capequipos.js', './js/verifmetro.js', './js/limpieza.js', './js/glucometro.js', './js/esterilizacion.js', './js/qr.js', './js/cronometro.js', './js/cronocarga.js', './js/reportes.js', './js/exportar.js', './js/politicas.js', './js/calidad.js', './politicas.html', './js/enviar.js', './img/icon-192.png', './img/icon-512.png', './manifest.json'];
// v271 · nunca se guarda una copia vacía o incompleta (p. ej. mientras GitHub publica una actualización o si se corta la carga)
const valida = async (r) => { if (!r || !r.ok || r.type === 'opaque') return null; const b = await r.clone().arrayBuffer(); const cl = +r.headers.get('content-length') || 0; if (!b.byteLength) return null; if (cl && !(r.headers.get('content-encoding')) && b.byteLength < cl) return null; return new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers }); };
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARCHIVOS.map((u) => fetch(u, { cache: 'reload' }).then(valida).then((ok) => ok && c.put(u, ok)).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase y CDN van directo a la red
  if (url.pathname.includes('/media/')) return; // video: directo a la red (soporta reproducción por partes)
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      const ok = await valida(r);
      if (ok) { c.put(e.request, ok.clone()).catch(() => {}); return ok; }
      // respuesta vacía o con error: se usa la copia buena guardada, si la hay
      const g = await c.match(e.request); if (g) { const b = await g.clone().arrayBuffer(); if (b.byteLength) return g; }
      return r;
    } catch (err) {
      const g = await c.match(e.request); if (g) { const b = await g.clone().arrayBuffer(); if (b.byteLength) return g; }
      throw err;
    }
  })());
});
