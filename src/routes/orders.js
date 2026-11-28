// Rute comenzi: inbound (de la furnizori) & outbound (către clienți)
// La finalizare, comanda generează automat mișcări de stoc (receiving / picking).
import { json, error, readJson } from '../lib/http.js';
import { internalEan } from './products.js';

// Un „lock" pe comandă expiră după atâtea secunde fără heartbeat (dispozitiv închis/căzut).
const LOCK_TTL = 300;
const LOCK_ACTIVE = "CASE WHEN o.locked_by IS NOT NULL AND o.locked_at > datetime('now','-" + LOCK_TTL + " seconds') THEN 1 ELSE 0 END AS lock_active";

export async function list(request, env, ctx, user) {
  const co = user.company;
  const url = new URL(request.url);
  const type = url.searchParams.get('type');
  const status = url.searchParams.get('status');
  const kind = url.searchParams.get('kind');
  let sql = `
    SELECT o.*, p.name AS partner_name, c.name AS client_name, ${LOCK_ACTIVE},
           (SELECT COUNT(*) FROM order_lines WHERE order_id = o.id) AS line_count,
           (SELECT COALESCE(SUM(quantity),0) FROM order_lines WHERE order_id = o.id) AS total_qty
    FROM orders o LEFT JOIN partners p ON p.id = o.partner_id LEFT JOIN clients c ON c.id = o.client_id WHERE o.company_id = ?`;
  const binds = [co];
  if (type === 'inbound' || type === 'outbound') { sql += ' AND o.type = ?'; binds.push(type); }
  if (status) { sql += ' AND o.status = ?'; binds.push(status); }
  if (kind === 'normal' || kind === 'supplier_return' || kind === 'client_return') { sql += " AND COALESCE(o.kind,'normal') = ?"; binds.push(kind); }
  sql += ' ORDER BY o.created_at DESC, o.id DESC';
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  return json({ orders: results });
}

export async function get(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const order = await env.DB.prepare(`
    SELECT o.*, p.name AS partner_name, c.name AS client_name, ${LOCK_ACTIVE} FROM orders o
    LEFT JOIN partners p ON p.id = o.partner_id LEFT JOIN clients c ON c.id = o.client_id WHERE o.id = ? AND o.company_id = ?`).bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  const { results: lines } = await env.DB.prepare(`
    SELECT ol.*, pr.sku, pr.name AS product_name, pr.unit
    FROM order_lines ol JOIN products pr ON pr.id = ol.product_id
    WHERE ol.order_id = ? ORDER BY ol.id`).bind(id).all();
  // produse noi anunțate (nu sunt încă produse reale) — se definesc la recepție
  let new_items = [];
  try {
    const r = await env.DB.prepare('SELECT id, name, barcode, quantity FROM order_new_items WHERE order_id = ? ORDER BY id').bind(id).all();
    new_items = r.results || [];
  } catch (e) {}
  return json({ order, lines, new_items });
}

// Recepție: transformă un produs „anunțat" într-un produs real (cu EAN) și îl
// adaugă ca linie pe comandă. Codul: cel dat, altfel EAN intern generat acum.
export async function materializeNewItem(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const itemId = Number(params.itemId);
  const b = await readJson(request).catch(() => ({}));
  const order = await env.DB.prepare('SELECT id, client_id FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  const it = await env.DB.prepare('SELECT * FROM order_new_items WHERE id = ? AND order_id = ?').bind(itemId, id).first();
  if (!it) return error('Produs anunțat inexistent', 404);
  const bcIn = (b?.barcode || it.barcode || '').toString().trim();

  // creează produsul (SKU temporar, apoi cod final din id)
  const tmp = 'TMP-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  const res = await env.DB.prepare(
    'INSERT INTO products (sku, barcode, name, unit, client_id, active, company_id) VALUES (?, ?, ?, ?, ?, 1, ?)'
  ).bind(tmp, bcIn || null, it.name, 'buc', order.client_id || null, co).run();
  const pid = res.meta.last_row_id;
  const barcode = bcIn || internalEan(pid);
  try { await env.DB.prepare('UPDATE products SET barcode=?, sku=? WHERE id=?').bind(barcode, barcode, pid).run(); }
  catch (e) {
    await env.DB.prepare('DELETE FROM products WHERE id=?').bind(pid).run();
    if (String(e).includes('UNIQUE')) return error('EAN sau SKU deja existent', 409);
    throw e;
  }
  // adaugă linia și șterge „anunțul"
  await env.DB.prepare('INSERT INTO order_lines (order_id, product_id, quantity, company_id) VALUES (?, ?, ?, ?)').bind(id, pid, it.quantity, co).run();
  await env.DB.prepare('DELETE FROM order_new_items WHERE id = ?').bind(itemId).run();
  const product = await env.DB.prepare('SELECT id, sku, barcode, name FROM products WHERE id = ?').bind(pid).first();
  return json({ ok: true, product });
}

export async function create(request, env, ctx, user) {
  const co = user.company;
  const b = await readJson(request);
  // Retururile reutilizează motorul de comenzi: retur client = intrare (marfa revine
  // în stoc), retur furnizor = ieșire (marfa pleacă înapoi la furnizor).
  const kind = ['supplier_return', 'client_return'].includes(b?.kind) ? b.kind : 'normal';
  let type = b?.type;
  if (kind === 'client_return') type = 'inbound';
  else if (kind === 'supplier_return') type = 'outbound';
  if (!['inbound', 'outbound'].includes(type)) return error('type (inbound/outbound) obligatoriu', 400);
  if (!Array.isArray(b.lines) || b.lines.length === 0) return error('Cel puțin o linie de comandă', 400);
  for (const l of b.lines) {
    if (!l.product_id || !(Number(l.quantity) > 0)) return error('Fiecare linie are product_id și cantitate > 0', 400);
  }

  const prefix = kind === 'client_return' ? 'RET-C' : kind === 'supplier_return' ? 'RET-S' : (type === 'inbound' ? 'IN' : 'OUT');
  const res = await env.DB.prepare(
    'INSERT INTO orders (code, type, kind, partner_id, status, note, reason, ref_order_id, user_id, company_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind('TMP', type, kind, b.partner_id || null, 'draft', b.note || null, (b.reason || null), (Number(b.ref_order_id) || null), user.sub, co).run();
  const id = res.meta.last_row_id;
  const code = prefix + '-' + String(id).padStart(5, '0');
  await env.DB.prepare('UPDATE orders SET code = ? WHERE id = ?').bind(code, id).run();

  await env.DB.batch(b.lines.map((l) =>
    env.DB.prepare('INSERT INTO order_lines (order_id, product_id, quantity, uom, uom_qty, company_id) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, Number(l.product_id), Number(l.quantity), (l.uom || null), (Number(l.uom_qty) || null), co)
  ));
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  return json({ order }, 201);
}

export async function setStatus(request, env, ctx, user, params) {
  const co = user.company;
  const b = await readJson(request);
  const id = Number(params.id);
  if (!['draft', 'confirmed', 'cancelled'].includes(b?.status)) return error('Status invalid (draft/confirmed/cancelled)', 400);
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.status === 'completed') return error('Comanda e deja finalizată', 400);
  await env.DB.prepare('UPDATE orders SET status = ? WHERE id = ?').bind(b.status, id).run();
  if (b.status === 'cancelled') await releaseLock(env, id); // anularea eliberează procesarea
  return json({ ok: true, status: b.status });
}

// ---- Blocare comandă „în procesare" (lock cu heartbeat) ----
async function releaseLock(env, id) {
  await env.DB.prepare('UPDATE orders SET locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?').bind(id).run();
}

// Preia (sau reînnoiește) procesarea comenzii. Dacă altcineva o procesează activ → 409.
export async function lock(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const order = await env.DB.prepare('SELECT status, locked_by, locked_name, locked_at FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.status === 'completed') return error('Comanda e deja finalizată', 400);
  if (order.status === 'cancelled') return error('Comanda e anulată', 400);
  const held = await env.DB.prepare(
    "SELECT 1 FROM orders WHERE id = ? AND locked_by IS NOT NULL AND locked_by <> ? AND locked_at > datetime('now','-" + LOCK_TTL + " seconds')"
  ).bind(id, user.sub).first();
  if (held) {
    return json({ ok: false, locked: true, locked_by: order.locked_by, locked_name: order.locked_name,
      error: 'Comanda este procesată de ' + (order.locked_name || 'alt utilizator') }, 409);
  }
  await env.DB.prepare("UPDATE orders SET locked_by = ?, locked_name = ?, locked_at = datetime('now') WHERE id = ?")
    .bind(user.sub, user.name || ('#' + user.sub), id).run();
  return json({ ok: true, locked_by: user.sub, locked_name: user.name || ('#' + user.sub) });
}

// Eliberează procesarea comenzii (scoate utilizatorul blocat).
// Orice operator+ o poate elibera — util când cineva a rămas blocat pe comandă
// (dispozitiv închis/căzut) iar altcineva trebuie să preia procesarea.
export async function unlock(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const order = await env.DB.prepare('SELECT locked_by, locked_name FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  const freed = order.locked_name || null;
  await releaseLock(env, id);
  return json({ ok: true, freed });
}

// Finalizează comanda: aplică mișcările de stoc într-o locație aleasă.
// inbound => intrare (+, stocul crește imediat).
// outbound => „stoc tampon": marfa se PREGĂTEȘTE (se rezervă) în locație, dar
//   stocul fizic NU scade până nu pleacă efectiv din depozit. Comanda devine
//   „prepared"; scăderea propriu-zisă se face din depart() („Marfa a plecat").
export async function complete(request, env, ctx, user, params) {
  const co = user.company;
  const b = await readJson(request);
  const id = Number(params.id);
  const locationId = Number(b?.location_id);
  if (!locationId) return error('location_id obligatoriu', 400);

  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.status === 'completed') return error('Comanda e deja finalizată', 400);
  if (order.status === 'cancelled') return error('Comanda e anulată', 400);
  // respectă lock-ul: doar cel care procesează (sau lock liber/învechit) o poate finaliza
  if (order.locked_by && order.locked_by !== user.sub && user.role !== 'admin') {
    const held = await env.DB.prepare(
      "SELECT locked_name FROM orders WHERE id = ? AND locked_at > datetime('now','-" + LOCK_TTL + " seconds')"
    ).bind(id).first();
    if (held) return error('Comanda este procesată de ' + (held.locked_name || 'alt utilizator'), 409);
  }

  const { results: lines } = await env.DB.prepare('SELECT * FROM order_lines WHERE order_id = ?').bind(id).all();
  if (!lines.length) return error('Comanda nu are linii', 400);

  // --- OUTBOUND: pregătire (stoc tampon) — verifică disponibilul, dar NU scade ---
  if (order.type !== 'inbound') {
    for (const l of lines) {
      const inv = await env.DB.prepare('SELECT quantity FROM inventory WHERE product_id = ? AND location_id = ?')
        .bind(l.product_id, locationId).first();
      const avail = inv?.quantity || 0;
      if (avail < l.quantity) {
        const pr = await env.DB.prepare('SELECT sku FROM products WHERE id = ?').bind(l.product_id).first();
        return error('Stoc insuficient pentru ' + (pr?.sku || ('#' + l.product_id)) + ' (disponibil: ' + avail + ', necesar: ' + l.quantity + ')', 400);
      }
    }
    const stmts = lines.map((l) => env.DB.prepare('UPDATE order_lines SET qty_done = quantity WHERE id = ?').bind(l.id));
    stmts.push(env.DB.prepare("UPDATE orders SET status = 'prepared', prepared_location_id = ?, processed_by = ?, processed_by_name = ?, processed_at = datetime('now'), locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?").bind(locationId, user.sub, user.name || ('#' + user.sub), id));
    await env.DB.batch(stmts);
    return json({ ok: true, status: 'prepared' });
  }

  // --- INBOUND: intrare imediată în stoc ---
  const stmts = [];
  for (const l of lines) {
    const delta = l.quantity;
    stmts.push(env.DB.prepare(`
      INSERT INTO inventory (product_id, location_id, quantity, company_id) VALUES (?, ?, ?, ?)
      ON CONFLICT(product_id, location_id)
      DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = datetime('now')`)
      .bind(l.product_id, locationId, delta, co));
    stmts.push(env.DB.prepare(`
      INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, company_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(l.product_id, locationId, order.type, delta, order.code, 'comandă ' + order.code, user.sub, co));
    stmts.push(env.DB.prepare('UPDATE order_lines SET qty_done = quantity WHERE id = ?').bind(l.id));
  }
  stmts.push(env.DB.prepare("UPDATE orders SET status = 'completed', completed_at = datetime('now'), processed_by = ?, processed_by_name = ?, processed_at = datetime('now'), locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?").bind(user.sub, user.name || ('#' + user.sub), id));
  await env.DB.batch(stmts);

  return json({ ok: true, status: 'completed' });
}

// Picking pe palet: scade o cantitate dintr-un palet anume (produsul din linia comenzii),
// din locația paletului, și o înregistrează la linie (qty_done). Scade stocul imediat.
// Body: { line_id, pallet_id, quantity }
export async function pickPallet(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const b = await readJson(request);
  const lineId = Number(b?.line_id);
  const palletId = Number(b?.pallet_id);
  let qty = Math.floor(Number(b?.quantity) || 0);
  if (!lineId || !palletId || qty <= 0) return error('line_id, pallet_id și cantitate > 0 obligatorii', 400);

  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.type !== 'outbound') return error('Doar comenzile de ieșire', 400);
  if (order.status === 'completed' || order.status === 'cancelled') return error('Comanda e finalizată/anulată', 400);

  const line = await env.DB.prepare('SELECT * FROM order_lines WHERE id = ? AND order_id = ?').bind(lineId, id).first();
  if (!line) return error('Linie inexistentă', 404);
  const pallet = await env.DB.prepare("SELECT * FROM pallets WHERE id = ? AND status <> 'shipped' AND company_id = ?").bind(palletId, co).first();
  if (!pallet) return error('Palet inexistent sau expediat', 404);
  if (!pallet.location_id) return error('Paletul nu are locație', 400);
  const item = await env.DB.prepare('SELECT * FROM pallet_items WHERE pallet_id = ? AND product_id = ?').bind(palletId, line.product_id).first();
  if (!item || item.quantity <= 0) return error('Paletul nu are acest produs', 400);

  const remainingLine = Number(line.quantity) - Number(line.qty_done || 0);
  if (remainingLine <= 0) return error('Linia e deja completă', 400);
  qty = Math.min(qty, Number(item.quantity), remainingLine);

  const inv = await env.DB.prepare('SELECT quantity FROM inventory WHERE product_id = ? AND location_id = ?').bind(line.product_id, pallet.location_id).first();
  const avail = inv?.quantity || 0;
  if (avail < qty) return error('Stoc insuficient în locația paletului (disponibil: ' + avail + ')', 400);

  const stmts = [
    env.DB.prepare('UPDATE pallet_items SET quantity = quantity - ? WHERE id = ?').bind(qty, item.id),
    env.DB.prepare("UPDATE inventory SET quantity = quantity - ?, updated_at = datetime('now') WHERE product_id = ? AND location_id = ?").bind(qty, line.product_id, pallet.location_id),
    env.DB.prepare("INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, lot, company_id) VALUES (?, ?, 'outbound', ?, ?, ?, ?, ?, ?)").bind(line.product_id, pallet.location_id, -qty, order.code, 'pick palet ' + pallet.code, user.sub, pallet.lot || null, co),
    env.DB.prepare('UPDATE order_lines SET qty_done = qty_done + ? WHERE id = ?').bind(qty, lineId),
  ];
  await env.DB.batch(stmts);

  // dacă paletul a rămas gol complet, îl marcăm expediat
  const left = await env.DB.prepare('SELECT COALESCE(SUM(quantity),0) AS n FROM pallet_items WHERE pallet_id = ?').bind(palletId).first();
  if ((left?.n || 0) <= 0) await env.DB.prepare("UPDATE pallets SET status = 'shipped' WHERE id = ?").bind(palletId).run();

  // dacă toate liniile sunt complete → comanda finalizată
  const lines = await env.DB.prepare('SELECT quantity, qty_done FROM order_lines WHERE order_id = ?').bind(id).all();
  const allDone = (lines.results || []).every((l) => Number(l.qty_done) >= Number(l.quantity));
  if (allDone) {
    await env.DB.prepare("UPDATE orders SET status = 'completed', completed_at = datetime('now'), processed_by = ?, processed_by_name = ?, processed_at = datetime('now'), locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?")
      .bind(user.sub, user.name || ('#' + user.sub), id).run();
  }
  return json({ ok: true, picked: qty, order_completed: allDone });
}

// „Marfa a plecat": scade efectiv stocul unei comenzi de ieșire pregătite.
// Folosește locația unde a fost pregătită; re-verifică disponibilul înainte de scădere.
export async function depart(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.type === 'inbound') return error('Doar comenzile de ieșire pot pleca din depozit', 400);
  if (order.status === 'cancelled') return error('Comanda e anulată', 400);
  if (order.status === 'completed') return error('Comanda a plecat deja', 400);
  if (order.status !== 'prepared') return error('Comanda trebuie pregătită mai întâi (picking)', 400);
  const locationId = Number(order.prepared_location_id);
  if (!locationId) return error('Comanda nu are locație de pregătire', 400);

  const { results: lines } = await env.DB.prepare('SELECT * FROM order_lines WHERE order_id = ?').bind(id).all();
  if (!lines.length) return error('Comanda nu are linii', 400);

  // re-verifică stocul (poate s-a schimbat între pregătire și plecare)
  for (const l of lines) {
    const inv = await env.DB.prepare('SELECT quantity FROM inventory WHERE product_id = ? AND location_id = ?')
      .bind(l.product_id, locationId).first();
    const avail = inv?.quantity || 0;
    if (avail < l.quantity) {
      const pr = await env.DB.prepare('SELECT sku FROM products WHERE id = ?').bind(l.product_id).first();
      return error('Stoc insuficient pentru ' + (pr?.sku || ('#' + l.product_id)) + ' (disponibil: ' + avail + ', necesar: ' + l.quantity + ')', 400);
    }
  }

  const stmts = [];
  for (const l of lines) {
    const delta = -l.quantity;
    stmts.push(env.DB.prepare(`
      INSERT INTO inventory (product_id, location_id, quantity, company_id) VALUES (?, ?, ?, ?)
      ON CONFLICT(product_id, location_id)
      DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = datetime('now')`)
      .bind(l.product_id, locationId, delta, co));
    stmts.push(env.DB.prepare(`
      INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, company_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(l.product_id, locationId, order.type, delta, order.code, 'plecare marfă ' + order.code, user.sub, co));
  }
  stmts.push(env.DB.prepare("UPDATE orders SET status = 'completed', completed_at = datetime('now') WHERE id = ?").bind(id));
  await env.DB.batch(stmts);

  return json({ ok: true, status: 'completed' });
}

// Transformă o comandă între intrare și ieșire (ex. retur, tip greșit).
// Permis doar dacă nu e finalizată (stocul nu s-a mișcat).
export async function convertType(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const b = await readJson(request).catch(() => ({}));
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  if (order.status === 'completed') return error('Comanda finalizată nu mai poate fi transformată', 400);
  const target = (b?.type === 'inbound' || b?.type === 'outbound') ? b.type : (order.type === 'inbound' ? 'outbound' : 'inbound');
  if (target === order.type) return json({ ok: true, type: order.type, code: order.code });
  const num = (String(order.code || '').replace(/[^0-9]/g, '') || String(id)).padStart(5, '0');
  const code = (target === 'inbound' ? 'IN-' : 'OUT-') + num;
  const newStatus = order.status === 'prepared' ? 'confirmed' : order.status; // 'prepared' e specific ieșirii
  await env.DB.prepare(
    "UPDATE orders SET type = ?, code = ?, status = ?, prepared_location_id = NULL, locked_by = NULL, locked_name = NULL, locked_at = NULL WHERE id = ?"
  ).bind(target, code, newStatus, id).run();
  return json({ ok: true, type: target, code });
}

export async function remove(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const order = await env.DB.prepare('SELECT status FROM orders WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  // Comenzile finalizate pot fi șterse doar de admin (stocul deja mișcat NU se reversează automat).
  if (order.status === 'completed' && user.role !== 'admin') {
    return error('Doar un administrator poate șterge o comandă finalizată', 403);
  }
  try { await env.DB.prepare('DELETE FROM order_new_items WHERE order_id = ?').bind(id).run(); } catch (e) {}
  await env.DB.prepare('DELETE FROM orders WHERE id = ?').bind(id).run(); // liniile cad prin ON DELETE CASCADE
  return json({ ok: true });
}
