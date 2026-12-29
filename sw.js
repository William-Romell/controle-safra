// Controle de Safra – guarda o app no aparelho para abrir sem internet.
// Ao publicar uma versão nova do index.html, aumente o número abaixo.
const VERSAO = 'cs-5.8-27-c9d8f0';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-512-maskable.png'];
// instala buscando direto no servidor (sem cache do navegador), para não guardar uma página antiga
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'ativar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // GitHub (sincronização) passa direto, nunca vem do cache
  const pagina = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html');
  if (pagina) { // a página: abre na hora pela guardada no aparelho (sem esperar a internet); a versão nova chega pela atualização do app (aviso "Nova versão")
    e.respondWith(caches.open(VERSAO).then(c => c.match('index.html').then(r => r || c.match('./'))).then(r => r || fetch(new Request(e.request, { cache: 'reload' }))
      .then(resp => { if (resp.ok) { const cp = resp.clone(); caches.open(VERSAO).then(c => { c.put('index.html', cp.clone()); c.put('./', cp); }); } return resp; })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => { const cp = resp.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); return resp; }).catch(() => caches.match('index.html'))));
});
