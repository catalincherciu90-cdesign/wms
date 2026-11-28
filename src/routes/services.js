// Servicii (manipulare, ambalare, transport…) cu preț + atașare la comenzi.
import { json, error, readJson } from '../lib/http.js';

// ── Catalog servicii ────────────────────────────────────────────────────────
export async function list(request, env, ctx, user) {
  const co = user.company;
  const url = new URL(request.url);
  const all = url.searchParams.get('all') === '1';
  const sql = all
    ? 'SELECT * FROM services WHERE company_id = ? ORDER BY name'
    : 'SELECT * FROM services WHERE active = 1 AND company_id = ? ORDER BY name';
  const { results } = await env.DB.prepare(sql).bind(co).all();
  return json({ services: results });
}

export async function create(request, env, ctx, user) {
  const co = user.company;
  const b = await readJson(request);
  const name = (b?.name ?? '').toString().trim();
  if (!name) return error('Numele serviciului e obligatoriu', 400);
  const price = Number(b?.price) || 0;
  const res = await env.DB.prepare(
    'INSERT INTO services (name, price, unit, company_id) VALUES (?, ?, ?, ?)'
  ).bind(name, price, (b?.unit ?? '').toString().trim() || null, co).run();
  const service = await env.DB.prepare('SELECT * FROM services WHERE id = ?').bind(res.meta.last_row_id).first();
  return json({ service }, 201);
}

export async function update(request, env, ctx, user, params) {
  const co = user.company;
  const b = await readJson(request);
  const id = Number(params.id);
  const existing = await env.DB.prepare('SELECT * FROM services WHERE id = ? AND company_id = ?').bind(id, co).first();
  if (!existing) return error('Serviciu inexistent', 404);
  const m = { ...existing, ...b };
  await env.DB.prepare('UPDATE services SET name=?, price=?, unit=?, active=? WHERE id=?')
    .bind((m.name || '').toString().trim(), Number(m.price) || 0, (m.unit ?? '') ? String(m.unit).trim() : null, m.active ? 1 : 0, id).run();
  const service = await env.DB.prepare('SELECT * FROM services WHERE id = ?').bind(id).first();
  return json({ service });
}

export async function remove(request, env, ctx, user, params) {
  const co = user.company;
  const id = Number(params.id);
  await env.DB.prepare('DELETE FROM services WHERE id = ? AND company_id = ?').bind(id, co).run();
  return json({ ok: true });
}

// ── Servicii atașate unei comenzi ───────────────────────────────────────────
export async function listForOrder(request, env, ctx, user, params) {
  const co = user.company;
  const orderId = Number(params.id);
  const order = await env.DB.prepare('SELECT id FROM orders WHERE id = ? AND company_id = ?').bind(orderId, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  const { results } = await env.DB.prepare(
    'SELECT id, service_id, name, price, quantity FROM order_services WHERE order_id = ? ORDER BY id'
  ).bind(orderId).all();
  const total = results.reduce((a, r) => a + (Number(r.price) || 0) * (Number(r.quantity) || 0), 0);
  return json({ services: results, total });
}

export async function addToOrder(request, env, ctx, user, params) {
  const co = user.company;
  const orderId = Number(params.id);
  const b = await readJson(request);
  const order = await env.DB.prepare('SELECT id FROM orders WHERE id = ? AND company_id = ?').bind(orderId, co).first();
  if (!order) return error('Comandă inexistentă', 404);

  const qty = Number(b?.quantity) > 0 ? Number(b.quantity) : 1;
  let name, price, serviceId = null;
  if (b?.service_id) {
    const s = await env.DB.prepare('SELECT * FROM services WHERE id = ? AND company_id = ?').bind(Number(b.service_id), co).first();
    if (!s) return error('Serviciu inexistent', 404);
    serviceId = s.id; name = s.name; price = Number(s.price) || 0;
  } else {
    // serviciu ad-hoc (nume + preț date direct)
    name = (b?.name ?? '').toString().trim();
    if (!name) return error('Alege un serviciu sau dă un nume', 400);
    price = Number(b?.price) || 0;
  }
  const res = await env.DB.prepare(
    'INSERT INTO order_services (order_id, service_id, name, price, quantity, company_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(orderId, serviceId, name, price, qty, co).run();
  const line = await env.DB.prepare('SELECT id, service_id, name, price, quantity FROM order_services WHERE id = ?').bind(res.meta.last_row_id).first();
  return json({ line }, 201);
}

export async function removeFromOrder(request, env, ctx, user, params) {
  const co = user.company;
  const orderId = Number(params.id);
  const lineId = Number(params.lineId);
  const order = await env.DB.prepare('SELECT id FROM orders WHERE id = ? AND company_id = ?').bind(orderId, co).first();
  if (!order) return error('Comandă inexistentă', 404);
  await env.DB.prepare('DELETE FROM order_services WHERE id = ? AND order_id = ?').bind(lineId, orderId).run();
  return json({ ok: true });
}
