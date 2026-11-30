// Controle de Safra – guarda o app no aparelho para abrir sem internet.
// Ao publicar uma versão nova do index.html, aumente o número abaixo.
const VERSAO = 'cs-2.0-1';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-512-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'ativar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // GitHub (sincronização) passa direto, nunca vem do cache
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => { const cp = resp.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return resp; }).catch(() => caches.match('index.html'))));
});
