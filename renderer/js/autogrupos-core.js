// Automatic groups (no DOM; the tests import this file): two or more agents (Paddock consoles or outside Claude sessions) working on
// the same project form a team by themselves, so the board shows they belong together even if nobody grouped them.
// An automatic team = { id, nombre, color, auto: true, proyecto }. Manual teams are never touched.

// Folder name of a project root: "/srv/code/acme/" → "acme".
export const nombreProyecto = (p) => String(p || '').replace(/\/+$/, '').split('/').pop() || String(p || '');

// miembros = live agents of ONE workspace: [{ key, proyecto, equipo }] · equipos = that workspace's teams
// vetados = projects whose automatic team the user took apart (they stay apart) · sueltos = keys the user took out of an automatic team
// → { crear: [{ proyecto, keys }], asignar: [{ equipo, keys }], soltar: [{ equipo, keys, disolver }] }
export function planAutoGrupos({ miembros = [], equipos = [], vetados = [], sueltos = [] }) {
  const veto = new Set(vetados), suelto = new Set(sueltos), porProy = new Map();
  for (const m of miembros) if (m.proyecto) (porProy.get(m.proyecto) || porProy.set(m.proyecto, []).get(m.proyecto)).push(m);
  const crear = [], asignar = [], soltar = [];
  for (const [p, ms] of porProy) {
    if (ms.length < 2 || veto.has(p)) continue;
    const libres = ms.filter((m) => !m.equipo && !suelto.has(m.key));
    if (!libres.length) continue;
    const eq = equipos.find((e) => e.auto && e.proyecto === p && ms.some((m) => m.equipo === e.id));
    if (eq) asignar.push({ equipo: eq.id, keys: libres.map((m) => m.key) });
    else if (libres.length >= 2) crear.push({ proyecto: p, keys: libres.map((m) => m.key) });
  }
  // An automatic team with fewer than two live members of its project comes apart; a member that moved to another project leaves it.
  for (const e of equipos) {
    if (!e.auto) continue;
    const vivos = miembros.filter((m) => m.equipo === e.id), delProy = vivos.filter((m) => m.proyecto === e.proyecto);
    if (delProy.length < 2) soltar.push({ equipo: e.id, keys: vivos.map((m) => m.key), disolver: true });
    else { const fuera = vivos.filter((m) => m.proyecto !== e.proyecto); if (fuera.length) soltar.push({ equipo: e.id, keys: fuera.map((m) => m.key), disolver: false }); }
  }
  return { crear, asignar, soltar };
}

// Lines inside a team: a chain from left to right (n - 1 lines, not every pair, so a big team stays readable).
// items = [{ key, caja }] → [[keyA, keyB], ...]
export function cadena(items) {
  const o = [...items].sort((a, b) => a.caja.x + a.caja.w / 2 - (b.caja.x + b.caja.w / 2) || a.caja.y - b.caja.y);
  const r = [];
  for (let i = 1; i < o.length; i++) r.push([o[i - 1].key, o[i].key]);
  return r;
}
