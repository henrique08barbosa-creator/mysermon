const CACHE = "mysermon-v11";
const FILES = ["./", "manifest.webmanifest", "plataforma.js", "biblia.js", "organizador.js", "dados/liv.json.gz", "dados/bpm.json.gz", "dados/nbv.json.gz", "vendor/anthropic.js", "icons/mysermon-192.png", "icons/mysermon-512.png", "icons/mysermon-180.png"];
const FONT_CSS = "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800;1,9..40,400&display=swap";

async function cacheFonts(cache) {
  try {
    const res = await fetch(FONT_CSS);
    if (!res.ok) return;
    const css = await res.clone().text();
    await cache.put(FONT_CSS, res);
    const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))];
    await Promise.all(urls.map(u => cache.add(u).catch(() => {})));
  } catch (e) { /* sem a fonte o app usa a do sistema */ }
}

self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  await cacheFonts(cache);
  self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  // o endereço é dividido com outros apps: só apaga caches deste
  for (const k of await caches.keys()) if (k.startsWith("mysermon-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const own = url.origin === location.origin && url.href.startsWith(self.registration.scope);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;

  const cached = caches.open(CACHE).then(c => c.match(req.mode === "navigate" ? "./" : req, { ignoreVary: true }));
  if (font) { e.respondWith(cached.then(r => r || fetch(req))); return; }

  if (/\/dados\//.test(url.pathname)) { e.respondWith(cached.then(r => r || fetch(req))); return; }

  const net = fetch(req.mode === "navigate" ? new Request("./", { cache: "no-cache" }) : new Request(req, { cache: "no-cache" })).then(async res => {
    if (res.ok) { const copy = res.clone(); const c = await caches.open(CACHE); await c.put(req.mode === "navigate" ? "./" : req, copy); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  // rede primeiro, mas com internet ruim abre a cópia salva em até 2,5 s
  e.respondWith((async () => {
    const hit = await cached;
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(() => r(hit), 2500))]);
  })());
});
