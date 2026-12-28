// Rute utilizatori (doar admin)
import { json, error, readJson } from '../lib/http.js';
import { hashPassword } from '../lib/auth.js';
import { randomToken, QR_LOGIN_PREFIX } from './auth.js';

// Normalizează rolul primit: acceptă cele 3 roluri noi ȘI mapează rolurile vechi
// (operator → gestionar_sef, viewer → user_zebra) — ca schimbarea de rol să meargă
// chiar și dintr-o interfață cache-uită care mai trimite denumirile vechi.
function normRole(r) {
  r = (r || '').toString();
  if (r === 'operator') return 'gestionar_sef';
  if (r === 'viewer') return 'user_zebra';
  if (['admin', 'gestionar_sef', 'user_zebra'].includes(r)) return r;
  return null;
}

export async function list(request, env) {
  const { results } = await env.DB.prepare(
    'SELECT id, email, name, role, active, created_at, last_login, (login_token IS NOT NULL AND login_token<>\'\') AS has_badge FROM users ORDER BY name'
  ).all();
  return json({ users: results });
}

export async function create(request, env) {
  const b = await readJson(request);
  if (!b?.email || !b?.name || !b?.password) return error('email, name și password obligatorii', 400);
  const role = normRole(b.role) || 'user_zebra';
  try {
    const hash = await hashPassword(b.password);
    const res = await env.DB.prepare(
      'INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)'
    ).bind(b.email.toLowerCase().trim(), b.name.trim(), hash, role).run();
    const user = await env.DB.prepare('SELECT id, email, name, role, active, created_at FROM users WHERE id = ?')
      .bind(res.meta.last_row_id).first();
    return json({ user }, 201);
  } catch (e) {
    if (String(e).includes('UNIQUE')) return error('Email deja folosit', 409);
    throw e;
  }
}

export async function update(request, env, ctx, user, params) {
  const b = await readJson(request);
  const id = Number(params.id);
  const existing = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  if (!existing) return error('Utilizator inexistent', 404);
  const role = normRole(b.role) || existing.role;
  const name = b.name?.trim() || existing.name;
  const active = b.active === undefined ? existing.active : (b.active ? 1 : 0);
  await env.DB.prepare('UPDATE users SET name=?, role=?, active=? WHERE id=?').bind(name, role, active, id).run();
  if (b.password) {
    const hash = await hashPassword(b.password);
    await env.DB.prepare('UPDATE users SET password_hash=? WHERE id=?').bind(hash, id).run();
  }
  const updated = await env.DB.prepare('SELECT id, email, name, role, active, created_at FROM users WHERE id = ?').bind(id).first();
  return json({ user: updated });
}

// Generează (sau rotește) tokenul de conectare prin QR pentru un utilizator. Returnează payload-ul QR.
export async function genLoginToken(request, env, ctx, user, params) {
  const id = Number(params.id);
  const existing = await env.DB.prepare('SELECT id, name FROM users WHERE id = ?').bind(id).first();
  if (!existing) return error('Utilizator inexistent', 404);
  const tok = randomToken(24);
  await env.DB.prepare('UPDATE users SET login_token = ? WHERE id = ?').bind(tok, id).run();
  return json({ ok: true, token: tok, payload: QR_LOGIN_PREFIX + tok, user_id: id, name: existing.name });
}

// Revocă tokenul de conectare prin QR (QR-urile vechi nu mai funcționează).
export async function revokeLoginToken(request, env, ctx, user, params) {
  const id = Number(params.id);
  const existing = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(id).first();
  if (!existing) return error('Utilizator inexistent', 404);
  await env.DB.prepare('UPDATE users SET login_token = NULL WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

// Prezență „online": fiecare cerere îi actualizează userului curent last_seen (heartbeat),
// apoi întoarce utilizatorii activi văzuți în ultimele 2 minute. Fereastra de online e scurtă
// ca lista să reflecte cine chiar e în aplicație acum.
export async function presence(request, env, ctx, user) {
  try { await env.DB.prepare("UPDATE users SET last_seen = datetime('now') WHERE id = ?").bind(user.sub).run(); } catch (e) {}
  let results = [];
  try {
    const r = await env.DB.prepare(
      "SELECT id, name, role, last_seen FROM users WHERE active = 1 AND last_seen IS NOT NULL AND last_seen >= datetime('now','-2 minutes') ORDER BY name"
    ).all();
    results = r.results || [];
  } catch (e) {}
  return json({ count: results.length, users: results });
}
