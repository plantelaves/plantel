// Plantel Aves: faz o app abrir sem internet.
// Ao publicar versão nova, troque VERSAO: o celular baixa a versão nova sozinho
// e o app avisa "Versão nova pronta".
const VERSAO = 'plantel-fob-1.0.1';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable-512.png', './apple-touch-icon.png', './favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', (e) => {
  if (e.data === 'atualizar') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  // telas do app: sempre a versão guardada (abre na hora, com ou sem internet)
  if (r.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(caches.match('./index.html').then((c) => c || fetch(r)));
    return;
  }
  // demais arquivos (ícones, fonte): usa o guardado e busca de novo quando der
  e.respondWith(
    caches.open(VERSAO).then((c) =>
      c.match(r).then((guardado) => {
        const rede = fetch(r)
          .then((resp) => {
            if (resp && (resp.ok || resp.type === 'opaque')) c.put(r, resp.clone());
            return resp;
          })
          .catch(() => guardado);
        return guardado || rede;
      }),
    ),
  );
});
