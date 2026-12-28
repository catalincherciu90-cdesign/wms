// A doua aplicație de mobil ("pe task-uri"), servită de același server (același feed).
// Pagină instalabilă: se adaugă pe telefon ca aplicație separată, lângă cea veche.
import app2 from '../vendor/app2.txt';
import { corsHeaders } from '../lib/http.js';

export function page() {
  return new Response(app2, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders },
  });
}

const MAN = {
  name: 'WSD WMS', short_name: 'WMS Task',
  start_url: '/app', scope: '/app', display: 'standalone',
  background_color: '#26264f', theme_color: '#26264f', lang: 'ro',
  icons: [
    { src: '/assets/wms-task-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: '/assets/wms-task-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};
export function manifest() {
  return new Response(JSON.stringify(MAN), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...corsHeaders },
  });
}
