// Threads from terminals to the Obsidian notes they are using: an energy line from each terminal to the notes it names
// (".md" files in its recent output, or its folder/name), with sparks flowing into the note, and those notes light up
// inside the cloud. Two terminals using the same note get a shared line between them (dashes with two sparks crossing).
// Also owns the <defs> of the #cables layer: the filled port dots every cable ends on (no capsule, no ring).
import { curva, cableNube, cableEntre } from './geometria.js';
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
  puertos(cables);
  const usos = new Map();   // console id → { notas: number[], t }
  const trazos = new Map(); // `${console}:${nota}` → { g, base, chispa }
  const pares = new Map();  // `${a}|${b}` → { g, base, ida, vuelta } (terminals working on the same note)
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
  // Plasma strands: every line gets a braid of thin hot strands that twist around it, flow with the data and crackle,
  // the same texture as the core's hair. Counted per state (flowing 3, error 2, idle/needs-you 1, ended none).
  const hebrasDe = new Map(); // line path → { g, ps, sem, d, pts }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  function ponerHebras(ahora) {
    const z = parseFloat(getComputedStyle(cables).getPropertyValue('--z')) || 1, px = 1 / z, t = quieto.matches ? 0 : ahora / 1000;
    const vistos = new Set();
    for (const linea of cables.querySelectorAll('path.cable, path.hilo-nota, path.hilo-par')) {
      const cl = linea.getAttribute('class') || '', d = linea.getAttribute('d');
      if (!d || /oculta/.test(cl)) continue;
      const flujo = /trabajando|hilo-nota/.test(cl);
      const n = /trabajando/.test(cl) ? 3 : /error|hilo-nota|hilo-par/.test(cl) ? 2 : /detenida|pausada/.test(cl) ? 0 : 1;
      if (!n) continue;
      let h = hebrasDe.get(linea);
      if (!h) { const g = document.createElementNS(NS, 'g'); linea.before(g); h = { g, ps: [], sem: Math.random() * 100, d: '', pts: [] }; hebrasDe.set(linea, h); }
      vistos.add(linea);
      h.g.setAttribute('class', 'hebras ' + cl.split(/\s+/).filter(Boolean).map((x) => 'h-' + x).join(' '));   // prefixed so the line's own rules don't hit the group
      while (h.ps.length < n) { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'hebra'); h.g.append(p); h.ps.push(p); }
      while (h.ps.length > n) h.ps.pop().remove();
      if (d !== h.d) { h.d = d; h.pts = muestrear(linea); }
      const A = (flujo ? 7 : /error/.test(cl) ? 6 : 4) * px, vel = flujo ? 1 : 0.35;
      h.ps.forEach((p, k) => p.setAttribute('d', ondular(h.pts, t * vel, h.sem + k * 17.3, A * (1 - k * 0.18), k, /error/.test(cl))));
    }
    for (const [l, h] of hebrasDe) if (!vistos.has(l)) { h.g.remove(); hebrasDe.delete(l); }
  }
  function dibujar() {
    raf = 0;
    try { ponerHebras(performance.now()); } catch {}
    refrescarUsos();
    const vivos = new Set();
    for (const c of consolas.lista()) {
      const u = usos.get(c.id); if (!u || !consolas.visible(c)) continue;
      for (const i of u.notas) {
        const p = obsidian.mundoDe(i); if (!p) continue;
        const k = `${c.id}:${i}`; vivos.add(k);
        let el = trazos.get(k);
        if (!el) { el = trazo(['hilo-nota', 'hilo-nota-chispa']); trazos.set(k, el); }
        const der = c.caja.x + c.caja.w / 2 >= 0;
        const a = { x: der ? c.caja.x : c.caja.x + c.caja.w, y: c.caja.y + c.caja.h / 2 };
        // drawn from the note to the terminal, so the sparks run out of the cloud into the card
        el.d(curva({ x: p[0], y: p[1] }, a));
      }
    }
    for (const [k, el] of trazos) if (!vivos.has(k)) { el.g.remove(); trazos.delete(k); }
    // Shared lines: two visible terminals that use at least one same note.
    const lista = consolas.lista().filter((c) => usos.get(c.id)?.notas.length && consolas.visible(c)), juntos = new Set();
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
      const A = lista[i], B = lista[j], nb = usos.get(B.id).notas;
      if (!usos.get(A.id).notas.some((n) => nb.includes(n))) continue;
      const k = `${A.id}|${B.id}`; juntos.add(k);
      let el = pares.get(k);
      if (!el) { el = trazo(['hilo-par', 'hilo-par-chispa', 'hilo-par-chispa vuelta']); pares.set(k, el); }
      el.d(cableEntre(A.caja, B.caja).d);
    }
    for (const [k, el] of pares) if (!juntos.has(k)) { el.g.remove(); pares.delete(k); }
    raf = requestAnimationFrame(dibujar);
  }
  // One line = a group of stacked paths sharing the same d: the base, then spark layers (pathLength 100 for the dash math).
  function trazo(clases) {
    const g = document.createElementNS(NS, 'g'), ps = clases.map((cl, i) => {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cl);
      if (i) { p.setAttribute('pathLength', '100'); p.style.animationDelay = (-Math.random() * 2).toFixed(2) + 's'; }
      g.append(p); return p;
    });
    grupo.append(g);
    let ultimo = '';
    return { g, d: (d) => { if (d === ultimo) return; ultimo = d; for (const p of ps) p.setAttribute('d', d); } };
  }
  raf = requestAnimationFrame(dibujar);
  return { pares: () => pares.size, cuantos: () => trazos.size, usos: () => new Map([...usos].map(([k, v]) => [k, v.notas])), cableNube };
}

// Port dots: a filled dot where a line meets a card, with a thin cut in the background color so it sits on the border.
function puertos(svg) {
  if (svg.querySelector('#puerto')) return;
  const defs = document.createElementNS(NS, 'defs');
  for (const id of ['puerto', 'puerto-ambar', 'puerto-rojo', 'puerto-gris', 'puerto-hueso']) {
    const m = document.createElementNS(NS, 'marker');
    for (const [k, v] of [['id', id], ['viewBox', '-8 -8 16 16'], ['markerWidth', '5'], ['markerHeight', '5'], ['refX', '0'], ['refY', '0'], ['markerUnits', 'strokeWidth'], ['orient', 'auto']]) m.setAttribute(k, v);
    const halo = document.createElementNS(NS, 'circle'); halo.setAttribute('r', '7.5'); halo.setAttribute('class', 'puerto-halo');
    const punto = document.createElementNS(NS, 'circle'); punto.setAttribute('r', '4.5'); punto.setAttribute('class', 'puerto-punto');
    const brillo = document.createElementNS(NS, 'circle'); brillo.setAttribute('r', '1.6'); brillo.setAttribute('cx', '-1.1'); brillo.setAttribute('cy', '-1.1'); brillo.setAttribute('class', 'puerto-brillo');
    m.append(halo, punto, brillo); defs.append(m);
  }
  svg.prepend(defs);
}

// Points along a path with their unit normals: [x, y, nx, ny].
function muestrear(path) {
  const L = path.getTotalLength(), N = Math.max(24, Math.min(110, Math.round(L / 9))), q = [];
  for (let i = 0; i <= N; i++) { const p = path.getPointAtLength((L * i) / N); q.push([p.x, p.y]); }
  return q.map(([x, y], i) => {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
    return [x, y, -dy / m, dx / m];
  });
}
// One strand: a slow braid wave that travels with the data + a fast fine crackle, pinned at both ends.
function ondular(pts, t, s, A, k, roto) {
  let d = '';
  const chispa = Math.random() < 0.06 ? 1.8 : 1;   // now and then an arc jumps a little further, like electricity
  for (let i = 0; i < pts.length; i++) {
    const u = i / (pts.length - 1), [x, y, nx, ny] = pts[i], env = Math.sin(Math.PI * u) ** 0.7;
    const w = Math.sin(u * (10 + k * 3.5) - t * (3.4 + k * 0.9) + s) * 0.62
      + Math.sin(u * 27 + t * 5.3 + s * 1.7) * 0.24
      + Math.sin(u * 71 - t * 13 + s * 2.3) * 0.14 * chispa
      + (roto ? (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 0.12);
    const o = A * env * w;
    d += (i ? 'L' : 'M') + (x + nx * o).toFixed(1) + ' ' + (y + ny * o).toFixed(1);
  }
  return d;
}
