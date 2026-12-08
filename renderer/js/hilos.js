// Threads from terminals to the Obsidian notes they are using: a thin red line from each terminal to the notes it names
// (".md" files in its recent output, or its folder/name), and those notes light up red inside the cloud.
import { curva, cableNube } from './geometria.js';
import { NS } from './dom.js';

const MAX_NOTAS = 5, CADA_MS = 1500, LINEAS = 40;

// Titles of the .md files named in some text (pure; the tests import this file).
export function titulosMd(texto) {
  const out = new Set();
  for (const m of String(texto || '').matchAll(/([\w][\w .\-áéíóúñÁÉÍÓÚÑ]*?)\.md\b/g)) {
    const t = m[1].split('/').pop().trim(); if (t.length >= 3) out.add(t.toLowerCase());
  }
  return [...out];
}

export function crearHilos({ cables, consolas, obsidian }) {
  const grupo = document.createElementNS(NS, 'g'); grupo.setAttribute('class', 'hilos-notas'); cables.prepend(grupo);
  const usos = new Map();   // console id → { notas: number[], t }
  const trazos = new Map(); // `${console}:${nota}` → path
  let raf = 0;

  function notasDe(c) {
    const titulos = new Set();
    try { for (const t of titulosMd(consolas.leerLineas(c, LINEAS).join('\n'))) titulos.add(t); } catch {}
    const idx = [];
    for (const t of titulos) for (const i of obsidian.buscar(t)) { if (!idx.includes(i)) idx.push(i); }
    return idx.slice(0, MAX_NOTAS);
  }
  function refrescarUsos() {
    const ahora = performance.now(), vivos = new Set();
    for (const c of consolas.lista()) {
      if (!consolas.vivo(c)) continue;
      vivos.add(c.id);
      const u = usos.get(c.id);
      if (!u || ahora - u.t > CADA_MS) usos.set(c.id, { notas: notasDe(c), t: ahora });
    }
    for (const id of [...usos.keys()]) if (!vivos.has(id)) usos.delete(id);
    obsidian.encender(new Set([...usos.values()].flatMap((u) => u.notas)));
  }
  function dibujar() {
    raf = 0;
    refrescarUsos();
    const vivos = new Set();
    for (const c of consolas.lista()) {
      const u = usos.get(c.id); if (!u || !consolas.visible(c)) continue;
      for (const i of u.notas) {
        const p = obsidian.mundoDe(i); if (!p) continue;
        const k = `${c.id}:${i}`; vivos.add(k);
        let el = trazos.get(k);
        if (!el) { el = document.createElementNS(NS, 'path'); el.setAttribute('class', 'hilo-nota'); grupo.append(el); trazos.set(k, el); }
        const der = c.caja.x + c.caja.w / 2 >= 0;
        const a = { x: der ? c.caja.x : c.caja.x + c.caja.w, y: c.caja.y + c.caja.h / 2 };
        el.setAttribute('d', curva(a, { x: p[0], y: p[1] }));
      }
    }
    for (const [k, el] of trazos) if (!vivos.has(k)) { el.remove(); trazos.delete(k); }
    raf = requestAnimationFrame(dibujar);
  }
  raf = requestAnimationFrame(dibujar);
  return { cuantos: () => trazos.size, usos: () => new Map([...usos].map(([k, v]) => [k, v.notas])), cableNube };
}
