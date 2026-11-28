// Rute locații de depozit
import { json, error, readJson } from '../lib/http.js';

export async function list(request, env, ctx, user) {
  const co = user.company;
  // used = câți paleți sunt depozitați în locație (pentru bara de ocupare)
  const url = new URL(request.url);
  const wh = url.searchParams.get('warehouse_id');
  let sql = `
    SELECT l.*, w.name AS warehouse_name,
      (SELECT COUNT(*) FROM pallets p WHERE p.location_id = l.id AND p.status = 'stored') AS used
    FROM locations l LEFT JOIN warehouses w ON w.id = l.warehouse_id`;
  const binds = [co];
  sql += ' WHERE l.company_id = ?';
  if (wh) { sql += ' AND l.warehouse_id = ?'; binds.push(Number(wh)); }
  sql += ' ORDER BY l.code';
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  return json({ locations: results });
}

export async function create(request, env, ctx, user) {
  const co = user.company;
  const b = await readJson(request);
  if (!b?.code) return error('Cod locație obligatoriu', 400);
  try {
    const res = await env.DB.prepare(
      'INSERT INTO locations (code, name, zone, capacity, warehouse_id, company_id) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(b.code.trim(), b.name || null, b.zone || null, Number(b.capacity) || 0, b.warehouse_id ? Number(b.warehouse_id) : null, co).run();
    const location = await env.DB.prepare('SELECT * FROM locations WHERE id = ?').bind(res.meta.last_row_id).first();
    return json({ location }, 201);
  } catch (e) {
    if (String(e).includes('UNIQUE')) return error('Cod locație deja existent', 409);
    throw e;
  }
}

export async function update(request, env, ctx, user, params) {
  const co = user.company;
  const b = await readJson(request);
  const id = Number(params.id);
  const existing = await env.DB.prepare('SELECT * FROM locations WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!existing) return error('Locație inexistentă', 404);
  const m = { ...existing, ...b };
  await env.DB.prepare('UPDATE locations SET code=?, name=?, zone=?, capacity=?, active=?, warehouse_id=? WHERE id=?')
    .bind(m.code, m.name || null, m.zone || null, Number(m.capacity) || 0, m.active ? 1 : 0, m.warehouse_id ? Number(m.warehouse_id) : null, id).run();
  const location = await env.DB.prepare('SELECT * FROM locations WHERE id = ?').bind(id).first();
  return json({ location });
}

export async function remove(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const loc = await env.DB.prepare('SELECT id FROM locations WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!loc) return error('Locație inexistentă', 404);

  // 1) Nu se poate șterge dacă are stoc curent sau paleți depozitați.
  const inv = await env.DB.prepare('SELECT COALESCE(SUM(quantity),0) AS qty, COUNT(*) AS rows FROM inventory WHERE location_id = ?').bind(id).first();
  const storedPallets = await env.DB.prepare("SELECT COUNT(*) AS n FROM pallets WHERE location_id = ? AND status = 'stored'").bind(id).first();
  if ((inv?.qty || 0) !== 0 || (storedPallets?.n || 0) > 0) {
    return error('Locația are stoc sau paleți depozitați. Golește-o (transfer) înainte de ștergere.', 400);
  }

  // 2) Dacă a avut vreodată mișcări/inventar/paleți → o dezactivăm (ascundem), păstrând trasabilitatea.
  const mov = await env.DB.prepare('SELECT COUNT(*) AS n FROM stock_movements WHERE location_id = ?').bind(id).first();
  const anyPallet = await env.DB.prepare('SELECT COUNT(*) AS n FROM pallets WHERE location_id = ?').bind(id).first();
  const hasHistory = (mov?.n || 0) > 0 || (inv?.rows || 0) > 0 || (anyPallet?.n || 0) > 0;

  if (hasHistory) {
    // curățăm rândurile de inventar cu 0 (fără să atingem istoricul de mișcări)
    await env.DB.prepare('DELETE FROM inventory WHERE location_id = ? AND quantity = 0').bind(id).run();
    await env.DB.prepare('UPDATE locations SET active = 0 WHERE id = ?').bind(id).run();
    return json({ ok: true, archived: true });
  }

  // 3) Locație nefolosită vreodată → ștergere definitivă.
  await env.DB.prepare('DELETE FROM locations WHERE id = ?').bind(id).run();
  return json({ ok: true, deleted: true });
}

// Reactivează o locație dezactivată.
export async function reactivate(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  const loc = await env.DB.prepare('SELECT id FROM locations WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!loc) return error('Locație inexistentă', 404);
  await env.DB.prepare('UPDATE locations SET active = 1 WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
