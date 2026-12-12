// Service worker: permite instalar la app y abrirla rápido (los datos siempre vienen de la nube)
const CACHE = 'ibcol-v269';
const ARCHIVOS = ['./', './index.html', './css/styles.css', './js/config.js', './js/logo.js', './js/catalogos.js', './js/demo-seed.js',
  './js/store.js', './js/pdf.js', './js/ui.js', './js/app.js', './js/ia.js', './js/formatos.js', './js/consecutivos.js', './js/inventario.js', './js/revision.js', './js/dictado.js', './js/modulos.js', './js/cotizaciones.js', './js/almacenamiento.js', './js/editables.js', './js/google.js', './js/comites.js', './js/rondas.js', './js/protkb.js', './js/tvpdf.js', './js/tecnovigilancia.js', './js/tvcarga.js', './js/temperatura.js', './js/protplantillas.js', './js/protocolos.js', './js/capeqkb.js', './js/pptbase.js', './js/pptx.js', './js/ilustraciones.js', './js/virtual.js', './js/capequipos.js', './js/verifmetro.js', './js/limpieza.js', './js/glucometro.js', './js/esterilizacion.js', './js/qr.js', './js/cronometro.js', './js/cronocarga.js', './js/reportes.js', './js/exportar.js', './js/politicas.js', './js/calidad.js', './politicas.html', './js/enviar.js', './img/icon-192.png', './img/icon-512.png', './manifest.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase y CDN van directo a la red
  if (url.pathname.includes('/media/')) return; // video: directo a la red (soporta reproducción por partes)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
