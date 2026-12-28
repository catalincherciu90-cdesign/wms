// WMS — Cloudflare Worker (entry point + router)
const APP_VERSION = 'v174';
import { json, error, corsHeaders } from './lib/http.js';
import { authenticate, hasRole } from './lib/auth.js';
import { renderUI } from './ui.js';

import * as auth from './routes/auth.js';
import * as products from './routes/products.js';
import * as locations from './routes/locations.js';
import * as warehouses from './routes/warehouses.js';
import * as cmr from './routes/cmr.js';
import * as inventory from './routes/inventory.js';
import * as dashboard from './routes/dashboard.js';
import * as users from './routes/users.js';
import * as partners from './routes/partners.js';
import * as orders from './routes/orders.js';
import * as replenishment from './routes/replenishment.js';
import * as assistant from './routes/assistant.js';
import * as reports from './routes/reports.js';
import * as qr from './routes/qr.js';
import * as vendor from './routes/vendor.js';
import * as barcode from './routes/barcode.js';
import * as clients from './routes/clients.js';
import * as portal from './routes/portal.js';
import * as pallets from './routes/pallets.js';
import * as boxes from './routes/boxes.js';
import * as print from './routes/print.js';
import * as pwa from './routes/pwa.js';
import * as taskapp from './routes/taskapp.js';
import * as receptions from './routes/receptions.js';
import * as admin from './routes/admin.js';
import * as services from './routes/services.js';
import * as offers from './routes/offers.js';
import { ensureSchema } from './lib/schema.js';

// role: null = public, altfel rolul minim necesar (viewer < operator < admin)
const routes = [
  ['POST', '/api/auth/login', auth.login, null],
  ['POST', '/api/auth/qr', auth.qrLogin, null],
  ['GET', '/api/auth/me', auth.me, 'authed'],

  ['GET', '/api/presence', users.presence, 'viewer'],
  ['GET', '/api/health', admin.health, null], // verificare stare (protejată cu ?key=)

  ['GET', '/api/dashboard', dashboard.stats, 'viewer'],

  ['GET', '/api/products', products.list, 'viewer'],
  ['GET', '/api/products/export', products.exportCsv, 'viewer'],
  ['POST', '/api/products', products.create, 'gestionar_sef'],
  ['POST', '/api/products/import', products.importProducts, 'gestionar_sef'],
  ['POST', '/api/products/gen-barcodes', products.genBarcodesBulk, 'operator'],
  ['POST', '/api/products/:id/gen-barcode', products.genBarcode, 'operator'],
  ['GET', '/api/products/:id/packs', products.packsList, 'viewer'],
  ['POST', '/api/products/:id/packs', products.packAdd, 'gestionar_sef'],
  ['DELETE', '/api/products/:id/packs/:packId', products.packRemove, 'gestionar_sef'],
  ['POST', '/api/products/reassign', products.reassign, 'operator'],
  ['POST', '/api/products/bulk-delete', products.bulkDelete, 'admin'],
  ['PUT', '/api/products/:id', products.update, 'gestionar_sef'],
  ['DELETE', '/api/products/:id', products.remove, 'gestionar_sef'],

  ['GET', '/api/locations', locations.list, 'viewer'],
  ['POST', '/api/locations', locations.create, 'operator'],
  ['PUT', '/api/locations/:id', locations.update, 'operator'],
  ['POST', '/api/locations/:id/reactivate', locations.reactivate, 'operator'],
  ['DELETE', '/api/locations/:id', locations.remove, 'admin'],
  ['GET', '/api/warehouses', warehouses.list, 'viewer'],
  ['POST', '/api/warehouses', warehouses.create, 'admin'],
  ['PUT', '/api/warehouses/:id', warehouses.update, 'admin'],
  ['DELETE', '/api/warehouses/:id', warehouses.remove, 'admin'],

  ['GET', '/api/inventory/stock', inventory.stock, 'viewer'],
  ['GET', '/api/inventory/summary', inventory.summary, 'viewer'],
  ['GET', '/api/inventory/movements', inventory.movements, 'viewer'],
  ['GET', '/api/inventory/export', inventory.exportStockCsv, 'viewer'],
  ['POST', '/api/inventory/receive', inventory.receive, 'operator'],
  ['POST', '/api/inventory/ship', inventory.ship, 'operator'],
  ['POST', '/api/inventory/consume', inventory.consume, 'operator'],
  ['POST', '/api/inventory/adjust', inventory.adjust, 'operator'],
  ['POST', '/api/inventory/transfer', inventory.transfer, 'operator'],
  ['POST', '/api/inventory/transfer-location', inventory.transferLocation, 'operator'],
  ['POST', '/api/inventory/reset-all', inventory.resetAll, 'admin'],

  ['GET', '/api/users', users.list, 'admin'],
  ['POST', '/api/users', users.create, 'admin'],
  ['PUT', '/api/users/:id', users.update, 'admin'],
  ['POST', '/api/users/:id/login-token', users.genLoginToken, 'admin'],
  ['DELETE', '/api/users/:id/login-token', users.revokeLoginToken, 'admin'],

  ['GET', '/api/admin/backup.sql', admin.backupSql, 'admin'],
  ['POST', '/api/admin/backup-push', admin.backupPush, 'admin'],
  ['GET', '/api/admin/backup-settings', admin.backupSettingsGet, 'admin'],
  ['PUT', '/api/admin/backup-settings', admin.backupSettingsSet, 'admin'],
  ['GET', '/api/admin/backup.json', admin.backupJson, 'admin'],
  ['POST', '/api/admin/restore', admin.restore, 'admin'],
  ['GET', '/api/admin/backup-log', admin.backupLog, 'admin'],
  ['GET', '/api/admin/cron', admin.cronRun, null],
  ['GET', '/api/site-content', admin.siteContentGet, null],
  ['PUT', '/api/admin/site-content', admin.siteContentSet, 'admin'],

  ['GET', '/api/partners', partners.list, 'viewer'],
  ['POST', '/api/partners', partners.create, 'gestionar_sef'],
  ['PUT', '/api/partners/:id', partners.update, 'gestionar_sef'],
  ['DELETE', '/api/partners/:id', partners.remove, 'gestionar_sef'],

  ['GET', '/api/orders', orders.list, 'viewer'],
  ['GET', '/api/orders/:id', orders.get, 'viewer'],
  ['POST', '/api/orders', orders.create, 'gestionar_sef'],
  ['PUT', '/api/orders/:id/status', orders.setStatus, 'operator'],
  ['POST', '/api/orders/:id/complete', orders.complete, 'operator'],
  ['POST', '/api/orders/:id/depart', orders.depart, 'operator'],
  ['POST', '/api/orders/:id/new-items/:itemId', orders.materializeNewItem, 'operator'],
  ['POST', '/api/orders/:id/convert', orders.convertType, 'gestionar_sef'],
  ['POST', '/api/orders/:id/lock', orders.lock, 'operator'],
  ['POST', '/api/orders/:id/pick-pallet', orders.pickPallet, 'operator'],
  ['POST', '/api/orders/:id/unlock', orders.unlock, 'operator'],
  ['DELETE', '/api/orders/:id', orders.remove, 'gestionar_sef'],

  ['GET', '/api/replenishment', replenishment.needs, 'gestionar_sef'],
  ['POST', '/api/assistant', assistant.ask, 'viewer'],

  ['GET', '/api/cmr/defaults', cmr.defaults, 'gestionar_sef'],
  ['POST', '/api/cmr/config', cmr.saveConfig, 'admin'],
  ['GET', '/api/cmr', cmr.list, 'gestionar_sef'],
  ['POST', '/api/cmr', cmr.create, 'gestionar_sef'],
  ['GET', '/api/cmr/:id', cmr.get, 'gestionar_sef'],
  ['PUT', '/api/cmr/:id', cmr.update, 'gestionar_sef'],
  ['DELETE', '/api/cmr/:id', cmr.remove, 'gestionar_sef'],

  ['GET', '/api/reports/stock-by-category', reports.stockByCategory, 'gestionar_sef'],
  ['GET', '/api/reports/low-stock', reports.lowStock, 'gestionar_sef'],
  ['GET', '/api/reports/low-stock/export', reports.exportLowStockCsv, 'gestionar_sef'],
  ['GET', '/api/reports/movements-by-period', reports.movementsByPeriod, 'gestionar_sef'],
  ['GET', '/api/reports/top-products', reports.topProducts, 'gestionar_sef'],

  // Servicii (catalog) + servicii atașate la comenzi
  ['GET', '/api/services', services.list, 'operator'],
  ['POST', '/api/services', services.create, 'admin'],
  ['PUT', '/api/services/:id', services.update, 'admin'],
  ['DELETE', '/api/services/:id', services.remove, 'admin'],
  ['GET', '/api/orders/:id/services', services.listForOrder, 'viewer'],
  ['POST', '/api/orders/:id/services', services.addToOrder, 'operator'],
  ['DELETE', '/api/orders/:id/services/:lineId', services.removeFromOrder, 'operator'],

  // Modul comercial: oferte
  ['GET', '/api/offers', offers.list, 'gestionar_sef'],
  ['GET', '/api/offers/:id', offers.get, 'gestionar_sef'],
  ['POST', '/api/offers', offers.create, 'gestionar_sef'],
  ['PUT', '/api/offers/:id/status', offers.setStatus, 'gestionar_sef'],
  ['DELETE', '/api/offers/:id', offers.remove, 'gestionar_sef'],

  ['GET', '/api/qr', qr.svg, 'viewer'],

  ['GET', '/api/barcode-lookup', barcode.lookup, 'operator'],

  // Clienți de depozitare + conturile lor (staff)
  ['GET', '/api/clients', clients.list, 'operator'],
  ['GET', '/api/clients/:id/overview', clients.overview, 'operator'],
  ['POST', '/api/clients', clients.create, 'gestionar_sef'],
  ['PUT', '/api/clients/:id', clients.update, 'gestionar_sef'],
  ['DELETE', '/api/clients/:id', clients.remove, 'gestionar_sef'],
  ['GET', '/api/clients/:id/users', clients.listUsers, 'gestionar_sef'],
  ['POST', '/api/clients/:id/users', clients.createUser, 'gestionar_sef'],
  ['DELETE', '/api/clients/:id/users/:userId', clients.removeUser, 'gestionar_sef'],

  // Paleți (staff)
  ['GET', '/api/pallets', pallets.list, 'viewer'],
  ['GET', '/api/pallets/:id', pallets.get, 'viewer'],
  ['POST', '/api/pallets', pallets.create, 'operator'],
  ['POST', '/api/pallets/receive', pallets.receive, 'operator'],
  ['GET', '/api/pallets/:id/aviz', pallets.avizFile, 'viewer'],
  ['POST', '/api/pallets/:id/ship', pallets.ship, 'operator'],
  ['POST', '/api/pallets/:id/split', pallets.split, 'operator'],
  ['POST', '/api/pallets/:id/boxes', boxes.create, 'operator'],
  ['GET', '/api/pallets/:id/boxes', boxes.listForPallet, 'viewer'],
  ['POST', '/api/boxes/receive', boxes.receive, 'operator'],
  ['GET', '/api/boxes/tree', boxes.tree, 'viewer'],
  ['POST', '/api/boxes/:id/ship', boxes.ship, 'operator'],
  ['GET', '/api/boxes/:code', boxes.resolve, 'viewer'],
  ['POST', '/api/print/jobs', print.create, 'operator'],
  ['GET', '/api/print/jobs', print.pending, 'viewer'],
  ['GET', '/api/print/status', print.status, 'viewer'],
  ['POST', '/api/print/test', print.test, 'operator'],
  ['GET', '/api/print/agent-token', print.agentToken, 'gestionar_sef'],
  ['POST', '/api/print/agent-token/regen', print.agentTokenRegen, 'gestionar_sef'],
  ['GET', '/api/print/agent/next', print.agentNext, null],
  ['POST', '/api/print/agent/done', print.agentDone, null],
  ['GET', '/api/print/label-template', print.labelTemplateGet, 'gestionar_sef'],
  ['PUT', '/api/print/label-template', print.labelTemplateSave, 'gestionar_sef'],
  ['POST', '/api/print/label-template/reset', print.labelTemplateReset, 'gestionar_sef'],
  ['GET', '/api/print/jobs/:id/zpl', print.jobZpl, 'operator'],
  ['POST', '/api/print/jobs/:id/done', print.done, 'operator'],
  ['PUT', '/api/pallets/:id', pallets.update, 'operator'],
  ['POST', '/api/pallets/:id/items', pallets.addItem, 'operator'],
  ['DELETE', '/api/pallets/:id/items/:itemId', pallets.removeItem, 'operator'],
  ['DELETE', '/api/pallets/:id', pallets.remove, 'operator'],

  // Recepție pe task-uri (aplicația de mobil nouă)
  ['GET', '/api/tasks', receptions.tasks, 'operator'],
  ['POST', '/api/receptions', receptions.start, 'operator'],
  ['GET', '/api/receptions/:id', receptions.get, 'operator'],
  ['POST', '/api/receptions/:id/scan', receptions.scan, 'operator'],
  ['POST', '/api/receptions/:id/products', receptions.addProduct, 'operator'],
  ['POST', '/api/receptions/:id/counts', receptions.count, 'operator'],
  ['DELETE', '/api/receptions/:id/counts/:countId', receptions.uncount, 'operator'],
  ['POST', '/api/receptions/:id/finish-count', receptions.finishCount, 'operator'],
  ['POST', '/api/receptions/:id/reopen', receptions.reopen, 'operator'],
  ['POST', '/api/receptions/:id/pallets', receptions.createPallet, 'operator'],
  ['DELETE', '/api/receptions/:id/pallets/:palletId', receptions.undoPallet, 'operator'],
  ['POST', '/api/receptions/:id/cancel', receptions.cancel, 'operator'],
  ['POST', '/api/pallets/:id/putaway', receptions.putaway, 'operator'],

  // Portal client (acces doar la datele proprii)
  ['GET', '/api/portal/me', portal.me, 'client'],
  ['GET', '/api/portal/summary', portal.summary, 'client'],
  ['GET', '/api/portal/products', portal.products, 'client'],
  ['GET', '/api/portal/pallets', portal.pallets, 'client'],
  ['GET', '/api/portal/movements', portal.movements, 'client'],
  ['GET', '/api/portal/export', portal.exportCsv, 'client'],
  ['GET', '/api/portal/orders', portal.orders, 'client'],
  ['POST', '/api/portal/orders', portal.orderCreate, 'client'],
  ['GET', '/api/portal/orders/:id', portal.orderGet, 'client'],
  ['POST', '/api/portal/orders/:id/cancel', portal.orderCancel, 'client'],
  ['GET', '/api/portal/supply', portal.supplyList, 'client'],
  ['POST', '/api/portal/supply', portal.supplyCreate, 'client'],
  ['GET', '/api/portal/supply/:id', portal.supplyGet, 'client'],
  ['POST', '/api/portal/supply/:id/cancel', portal.supplyCancel, 'client'],
];

function match(routePath, actualPath) {
  const rp = routePath.split('/');
  const ap = actualPath.split('/');
  if (rp.length !== ap.length) return null;
  const params = {};
  for (let i = 0; i < rp.length; i++) {
    if (rp[i].startsWith(':')) params[rp[i].slice(1)] = decodeURIComponent(ap[i]);
    else if (rp[i] !== ap[i]) return null;
  }
  return params;
}

let lastLazyBackupCheck = 0; // throttle per-isolate pentru backup-ul „leneș"

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    // API
    if (path.startsWith('/api/')) {
      await ensureSchema(env); // migrare idempotentă (clienți, portal, coloane noi)

      // Backup automat „leneș": dacă e scadent, îl declanșăm în fundal când e folosită aplicația.
      // Așa merge sigur chiar dacă Cron Trigger-ul Cloudflare nu se declanșează.
      const nowT = Date.now();
      if (nowT - lastLazyBackupCheck > 5 * 60 * 1000) {
        lastLazyBackupCheck = nowT;
        ctx.waitUntil(admin.maybeBackup(env, 'auto').catch(() => {}));
      }
      for (const [method, pattern, handler, role] of routes) {
        if (method !== request.method) continue;
        const params = match(pattern, path);
        if (!params) continue;

        let user = null;
        if (role !== null) {
          user = await authenticate(request, env);
          if (!user) return error('Neautentificat', 401);
          if (role === 'client') {
            if (user.kind !== 'client') return error('Doar conturi de client', 403);
          } else if (role === 'authed') {
            // orice utilizator autentificat (staff SAU client) — ex. /api/auth/me la boot
          } else {
            // rutele de staff nu sunt accesibile conturilor de client
            if (user.kind === 'client' || !hasRole(user, role)) return error('Permisiuni insuficiente', 403);
          }
        }
        try {
          return await handler(request, env, ctx, user, params);
        } catch (e) {
          return error('Eroare server: ' + (e?.message || e), 500);
        }
      }
      return error('Endpoint inexistent', 404);
    }

    // Biblioteci client servite de Worker
    if (path === '/vendor/zxing.js') return vendor.zxing();
    if (path === '/vendor/xlsx.js') return vendor.xlsx();
    if (path === '/vendor/pdf.js') return vendor.pdf();
    if (path === '/vendor/pdf.worker.js') return vendor.pdfworker();
    if (path.startsWith('/assets/') && path.endsWith('.png')) return vendor.image(path.slice(8, -4));
    if (path.startsWith('/assets/') && path.endsWith('.jpg')) return vendor.imageJpeg(path.slice(8, -4));

    // PWA (instalabil pe Android / bază pentru APK)
    if (path === '/manifest.webmanifest') return pwa.manifest();
    if (path === '/sw.js') return pwa.sw();
    if (path === '/icon-192.png') return pwa.icon192();
    if (path === '/icon-512.png') return pwa.icon512();

    // A doua aplicație de mobil („pe task-uri") — pagină instalabilă, același feed
    if (path === '/app' || path === '/app/') return taskapp.page();
    if (path === '/app.webmanifest') return taskapp.manifest();

    // Pagină de instalare cu QR (de scanat cu Zebra)
    if (path === '/instalare' || path === '/install') return pwa.installPage(env, url);
    if (path === '/apk') return pwa.apk(env, true);        // aplicația nouă (WMS Task-uri)
    if (path === '/apk-vechi') return pwa.apk(env, false); // aplicația veche

    // Digital Asset Links pentru APK (TWA) — leagă APK-ul de site ca să ascundă bara de adrese.
    // Setează TWA_PACKAGE și TWA_FINGERPRINT (SHA-256 din PWABuilder) ca variabile în Cloudflare.
    if (path === '/.well-known/assetlinks.json') {
      const pkg = env.TWA_PACKAGE || 'ro.wsd.wms';
      const fp = env.TWA_FINGERPRINT || '';
      const body = fp
        ? JSON.stringify([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: fp.split(',').map((s) => s.trim()).filter(Boolean) } }])
        : '[]';
      return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders } });
    }

    // Agent de imprimare local (.bat descărcabil) — imprimare directă ZPL în Zebra.
    if (path === '/print-agent.bat') { await ensureSchema(env); return print.agentBat(request, env); }
    if (path === '/print-agent.vbs') { await ensureSchema(env); return print.agentVbs(request, env); }

    // Health check
    if (path === '/health') return json({ ok: true, service: 'wms', version: APP_VERSION, ts: new Date().toISOString() });

    // Interfața web (SPA) pentru orice altă cale.
    // no-store: browserul ia mereu versiunea nouă (evită UI vechi din cache).
    return new Response(renderUI(), { headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    } });
  },

  // Backup automat programat (Cron Trigger — vezi wrangler.toml [triggers]).
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      try { await ensureSchema(env); } catch (e) { /* schema poate exista deja */ }
      await admin.scheduledBackup(env);
    })());
  },
};
