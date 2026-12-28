// Recepție pe task-uri: numărare (scanare) → paleți → locație.
// Starea stă în baza de date, deci un task poate fi continuat de alt operator.
// Stocul crește DOAR la ultimul pas (paletul pus în locație).
import { json, error, readJson } from '../lib/http.js';
import { internalEan } from './products.js';
import { hasFreeSpace } from './pallets.js';

const int = (v) => Math.max(0, Math.floor(Number(v) || 0));
const ACTIVE = "('counting','palletizing')";

// Recepția activă a unei comenzi (dacă există). Folosită și de rutele de comenzi,
// ca aceeași marfă să nu intre de două ori în stoc.
export async function activeForOrder(env, orderId) {
  return env.DB.prepare(`SELECT id, code FROM receptions WHERE order_id = ? AND status IN ${ACTIVE}`).bind(orderId).first();
}

async function getRec(env, id) {
  return env.DB.prepare(`
    SELECT r.*, o.code AS order_code, o.expected_date, o.awb, o.origin, c.name AS client_name
    FROM receptions r LEFT JOIN orders o ON o.id = r.order_id LEFT JOIN clients c ON c.id = r.client_id
    WHERE r.id = ?`).bind(id).first();
}

// Aduce în recepție produsele anunțate pe comandă (idempotent).
async function syncExpected(env, rec) {
  if (!rec.order_id || rec.status !== 'counting') return;
  await env.DB.prepare(`
    INSERT INTO reception_items (reception_id, product_id, expected)
    SELECT ?, product_id, SUM(quantity) FROM order_lines WHERE order_id = ? GROUP BY product_id
    ON CONFLICT(reception_id, product_id) DO UPDATE SET expected = excluded.expected`).bind(rec.id, rec.order_id).run();
}

async function detail(env, id) {
  let rec = await getRec(env, id);
  if (!rec) return null;
  await syncExpected(env, rec);
  const items = (await env.DB.prepare(`
    SELECT ri.*, p.name, p.sku, p.barcode, p.unit, p.pcs_per_inner, p.inner_per_master
    FROM reception_items ri JOIN products p ON p.id = ri.product_id
    WHERE ri.reception_id = ? ORDER BY ri.id`).bind(id).all()).results;
  const counts = (await env.DB.prepare(
    'SELECT id, product_id, masters, inners, pieces, pcs_per_inner, inner_per_master, quantity, user_name, created_at FROM reception_counts WHERE reception_id = ? ORDER BY id').bind(id).all()).results;
  const pallets = (await env.DB.prepare(`
    SELECT pa.id, pa.code, pa.kind, pa.lot, pa.status, l.code AS location_code,
      (SELECT COALESCE(SUM(quantity),0) FROM pallet_items WHERE pallet_id = pa.id) AS total_qty
    FROM pallets pa LEFT JOIN locations l ON l.id = pa.location_id WHERE pa.reception_id = ? ORDER BY pa.id`).bind(id).all()).results;
  const announced = rec.order_id
    ? (await env.DB.prepare('SELECT id, name, barcode, quantity FROM order_new_items WHERE order_id = ? ORDER BY id').bind(rec.order_id).all()).results
    : [];
  return { reception: rec, items, counts, pallets, announced };
}

export async function get(request, env, ctx, user, params) {
  const d = await detail(env, Number(params.id));
  return d ? json(d) : error('Recepție inexistentă', 404);
}

// Ce e de făcut acum în depozit (ecranul principal al aplicației).
export async function tasks(request, env, ctx, user) {
  const [orders, recs, pallets, stats] = await env.DB.batch([
    env.DB.prepare(`
      SELECT o.id, o.code, o.kind, o.expected_date, o.created_at, c.name AS client_name, p.name AS partner_name,
        (SELECT COUNT(*) FROM order_lines WHERE order_id = o.id) + (SELECT COUNT(*) FROM order_new_items WHERE order_id = o.id) AS line_count,
        (SELECT COALESCE(SUM(quantity),0) FROM order_lines WHERE order_id = o.id) + (SELECT COALESCE(SUM(quantity),0) FROM order_new_items WHERE order_id = o.id) AS total_qty
      FROM orders o LEFT JOIN clients c ON c.id = o.client_id LEFT JOIN partners p ON p.id = o.partner_id
      WHERE o.type = 'inbound' AND o.status = 'confirmed'
        AND NOT EXISTS (SELECT 1 FROM receptions r WHERE r.order_id = o.id AND r.status IN ${ACTIVE})
      ORDER BY COALESCE(o.expected_date, date(o.created_at)), o.id`),
    env.DB.prepare(`
      SELECT r.id, r.code, r.status, r.created_by_name, o.code AS order_code, c.name AS client_name,
        COALESCE(SUM(ri.expected),0) AS expected, COALESCE(SUM(ri.received),0) AS received, COALESCE(SUM(ri.palletized),0) AS palletized
      FROM receptions r LEFT JOIN orders o ON o.id = r.order_id LEFT JOIN clients c ON c.id = r.client_id
      LEFT JOIN reception_items ri ON ri.reception_id = r.id
      WHERE r.status IN ${ACTIVE} GROUP BY r.id ORDER BY r.id`),
    env.DB.prepare(`
      SELECT pa.id, pa.code, pa.kind, r.id AS reception_id, r.code AS reception_code, o.code AS order_code, c.name AS client_name,
        (SELECT COALESCE(SUM(quantity),0) FROM pallet_items WHERE pallet_id = pa.id) AS total_qty
      FROM pallets pa JOIN receptions r ON r.id = pa.reception_id
      LEFT JOIN orders o ON o.id = r.order_id LEFT JOIN clients c ON c.id = pa.client_id
      WHERE pa.status = 'draft' ORDER BY pa.id`),
    env.DB.prepare(`SELECT
      (SELECT COALESCE(SUM(quantity),0) FROM inventory) AS stock,
      (SELECT COUNT(*) FROM pallets WHERE status = 'stored') AS pallets,
      (SELECT COUNT(*) FROM orders WHERE type = 'outbound' AND status = 'confirmed') AS to_prepare`),
  ]);
  // plasă de siguranță: dacă ultimul palet a fost pus, dar închiderea recepției s-a întrerupt, o terminăm acum
  for (const r of recs.results) {
    if (r.status === 'palletizing' && r.received > 0 && r.palletized >= r.received && !pallets.results.some((p) => p.reception_id === r.id)) await closeIfDone(env, r.id, user);
  }
  return json({ orders: orders.results, receptions: recs.results, pallets: pallets.results, stats: stats.results[0] });
}

// Începe recepția (dintr-o comandă sau liberă). Reapelarea pe aceeași comandă întoarce recepția deschisă.
export async function start(request, env, ctx, user) {
  const b = (await readJson(request)) || {};
  const orderId = Number(b.order_id) || null;
  let clientId = Number(b.client_id) || null;
  if (orderId) {
    const open = await activeForOrder(env, orderId);
    if (open) return json(await detail(env, open.id));
    const o = await env.DB.prepare('SELECT id, type, status, client_id FROM orders WHERE id = ?').bind(orderId).first();
    if (!o) return error('Comandă inexistentă', 404);
    if (o.type !== 'inbound') return error('Doar comenzile de intrare se recepționează', 400);
    if (o.status !== 'confirmed') return error('Comanda nu mai e de recepționat (status: ' + o.status + ')', 409);
    clientId = o.client_id || null;
  }
  let id;
  try {
    const res = await env.DB.prepare('INSERT INTO receptions (order_id, client_id, created_by, created_by_name) VALUES (?, ?, ?, ?)')
      .bind(orderId, clientId, user.sub, user.name || ('#' + user.sub)).run();
    id = res.meta.last_row_id;
  } catch (e) {
    // doi operatori au apăsat simultan: indexul unic lasă o singură recepție activă
    const open = orderId && await activeForOrder(env, orderId);
    if (open) return json(await detail(env, open.id));
    throw e;
  }
  await env.DB.prepare("UPDATE receptions SET code = 'REC-' || printf('%05d', id) WHERE id = ?").bind(id).run();
  return json(await detail(env, id), 201);
}

async function packsFor(env, p) {
  const packs = [];
  if (Number(p.pcs_per_inner) > 0) packs.push({ pcs_per_inner: p.pcs_per_inner, inner_per_master: p.inner_per_master || 0 });
  const { results } = await env.DB.prepare('SELECT pcs_per_inner, inner_per_master FROM pack_configs WHERE product_id = ? AND active = 1 ORDER BY id').bind(p.id).all();
  for (const c of results) {
    const k = { pcs_per_inner: c.pcs_per_inner, inner_per_master: c.inner_per_master || 0 };
    if (!packs.some((x) => x.pcs_per_inner === k.pcs_per_inner && x.inner_per_master === k.inner_per_master)) packs.push(k);
  }
  return packs;
}

async function productCard(env, rec, productId) {
  const p = await env.DB.prepare(`
    SELECT p.id, p.name, p.sku, p.barcode, p.unit, p.bax_barcode, p.bax_qty, p.pcs_per_inner, p.inner_per_master, p.client_id, c.name AS client_name,
      (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE product_id = p.id) AS stock
    FROM products p LEFT JOIN clients c ON c.id = p.client_id WHERE p.id = ?`).bind(productId).first();
  const it = await env.DB.prepare('SELECT expected, received FROM reception_items WHERE reception_id = ? AND product_id = ?').bind(rec.id, productId).first();
  return { product: p, packs: await packsFor(env, p), expected: it?.expected || 0, received: it?.received || 0 };
}

async function counting(env, id) {
  const rec = await getRec(env, id);
  if (!rec) return { err: error('Recepție inexistentă', 404) };
  if (rec.status !== 'counting') return { err: error('Numărarea acestei recepții e închisă', 409) };
  await syncExpected(env, rec);
  return { rec };
}

// Scanare: potrivire EXACTĂ pe cod (fără „seamănă cu"), ca verificarea să fie reală.
export async function scan(request, env, ctx, user, params) {
  const { rec, err } = await counting(env, Number(params.id));
  if (err) return err;
  const code = ((await readJson(request))?.code || '').toString().trim();
  if (!code) return error('Cod gol', 400);
  const hit = await env.DB.prepare(`
    SELECT p.id, p.barcode, p.bax_barcode FROM products p
    WHERE p.active = 1 AND (p.barcode = ?1 OR p.sku = ?1 OR p.bax_barcode = ?1)
    ORDER BY EXISTS(SELECT 1 FROM reception_items ri WHERE ri.reception_id = ?2 AND ri.product_id = p.id) DESC, (p.barcode = ?1) DESC, p.id
    LIMIT 1`).bind(code, rec.id).first();
  if (hit) return json({ found: true, is_bax: hit.bax_barcode === code && hit.barcode !== code, ...(await productCard(env, rec, hit.id)) });
  const announced = rec.order_id
    ? (await env.DB.prepare('SELECT id, name, barcode, quantity FROM order_new_items WHERE order_id = ? ORDER BY id').bind(rec.order_id).all()).results
    : [];
  return json({ found: false, code, announced });
}

// Adaugă în gestiune un produs necunoscut, găsit la recepție.
// new_item_id = produs nou anunțat de client pe comandă (devine linie cu cantitatea anunțată).
export async function addProduct(request, env, ctx, user, params) {
  const { rec, err } = await counting(env, Number(params.id));
  if (err) return err;
  const b = (await readJson(request)) || {};
  const code = (b.barcode || '').toString().trim();
  let ann = null;
  if (b.new_item_id) {
    ann = await env.DB.prepare('SELECT * FROM order_new_items WHERE id = ? AND order_id = ?').bind(Number(b.new_item_id), rec.order_id).first();
    if (!ann) return error('Produsul anunțat nu mai există pe comandă', 404);
  }
  const name = (b.name || ann?.name || '').toString().trim();
  if (!name) return error('Scrie numele produsului', 400);
  if (code) {
    const dup = await env.DB.prepare('SELECT name FROM products WHERE barcode = ?1 OR sku = ?1 OR bax_barcode = ?1').bind(code).first();
    if (dup) return error('Codul e deja folosit de „' + dup.name + '"', 409);
  }
  const clientId = rec.client_id || Number(b.client_id) || null;
  const tmp = 'TMP-' + crypto.randomUUID();
  const res = await env.DB.prepare('INSERT INTO products (sku, barcode, name, unit, client_id, active) VALUES (?, ?, ?, ?, ?, 1)')
    .bind(tmp, code || null, name, (b.unit || 'buc').toString().trim() || 'buc', clientId).run();
  const pid = res.meta.last_row_id;
  const finalCode = code || internalEan(pid);
  const stmts = [env.DB.prepare('UPDATE products SET barcode = ?, sku = ? WHERE id = ?').bind(finalCode, finalCode, pid)];
  if (ann) {
    stmts.push(env.DB.prepare('INSERT INTO order_lines (order_id, product_id, quantity) VALUES (?, ?, ?)').bind(rec.order_id, pid, ann.quantity));
    stmts.push(env.DB.prepare('DELETE FROM order_new_items WHERE id = ?').bind(ann.id));
  }
  await env.DB.batch(stmts);
  await syncExpected(env, rec);
  return json({ found: true, created: true, ...(await productCard(env, rec, pid)) }, 201);
}

// Înregistrează o numărătoare: cutii mari + cutii mici + bucăți, după baxarea aleasă.
export async function count(request, env, ctx, user, params) {
  const { rec, err } = await counting(env, Number(params.id));
  if (err) return err;
  const b = (await readJson(request)) || {};
  const pid = Number(b.product_id);
  const p = await env.DB.prepare('SELECT id, pcs_per_inner FROM products WHERE id = ?').bind(pid).first();
  if (!p) return error('Produs inexistent', 404);
  const ppi = int(b.pcs_per_inner), ipm = int(b.inner_per_master);
  const m = int(b.masters), i = int(b.inners), pc = int(b.pieces);
  if (m && !(ppi && ipm)) return error('Alege baxarea: câte sunt într-o cutie mare', 400);
  if (i && !ppi) return error('Alege baxarea: câte sunt într-o cutie mică', 400);
  const qty = m * ipm * ppi + i * ppi + pc;
  if (!(qty > 0)) return error('Pune cel puțin o cutie sau o bucată', 400);
  if (qty > 10000000) return error('Cantitate prea mare — verifică numerele', 400);

  const stmts = [
    env.DB.prepare(`INSERT INTO reception_items (reception_id, product_id, received) VALUES (?, ?, ?)
      ON CONFLICT(reception_id, product_id) DO UPDATE SET received = received + excluded.received`).bind(rec.id, pid, qty),
    env.DB.prepare(`INSERT INTO reception_counts (reception_id, product_id, masters, inners, pieces, pcs_per_inner, inner_per_master, quantity, user_id, user_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(rec.id, pid, m, i, pc, ppi || null, ipm || null, qty, user.sub, user.name || ('#' + user.sub)),
  ];
  // baxarea se ține minte pe produs: prima devine cea implicită, următoarele se adaugă la listă
  if (ppi) {
    if (!(Number(p.pcs_per_inner) > 0)) {
      stmts.push(env.DB.prepare('UPDATE products SET pcs_per_inner = ?, inner_per_master = ?, has_inner = ?, has_bax = ? WHERE id = ?')
        .bind(ppi, ipm || null, ppi > 1 ? 1 : 0, ipm ? 1 : 0, pid));
    } else {
      stmts.push(env.DB.prepare(`INSERT INTO pack_configs (product_id, name, pcs_per_inner, inner_per_master)
        SELECT ?1, ?2, ?3, ?4 WHERE NOT EXISTS (SELECT 1 FROM products WHERE id = ?1 AND pcs_per_inner = ?3 AND COALESCE(inner_per_master,0) = COALESCE(?4,0))
          AND NOT EXISTS (SELECT 1 FROM pack_configs WHERE product_id = ?1 AND active = 1 AND pcs_per_inner = ?3 AND COALESCE(inner_per_master,0) = COALESCE(?4,0))`)
        .bind(pid, ppi + (ipm ? '×' + ipm : '') + ' buc', ppi, ipm || null));
    }
  }
  await env.DB.batch(stmts);
  return json(await detail(env, rec.id));
}

// Șterge o numărătoare greșită.
export async function uncount(request, env, ctx, user, params) {
  const { rec, err } = await counting(env, Number(params.id));
  if (err) return err;
  const cid = Number(params.countId);
  const [, del] = await env.DB.batch([
    env.DB.prepare(`UPDATE reception_items SET received = received - (SELECT quantity FROM reception_counts WHERE id = ?1)
      WHERE reception_id = ?2 AND product_id = (SELECT product_id FROM reception_counts WHERE id = ?1 AND reception_id = ?2)`).bind(cid, rec.id),
    env.DB.prepare('DELETE FROM reception_counts WHERE id = ? AND reception_id = ?').bind(cid, rec.id),
  ]);
  if (!del.meta.changes) return error('Numărătoarea a fost deja ștearsă', 404);
  await env.DB.prepare('DELETE FROM reception_items WHERE reception_id = ? AND expected = 0 AND received = 0').bind(rec.id).run();
  return json(await detail(env, rec.id));
}

// Numărarea e gata → apare task-ul „Pune pe paleți".
export async function finishCount(request, env, ctx, user, params) {
  const { rec, err } = await counting(env, Number(params.id));
  if (err) return err;
  const t = await env.DB.prepare('SELECT COALESCE(SUM(received),0) AS n FROM reception_items WHERE reception_id = ?').bind(rec.id).first();
  if (!(t.n > 0)) return error('Nu ai numărat niciun produs', 400);
  await env.DB.prepare("UPDATE receptions SET status = 'palletizing', counted_at = datetime('now') WHERE id = ?").bind(rec.id).run();
  return json(await detail(env, rec.id));
}

// Înapoi la numărat (doar cât timp nu s-a făcut niciun palet).
export async function reopen(request, env, ctx, user, params) {
  const id = Number(params.id);
  const res = await env.DB.prepare(`UPDATE receptions SET status = 'counting', counted_at = NULL
    WHERE id = ?1 AND status = 'palletizing' AND NOT EXISTS (SELECT 1 FROM pallets WHERE reception_id = ?1)`).bind(id).run();
  if (!res.meta.changes) return error('Nu se mai poate: există deja paleți făcuți din recepția asta', 409);
  return json(await detail(env, id));
}

// Creează un palet din marfa numărată. Apare task-ul „Pune paletul în locație".
export async function createPallet(request, env, ctx, user, params) {
  const rec = await getRec(env, Number(params.id));
  if (!rec) return error('Recepție inexistentă', 404);
  if (rec.status !== 'palletizing') return error('Recepția nu e la pasul de paletizare', 409);
  const b = (await readJson(request)) || {};
  const kind = ['colet', 'ambalaje'].includes(b.kind) ? b.kind : 'palet';
  const prefix = kind === 'colet' ? 'COL-' : (kind === 'ambalaje' ? 'AMB-' : 'PAL-');
  const want = new Map();
  for (const i of (Array.isArray(b.items) ? b.items : [])) {
    const q = int(i.quantity);
    if (q > 0) want.set(Number(i.product_id), (want.get(Number(i.product_id)) || 0) + q);
  }
  if (!want.size) return error('Pune cel puțin un produs pe palet', 400);
  const { results: items } = await env.DB.prepare(`
    SELECT ri.product_id, ri.received, ri.palletized, p.name, p.client_id,
      (SELECT CASE WHEN COUNT(DISTINCT pcs_per_inner) = 1 AND COUNT(pcs_per_inner) = COUNT(*) THEN MAX(pcs_per_inner) END
       FROM reception_counts rc WHERE rc.reception_id = ri.reception_id AND rc.product_id = ri.product_id) AS ppi
    FROM reception_items ri JOIN products p ON p.id = ri.product_id WHERE ri.reception_id = ?`).bind(rec.id).all();
  const map = new Map(items.map((x) => [x.product_id, x]));
  for (const [pid, q] of want) {
    const it = map.get(pid);
    if (!it) return error('Un produs nu face parte din recepție', 400);
    if (q > it.received - it.palletized) return error(it.name + ': au mai rămas doar ' + (it.received - it.palletized), 409);
  }
  // recepție fără comandă: paletul e al clientului căruia îi aparțin produsele (dacă e unul singur)
  const owners = new Set([...want.keys()].map((pid) => map.get(pid).client_id || null));
  const clientId = rec.client_id || (owners.size === 1 ? [...owners][0] : null);
  const code = (b.code || '').toString().trim();
  const lot = (b.lot || '').toString().trim() || null;
  const tmp = code || ('TMP-' + crypto.randomUUID());
  // totul într-o singură tranzacție; CHECK(palletized <= received) o anulează dacă doi operatori iau aceeași marfă
  const stmts = [];
  for (const [pid, q] of want) stmts.push(env.DB.prepare('UPDATE reception_items SET palletized = palletized + ? WHERE reception_id = ? AND product_id = ?').bind(q, rec.id, pid));
  stmts.push(env.DB.prepare("INSERT INTO pallets (code, client_id, status, kind, lot, aviz, reception_id) VALUES (?, ?, 'draft', ?, ?, ?, ?)").bind(tmp, clientId, kind, lot, rec.awb || null, rec.id));
  for (const [pid, q] of want) {
    const ppi = map.get(pid).ppi;
    const whole = ppi > 1 && q % ppi === 0;
    stmts.push(env.DB.prepare('INSERT INTO pallet_items (pallet_id, product_id, quantity, boxes, per_box) SELECT id, ?, ?, ?, ? FROM pallets WHERE code = ?')
      .bind(pid, q, whole ? q / ppi : null, whole ? ppi : null, tmp));
  }
  if (!code) stmts.push(env.DB.prepare("UPDATE pallets SET code = ? || printf('%05d', id) WHERE code = ?").bind(prefix, tmp));
  try { await env.DB.batch(stmts); } catch (e) {
    if (/UNIQUE/.test(String(e))) return error('Codul de palet „' + code + '" e deja folosit', 409);
    if (/CHECK/.test(String(e))) return error('Alt operator a pus între timp marfa asta pe un palet — reîncarcă', 409);
    throw e;
  }
  const d = await detail(env, rec.id);
  return json({ ...d, pallet: d.pallets[d.pallets.length - 1] }, 201);
}

// Desface un palet care nu a ajuns încă în locație (marfa revine la „de pus pe paleți").
export async function undoPallet(request, env, ctx, user, params) {
  const id = Number(params.id), palletId = Number(params.palletId);
  const cond = "EXISTS (SELECT 1 FROM pallets WHERE id = ?1 AND reception_id = ?2 AND status = 'draft')";
  const r = await env.DB.batch([
    env.DB.prepare(`UPDATE reception_items SET palletized = palletized - (SELECT COALESCE(SUM(quantity),0) FROM pallet_items WHERE pallet_id = ?1 AND product_id = reception_items.product_id)
      WHERE reception_id = ?2 AND ${cond}`).bind(palletId, id),
    env.DB.prepare(`DELETE FROM pallet_items WHERE pallet_id = ?1 AND ${cond}`).bind(palletId, id),
    env.DB.prepare("DELETE FROM pallets WHERE id = ?1 AND reception_id = ?2 AND status = 'draft'").bind(palletId, id),
  ]);
  if (!r[2].meta.changes) return error('Paletul e deja în locație sau nu mai există', 409);
  return json(await detail(env, id));
}

// Dacă toată marfa e pe paleți și toți paleții sunt în locații → recepția și comanda se închid.
async function closeIfDone(env, recId, user) {
  const rec = await getRec(env, recId);
  if (!rec || rec.status !== 'palletizing') return false;
  const open = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM reception_items WHERE reception_id = ?1 AND palletized < received) +
      (SELECT COUNT(*) FROM pallets WHERE reception_id = ?1 AND status = 'draft') AS n`).bind(recId).first();
  if (open.n > 0) return false;
  const stmts = [];
  if (rec.order_id) {
    const { results: items } = await env.DB.prepare('SELECT product_id, received FROM reception_items WHERE reception_id = ?').bind(recId).all();
    const { results: lines } = await env.DB.prepare('SELECT id, product_id, quantity FROM order_lines WHERE order_id = ? ORDER BY id').bind(rec.order_id).all();
    for (const it of items) {
      const own = lines.filter((l) => l.product_id === it.product_id);
      let left = it.received;
      own.forEach((l, k) => {
        const q = k === own.length - 1 ? left : Math.min(left, l.quantity); // plusul rămâne pe ultima linie
        left -= q;
        stmts.push(env.DB.prepare('UPDATE order_lines SET qty_done = ? WHERE id = ?').bind(q, l.id));
      });
      // produs primit, dar neanunțat: apare pe comandă cu 0 comandat
      if (!own.length && it.received > 0) stmts.push(env.DB.prepare('INSERT INTO order_lines (order_id, product_id, quantity, qty_done) SELECT ?1, ?2, 0, ?3 WHERE NOT EXISTS (SELECT 1 FROM order_lines WHERE order_id = ?1 AND product_id = ?2)').bind(rec.order_id, it.product_id, it.received));
    }
    stmts.push(env.DB.prepare("UPDATE orders SET status = 'completed', completed_at = datetime('now'), processed_by = ?, processed_by_name = ?, processed_at = datetime('now'), locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?")
      .bind(user.sub, user.name || ('#' + user.sub), rec.order_id));
  }
  stmts.push(env.DB.prepare("UPDATE receptions SET status = 'done', completed_at = datetime('now') WHERE id = ?").bind(recId));
  await env.DB.batch(stmts);
  return true;
}

// Paletul ajunge în locație: ABIA AICI crește stocul. Sigur la dublă apăsare.
export async function putaway(request, env, ctx, user, params) {
  const id = Number(params.id);
  const loc = Number((await readJson(request))?.location_id);
  if (!loc) return error('Scanează sau alege locația', 400);
  const pa = await env.DB.prepare('SELECT pa.*, r.code AS rec_code, r.order_id, o.code AS order_code FROM pallets pa JOIN receptions r ON r.id = pa.reception_id LEFT JOIN orders o ON o.id = r.order_id WHERE pa.id = ?').bind(id).first();
  if (!pa) return error('Palet inexistent', 404);
  if (pa.status !== 'draft') return error('Paletul e deja pus în locație', 409);
  const l = await env.DB.prepare('SELECT id, code, active FROM locations WHERE id = ?').bind(loc).first();
  if (!l || !l.active) return error('Locație inexistentă sau inactivă', 400);
  if (pa.kind !== 'colet' && !(await hasFreeSpace(env, loc, id))) return error('Locația e plină (nu mai sunt spații libere)', 409);
  const note = 'recepție ' + pa.rec_code + ' · ' + pa.code;
  const cond = "EXISTS (SELECT 1 FROM pallets WHERE id = ?1 AND status = 'draft')";
  const r = await env.DB.batch([
    env.DB.prepare(`INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, lot)
      SELECT product_id, ?2, 'inbound', SUM(quantity), ?3, ?4, ?5, ?6 FROM pallet_items WHERE pallet_id = ?1 AND ${cond} GROUP BY product_id`)
      .bind(id, loc, pa.order_code || pa.rec_code, note, user.sub, pa.lot || null),
    env.DB.prepare(`INSERT INTO inventory (product_id, location_id, quantity)
      SELECT product_id, ?2, SUM(quantity) FROM pallet_items WHERE pallet_id = ?1 AND ${cond} GROUP BY product_id
      ON CONFLICT(product_id, location_id) DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = datetime('now')`).bind(id, loc),
    env.DB.prepare("UPDATE pallets SET status = 'stored', location_id = ?2, received_at = COALESCE(received_at, date('now')) WHERE id = ?1 AND status = 'draft'").bind(id, loc),
  ]);
  if (!r[2].meta.changes) return error('Paletul e deja pus în locație', 409);
  const done = await closeIfDone(env, pa.reception_id, user);
  return json({ ok: true, code: pa.code, location: l.code, reception_id: pa.reception_id, reception_done: done, order_code: pa.order_code });
}

// Renunță la recepție (doar cât timp nimic nu a intrat în stoc). Comanda redevine „de recepționat".
export async function cancel(request, env, ctx, user, params) {
  const id = Number(params.id);
  const cond = `EXISTS (SELECT 1 FROM receptions WHERE id = ?1 AND status IN ${ACTIVE}) AND NOT EXISTS (SELECT 1 FROM pallets WHERE reception_id = ?1 AND status <> 'draft')`;
  const r = await env.DB.batch([
    env.DB.prepare(`DELETE FROM pallet_items WHERE pallet_id IN (SELECT id FROM pallets WHERE reception_id = ?1) AND ${cond}`).bind(id),
    env.DB.prepare(`UPDATE receptions SET status = 'cancelled', completed_at = datetime('now') WHERE id = ?1 AND ${cond}`).bind(id),
    env.DB.prepare("DELETE FROM pallets WHERE reception_id = ?1 AND status = 'draft' AND EXISTS (SELECT 1 FROM receptions WHERE id = ?1 AND status = 'cancelled')").bind(id),
  ]);
  if (!r[1].meta.changes) return error('Recepția nu mai poate fi anulată: o parte din marfă e deja în stoc', 409);
  return json({ ok: true });
}
