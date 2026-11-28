// Multi-firmă (tenant): firma efectivă a cererii.
//
// Fiecare utilizator aparține unei firme (company_id). Datele sunt izolate pe
// firmă: fiecare interogare filtrează/ștampilează după firma efectivă.
//
// Un utilizator „super" (is_super=1) poate administra toate firmele și comuta
// între ele; firma activă o trimite prin antetul `X-Company-Id`. Ceilalți
// utilizatori sunt legați strict de firma lor și antetul e ignorat.
//
// Compatibilitate: tokenurile vechi NU au company_id → implicit firma 1
// (firma existentă), deci sesiunile deja autentificate continuă să meargă.

export function companyId(user, request) {
  const home = Number(user && user.company_id) || 1;
  if (user && user.is_super && request && request.headers) {
    const h = request.headers.get('X-Company-Id');
    const sel = Number(h);
    if (sel && sel > 0) return sel;
  }
  return home;
}

// true dacă userul poate vedea/administra toate firmele.
export function isSuper(user) {
  return !!(user && user.is_super);
}
