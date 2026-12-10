// Mission map: pure grouping and filtering (no DOM; node --test imports this file).
// item = { id, nombre, agente, carpeta, equipo, espacio, estado, desde, mensaje }
import { S } from './strings.js';

// Fixed order of the groups; `error` is shown together with `detenida` under "Stopped".
export const GRUPOS = [
  { clave: 'necesita', estados: ['necesita'] },
  { clave: 'trabajando', estados: ['trabajando'] },
  { clave: 'pausada', estados: ['pausada'] },
  { clave: 'listo', estados: ['listo'] },
  { clave: 'detenida', estados: ['detenida', 'error'] },
];

// Every word of the filter must appear somewhere in the item (name, agent, folder, team, space, message, what you asked).
export function coincide(item, filtro) {
  const q = String(filtro || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!q.length) return true;
  const campos = [item.nombre, item.agente, item.carpeta, item.equipo, item.espacio, item.mensaje, item.pedido, S.estados[item.estado]].join(' ').toLowerCase();
  return q.every((w) => campos.includes(w));
}

// → [{ clave, titulo, items }] with empty groups left out. Inside a group, the longest in that state comes first.
export function agruparMapa(items, filtro = '') {
  const visibles = items.filter((i) => coincide(i, filtro));
  return GRUPOS.map((g) => ({
    clave: g.clave, titulo: S.mapa.grupos[g.clave],
    items: visibles.filter((i) => g.estados.includes(i.estado)).sort((a, b) => a.desde - b.desde || a.id - b.id),
  })).filter((g) => g.items.length);
}

// Last non-empty line of a text (the hook message or the end of the terminal).
export function ultimaLinea(texto) {
  const l = String(texto || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return l.length ? l[l.length - 1] : '';
}
