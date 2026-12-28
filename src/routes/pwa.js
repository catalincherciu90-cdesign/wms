// PWA: manifest, service worker și iconițe — ca aplicația să fie instalabilă pe Android
// (bază pentru generarea unui APK prin PWABuilder / Bubblewrap / Capacitor).
import { corsHeaders } from '../lib/http.js';
import { ICON_512, ICON_192 } from '../icons.js';
import qrcode from 'qrcode-generator';

const MANIFEST = {
  name: 'WSD Logistics — WMS',
  short_name: 'WSD WMS',
  description: 'Gestiune depozit: recepție, expediere, transfer, scanare coduri de bare (Zebra).',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'any',
  background_color: '#ffffff',
  theme_color: '#2f6df6',
  lang: 'ro',
  categories: ['business', 'productivity'],
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

// Service worker: NU cache-uiește aplicația (ca să nu servească niciodată o versiune veche).
// La activare șterge tot cache-ul vechi. Toate cererile merg direct la rețea.
const SW = `
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Fără handler de 'fetch' care să răspundă din cache: browserul ia mereu de la rețea.
`;

function bin(b64, type) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=604800', ...corsHeaders } });
}

export function manifest() {
  return new Response(JSON.stringify(MANIFEST), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...corsHeaders },
  });
}
export function sw() {
  return new Response(SW, {
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Service-Worker-Allowed': '/', ...corsHeaders },
  });
}
export function icon192() { return bin(ICON_192, 'image/png'); }
export function icon512() { return bin(ICON_512, 'image/png'); }

function qrSvg(data) {
  const qr = qrcode(0, 'M');
  qr.addData(data);
  qr.make();
  return qr.createSvgTag({ cellSize: 7, margin: 2, scalable: true });
}

// Adresele scurte /apk și /apk-vechi trimit la ultimul fișier construit de GitHub Actions (repo public).
const APK_NOU = 'https://github.com/catalincherciu90-cdesign/wms/releases/download/apk-task-latest/wms-task.apk';
const APK_VECHI = 'https://github.com/catalincherciu90-cdesign/wms/releases/download/apk-latest/wsd-wms.apk';
export function apk(env, nou) {
  return new Response(null, { status: 302, headers: { Location: nou ? APK_NOU : (env.APK_URL || APK_VECHI), 'Cache-Control': 'no-store' } });
}

// Pagină publică de instalare: QR de scanat cu Zebra. Aceeași descărcare e și în admin, la „Aplicația de mobil”.
export function installPage(env, url) {
  const link = url.origin + '/apk';
  const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Instalează aplicația WMS</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#dfe2f2;color:#201f48;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
  .card{background:#eef0fa;border-radius:28px;box-shadow:8px 12px 30px rgba(90,96,165,.3),-6px -6px 18px rgba(255,255,255,.9);max-width:440px;width:100%;padding:28px 24px;text-align:center}
  .ic{width:84px;height:84px;border-radius:22px;display:block;margin:0 auto 10px}
  h1{font-size:24px;margin:0 0 4px} p{color:#54557e;font-size:15px;line-height:1.45;margin:0 0 18px}
  .qr{background:#fff;border-radius:20px;padding:14px;width:240px;height:240px;margin:0 auto 18px} .qr svg{width:100%;height:100%;display:block}
  .btn{display:block;background:linear-gradient(165deg,#6869e6,#4742c0);color:#fff;text-decoration:none;font-weight:700;font-size:17px;padding:15px;border-radius:18px;margin-top:10px}
  .btn.g{background:#fff;color:#201f48}
  ol{text-align:left;font-size:15px;line-height:1.5;margin:20px 0 0;padding-left:22px} li{margin-bottom:6px}
  .v{display:inline-block;margin-top:14px;color:#54557e;font-size:14px;padding:8px}
</style></head>
<body><div class="card">
  <img class="ic" src="/assets/wms-task-192.png" alt="">
  <h1>WMS Task-uri</h1><p>Aplicația de depozit pentru Zebra și telefoane Android</p>
  <div class="qr">${qrSvg(link)}</div>
  <a class="btn" href="/apk">Descarcă aplicația</a><a class="btn g" href="/app">Deschide în browser</a>
  <ol><li>Scanează codul cu Zebra sau apasă „Descarcă aplicația”.</li><li>Deschide fișierul și apasă <b>Instalează</b>. Dacă Android întreabă, permite instalarea din această sursă.</li><li>Deschide aplicația și scanează badge-ul tău QR.</li></ol>
  <a class="v" href="/apk-vechi">Descarcă aplicația veche</a>
</div></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders } });
}
