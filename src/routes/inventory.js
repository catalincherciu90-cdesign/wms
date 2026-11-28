// Rute stoc: vizualizare, mișcări, recepție (inbound), expediere (outbound), ajustare, transfer
import { json, error, csv, readJson } from '../lib/http.js';

// Stoc curent, agregat + detaliat pe locație
export async function stock(request, env, ctx, user) {
  const co = user.company;
  const url = new URL(request.url);
  const productId = url.searchParams.get('product_id');
  let sql = `
    SELECT i.id, i.quantity, i.updated_at,
           p.id AS product_id, p.sku, p.name AS product_name, p.reorder_point, p.unit,
           l.id AS location_id, l.code AS location_code
    FROM inventory i
    JOIN products p  ON p.id = i.product_id
    JOIN locations l ON l.id = i.location_id
    WHERE i.quantity <> 0 AND p.company_id = ?`;
  const clientId = url.searchParams.get('client_id');
  const warehouseId = url.searchParams.get('warehouse_id');
  const binds = [co];
  if (productId) { sql += ' AND p.id = ?'; binds.push(Number(productId)); }
  if (clientId) { sql += ' AND p.client_id = ?'; binds.push(Number(clientId)); }
  if (warehouseId) { sql += ' AND l.warehouse_id = ?'; binds.push(Number(warehouseId)); }
  sql += ' ORDER BY p.name, l.code';
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  return json({ stock: results });
}

// Stoc total per produs (pentru dashboard / listă). Opțional filtrat pe client.
export async function summary(request, env, ctx, user) {
  const co = user.company;
  const url = new URL(request.url);
  const clientId = url.searchParams.get('client_id');
  const warehouseId = url.searchParams.get('warehouse_id');
  let sql = `
    SELECT p.id AS product_id, p.sku, p.name, p.unit, p.reorder_point, p.pcs_per_inner, p.inner_per_master,
           COALESCE(SUM(i.quantity), 0) AS total,
           (SELECT COALESCE(SUM(ol.quantity),0) FROM order_lines ol JOIN orders o ON o.id = ol.order_id
              WHERE ol.product_id = p.id AND o.type='outbound' AND o.status NOT IN ('completed','cancelled')) AS reserved,
           CASE WHEN COALESCE(SUM(i.quantity),0) <= p.reorder_point THEN 1 ELSE 0 END AS low
    FROM products p
    LEFT JOIN inventory i ON i.product_id = p.id`;
  if (warehouseId) sql += ' LEFT JOIN locations l ON l.id = i.location_id';
  sql += ' WHERE p.active = 1 AND p.company_id = ?';
  const binds = [co];
  if (clientId) { sql += ' AND p.client_id = ?'; binds.push(Number(clientId)); }
  if (warehouseId) { sql += ' AND l.warehouse_id = ?'; binds.push(Number(warehouseId)); }
  sql += ' GROUP BY p.id ORDER BY p.name';
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  for (const r of results) r.available = (r.total || 0) - (r.reserved || 0);
  return json({ summary: results });
}

export async function movements(request, env, ctx, user) {
  const co = user.company;
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get('limit')) || 100, 500);
  const { results } = await env.DB.prepare(`
    SELECT m.*, p.sku, p.name AS product_name, l.code AS location_code, u.name AS user_name
    FROM stock_movements m
    JOIN products p  ON p.id = m.product_id
    JOIN locations l ON l.id = m.location_id
    LEFT JOIN users u ON u.id = m.user_id
    WHERE p.company_id = ?
    ORDER BY m.created_at DESC, m.id DESC
    LIMIT ?`).bind(co, limit).all();
  return json({ movements: results });
}

// Helper intern: aplică o mișcare (delta poate fi + sau −), cu verificare de stoc.
// company_id izolează pe firmă: produsul și locația trebuie să aparțină firmei,
// iar rândurile noi de inventar/mișcare se ștampilează cu firma.
async function applyMovement(env, { product_id, location_id, delta, type, reference, note, user_id, lot, eff_date, company_id }) {
  if (company_id) {
    const okP = await env.DB.prepare('SELECT id FROM products WHERE id = ? AND company_id = ?').bind(product_id, company_id).first();
    const okL = await env.DB.prepare('SELECT id FROM locations WHERE id = ? AND company_id = ?').bind(location_id, company_id).first();
    if (!okP || !okL) throw new Error('Produs sau locație inexistentă pentru firmă');
  }
  const cur = await env.DB.prepare('SELECT quantity FROM inventory WHERE product_id = ? AND location_id = ?')
    .bind(product_id, location_id).first();
  const current = cur?.quantity || 0;
  if (delta < 0 && current + delta < 0) {
    throw new Error(`Stoc insuficient în locație (disponibil: ${current})`);
  }
  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO inventory (product_id, location_id, quantity, company_id) VALUES (?, ?, ?, ?)
      ON CONFLICT(product_id, location_id)
      DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = datetime('now')`)
      .bind(product_id, location_id, delta, company_id || null),
    env.DB.prepare(`
      INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, lot, eff_date, company_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(product_id, location_id, type, delta, reference || null, note || null, user_id || null, lot || null, eff_date || null, company_id || null),
  ]);
}

export async function receive(request, env, ctx, user) {
  const b = await readJson(request);
  const qty = Number(b?.quantity);
  if (!b?.product_id || !b?.location_id || !(qty > 0)) return error('product_id, location_id și cantitate > 0 obligatorii', 400);
  try {
    await applyMovement(env, {
      product_id: Number(b.product_id), location_id: Number(b.location_id),
      delta: qty, type: 'inbound', reference: b.reference, note: b.note, user_id: user.sub,
      lot: b.lot, eff_date: b.eff_date, company_id: user.company,
    });
    return json({ ok: true });
  } catch (e) { return error(String(e.message || e), 400); }
}

export async function ship(request, env, ctx, user) {
  const b = await readJson(request);
  const qty = Number(b?.quantity);
  if (!b?.product_id || !b?.location_id || !(qty > 0)) return error('product_id, location_id și cantitate > 0 obligatorii', 400);
  try {
    await applyMovement(env, {
      product_id: Number(b.product_id), location_id: Number(b.location_id),
      delta: -qty, type: 'outbound', reference: b.reference, note: b.note, user_id: user.sub,
      company_id: user.company,
    });
    return json({ ok: true });
  } catch (e) { return error(String(e.message || e), 400); }
}

// Consum rapid (consumabile): scade o cantitate din stoc, din locațiile care au
// stoc (în ordine, cea mai plină prima). Pentru butonul „s-a schimbat/consumat".
export async function consume(request, env, ctx, user) {
  const b = await readJson(request);
  const co = user.company;
  const pid = Number(b?.product_id);
  const qty = Math.floor(Number(b?.quantity) || 0);
  if (!pid || qty <= 0) return error('product_id și cantitate > 0 obligatorii', 400);
  const prod = await env.DB.prepare('SELECT id FROM products WHERE id = ? AND company_id = ?').bind(pid, co).first();
  if (!prod) return error('Produs inexistent', 404);
  const { results: rows } = await env.DB.prepare(
    'SELECT location_id, quantity FROM inventory WHERE product_id = ? AND quantity > 0 ORDER BY quantity DESC'
  ).bind(pid).all();
  const total = rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
  if (total < qty) return error('Stoc insuficient (disponibil: ' + total + ')', 400);
  let rem = qty;
  const stmts = [];
  for (const r of rows) {
    if (rem <= 0) break;
    const take = Math.min(Number(r.quantity) || 0, rem);
    stmts.push(env.DB.prepare("UPDATE inventory SET quantity = quantity - ?, updated_at = datetime('now') WHERE product_id = ? AND location_id = ?").bind(take, pid, r.location_id));
    stmts.push(env.DB.prepare("INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, company_id) VALUES (?, ?, 'outbound', ?, 'CONSUM', 'consum consumabil', ?, ?)").bind(pid, r.location_id, -take, user.sub, co));
    rem -= take;
  }
  await env.DB.batch(stmts);
  return json({ ok: true, consumed: qty });
}

export async function adjust(request, env, ctx, user) {
  const b = await readJson(request);
  const delta = Number(b?.delta);
  if (!b?.product_id || !b?.location_id || !Number.isFinite(delta) || delta === 0) {
    return error('product_id, location_id și delta (≠0) obligatorii', 400);
  }
  try {
    await applyMovement(env, {
      product_id: Number(b.product_id), location_id: Number(b.location_id),
      delta, type: 'adjust', reference: b.reference, note: b.note || 'ajustare manuală', user_id: user.sub,
      company_id: user.company,
    });
    return json({ ok: true });
  } catch (e) { return error(String(e.message || e), 400); }
}

export async function transfer(request, env, ctx, user) {
  const b = await readJson(request);
  const qty = Number(b?.quantity);
  if (!b?.product_id || !b?.from_location_id || !b?.to_location_id || !(qty > 0)) {
    return error('product_id, from_location_id, to_location_id și cantitate > 0 obligatorii', 400);
  }
  if (b.from_location_id === b.to_location_id) return error('Locațiile trebuie să difere', 400);
  try {
    await applyMovement(env, {
      product_id: Number(b.product_id), location_id: Number(b.from_location_id),
      delta: -qty, type: 'transfer', reference: b.reference, note: `transfer către loc #${b.to_location_id}`, user_id: user.sub,
      company_id: user.company,
    });
    await applyMovement(env, {
      product_id: Number(b.product_id), location_id: Number(b.to_location_id),
      delta: qty, type: 'transfer', reference: b.reference, note: `transfer din loc #${b.from_location_id}`, user_id: user.sub,
      company_id: user.company,
    });
    return json({ ok: true });
  } catch (e) { return error(String(e.message || e), 400); }
}

// Mută TOT stocul dintr-o locație în alta (toate produsele, cantitățile întregi), dintr-o singură operație.
export async function transferLocation(request, env, ctx, user) {
  const b = await readJson(request);
  const co = user.company;
  const from = Number(b?.from_location_id), to = Number(b?.to_location_id);
  if (!from || !to) return error('from_location_id și to_location_id obligatorii', 400);
  if (from === to) return error('Locațiile trebuie să difere', 400);
  const src = await env.DB.prepare('SELECT id FROM locations WHERE id = ? AND company_id = ?').bind(from, co).first();
  const dst = await env.DB.prepare('SELECT id FROM locations WHERE id = ? AND company_id = ?').bind(to, co).first();
  if (!src) return error('Locația sursă inexistentă', 404);
  if (!dst) return error('Locația destinație inexistentă', 404);

  const { results: rows } = await env.DB.prepare('SELECT product_id, quantity FROM inventory WHERE location_id = ? AND quantity > 0').bind(from).all();
  if (!rows.length) return error('Locația sursă nu are stoc de mutat', 400);

  const note = 'mutare locație #' + from + ' → #' + to;
  const stmts = [];
  const upsert = 'INSERT INTO inventory (product_id, location_id, quantity, company_id) VALUES (?, ?, ?, ?) ' +
    "ON CONFLICT(product_id, location_id) DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = datetime('now')";
  const mov = 'INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, company_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  for (const r of rows) {
    const q = Number(r.quantity);
    stmts.push(env.DB.prepare(upsert).bind(r.product_id, from, -q, co));
    stmts.push(env.DB.prepare(upsert).bind(r.product_id, to, q, co));
    stmts.push(env.DB.prepare(mov).bind(r.product_id, from, 'transfer', -q, 'MUTARE', note, user.sub, co));
    stmts.push(env.DB.prepare(mov).bind(r.product_id, to, 'transfer', q, 'MUTARE', note, user.sub, co));
  }
  await env.DB.batch(stmts);
  return json({ ok: true, moved_products: rows.length });
}

// Resetează stocul la 0 (toate produsele sau doar ale unui client). Distructiv — doar admin.
// Înregistrează o mișcare de ajustare (referință RESET) pentru fiecare poziție, ca audit.
export async function resetAll(request, env, ctx, user) {
  const co = user.company;
  const b = await readJson(request);
  if (b?.confirm !== 'RESET') return error('Confirmare lipsă (confirm:"RESET").', 400);
  const clientId = b?.client_id ? Number(b.client_id) : null;

  // Întotdeauna limitat la firma curentă (JOIN products pentru company_id).
  let sql = 'SELECT i.product_id, i.location_id, i.quantity FROM inventory i JOIN products p ON p.id = i.product_id WHERE i.quantity <> 0 AND p.company_id = ?';
  const binds = [co];
  if (clientId) { sql += ' AND p.client_id = ?'; binds.push(clientId); }
  const { results: rows } = await env.DB.prepare(sql).bind(...binds).all();
  if (!rows.length) return json({ ok: true, zeroed: 0 });

  const movSql = 'INSERT INTO stock_movements (product_id, location_id, type, quantity, reference, note, user_id, company_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  const CH = 40;
  for (let i = 0; i < rows.length; i += CH) {
    const batch = rows.slice(i, i + CH).map((r) =>
      env.DB.prepare(movSql).bind(r.product_id, r.location_id, 'adjust', -Number(r.quantity), 'RESET', 'reset stoc la 0', user.sub, co));
    await env.DB.batch(batch);
  }
  if (clientId) {
    await env.DB.prepare("UPDATE inventory SET quantity = 0, updated_at = datetime('now') WHERE quantity <> 0 AND product_id IN (SELECT id FROM products WHERE company_id = ? AND client_id = ?)").bind(co, clientId).run();
  } else {
    await env.DB.prepare("UPDATE inventory SET quantity = 0, updated_at = datetime('now') WHERE quantity <> 0 AND product_id IN (SELECT id FROM products WHERE company_id = ?)").bind(co).run();
  }
  return json({ ok: true, zeroed: rows.length });
}

export async function exportStockCsv(request, env, ctx, user) {
  const co = user.company;
  const { results } = await env.DB.prepare(`
    SELECT p.sku, p.name, l.code AS location, i.quantity, i.updated_at
    FROM inventory i JOIN products p ON p.id = i.product_id JOIN locations l ON l.id = i.location_id
    WHERE i.quantity <> 0 AND p.company_id = ? ORDER BY p.name, l.code`).bind(co).all();
  const rows = [['sku', 'produs', 'locatie', 'cantitate', 'actualizat']];
  for (const r of results) rows.push([r.sku, r.name, r.location, r.quantity, r.updated_at]);
  return csv(rows, 'stoc.csv');
}
