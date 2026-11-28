// Firme (multi-tenant). Doar utilizatorii „super" (is_super=1) pot vedea/crea firme
// și comuta între ele. Fiecare firmă are datele complet izolate (company_id peste tot).
import { json, error, readJson } from '../lib/http.js';
import { hashPassword } from '../lib/auth.js';

function requireSuper(user) {
  return user && user.is_super ? null : error('Doar un super-administrator poate gestiona firmele', 403);
}

// Lista firmelor + câteva numere, pentru comutator și pagina „Firme".
export async function list(request, env, ctx, user) {
  const no = requireSuper(user); if (no) return no;
  const { results } = await env.DB.prepare(`
    SELECT c.id, c.name, c.active, c.created_at,
      (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS user_count,
      (SELECT COUNT(*) FROM products p WHERE p.company_id = c.id AND p.active = 1) AS product_count
    FROM companies c ORDER BY c.id`).all();
  return json({ companies: results, active_company: user.company || 1 });
}

// Creează o firmă nouă + (opțional) primul ei administrator.
export async function create(request, env, ctx, user) {
  const no = requireSuper(user); if (no) return no;
  const b = await readJson(request);
  const name = (b?.name || '').toString().trim();
  if (!name) return error('Numele firmei e obligatoriu', 400);

  const res = await env.DB.prepare('INSERT INTO companies (name, active) VALUES (?, 1)').bind(name).run();
  const companyId = res.meta.last_row_id;

  // Primul admin al firmei (opțional). NU e super — administrează doar firma lui.
  let admin = null;
  const email = (b?.admin_email || '').toString().toLowerCase().trim();
  const adminName = (b?.admin_name || '').toString().trim();
  const password = (b?.admin_password || '').toString();
  if (email && adminName && password) {
    try {
      const hash = await hashPassword(password);
      const ar = await env.DB.prepare(
        "INSERT INTO users (email, name, password_hash, role, company_id, is_super) VALUES (?, ?, ?, 'admin', ?, 0)"
      ).bind(email, adminName, hash, companyId).run();
      admin = { id: ar.meta.last_row_id, email, name: adminName, role: 'admin' };
    } catch (e) {
      // firma rămâne creată; semnalăm doar că adminul n-a putut fi creat (ex. email folosit)
      if (String(e).includes('UNIQUE')) return json({ ok: true, id: companyId, name, admin: null, admin_error: 'Email deja folosit — creează adminul manual.' }, 201);
      throw e;
    }
  }
  return json({ ok: true, id: companyId, name, admin }, 201);
}

// Redenumește / activează-dezactivează o firmă.
export async function update(request, env, ctx, user, params) {
  const no = requireSuper(user); if (no) return no;
  const id = Number(params.id);
  const b = await readJson(request);
  const existing = await env.DB.prepare('SELECT * FROM companies WHERE id = ?').bind(id).first();
  if (!existing) return error('Firmă inexistentă', 404);
  const name = (b?.name || '').toString().trim() || existing.name;
  const active = b?.active === undefined ? existing.active : (b.active ? 1 : 0);
  await env.DB.prepare('UPDATE companies SET name = ?, active = ? WHERE id = ?').bind(name, active, id).run();
  return json({ ok: true, id, name, active });
}
