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

// ---------- gathering a team ----------
// Members that sit far from their team move next to it. fijos = boxes that stay (the team as it is), moviles = [{ key, caja }] that may
// move, ocupadas = every other box of the space, libre(ocupadas, tam, cerca) = the free-spot search (geometria.lugarLibre).
// A member already near the team (gap ≤ cerca px to some fixed box) stays. → [{ key, x, y }]
export const CERCA_EQUIPO = 160;
const hueco = (a, b) => Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w), Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
export function juntar({ fijos = [], moviles = [], ocupadas = [], libre, cerca = CERCA_EQUIPO }) {
  if (!fijos.length) return [];
  const quedan = [...fijos], obst = [...ocupadas, ...fijos], out = [];
  for (const m of moviles) {
    if (quedan.some((f) => hueco(f, m.caja) <= cerca)) { quedan.push(m.caja); continue; }
    const cx = quedan.reduce((s, c) => s + c.x + c.w / 2, 0) / quedan.length, cy = quedan.reduce((s, c) => s + c.y + c.h / 2, 0) / quedan.length;
    const p = libre(obst, { w: m.caja.w, h: m.caja.h }, { x: cx, y: cy });
    out.push({ key: m.key, x: p.x, y: p.y });
    const nueva = { ...m.caja, x: p.x, y: p.y };
    quedan.push(nueva); obst.push(nueva);
  }
  return out;
}

// ---------- two sessions editing the same file ----------
export const VENTANA_CHOQUE = 15 * 60 * 1000;
// a, b = [[path, ms], ...] (files each session edited and when) → names of the files BOTH edited in the last `ventana` ms.
export function archivosEnComun(a = [], b = [], ahora = Date.now(), ventana = VENTANA_CHOQUE) {
  const reciente = (l) => new Set((Array.isArray(l) ? l : []).filter(([, t]) => ahora - t <= ventana).map(([p]) => p));
  const A = reciente(a), B = reciente(b);
  return [...A].filter((p) => B.has(p)).map((p) => String(p).split('/').pop()).sort();
}

// ---------- local pages an outside session mentions ----------
// Local URLs (localhost / 127.0.0.1) in the assistant's text entries of a session's live view, oldest first.
export function urlsEnVista(vista, extraer) {
  const out = [];
  for (const e of (vista && vista.entradas) || []) if (e && e.k === 'a') for (const u of extraer(e.t)) if (!out.includes(u)) out.push(u);
  return out;
}
