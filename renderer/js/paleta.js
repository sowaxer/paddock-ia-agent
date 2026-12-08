// Command palette (Ctrl K on the board, Ctrl Shift E anywhere): one search field over every action, console, outside session,
// space, note of the second brain and agent of the catalog. Ranking lives in paleta-core.js, the actions in paleta-acciones.js.
import { h } from './dom.js';
import { icono } from './iconos.js';
import { S } from './strings.js';
import { ordenar, plano, anotarReciente } from './paleta-core.js';

const CLAVE = 'paddock-paleta-recientes';

// items(): the items right now (sync). extra(): a promise of more items (the catalog), merged in when it arrives.
export function crearPaleta({ items, extra = null }) {
  let el = null, campo = null, lista = null, filas = [], sel = 0, antes = null, mas = [];
  let recientes = [];
  try { recientes = JSON.parse(localStorage.getItem(CLAVE) || '[]').filter((x) => typeof x === 'string'); } catch {}

  const todos = () => [...items(), ...mas];
  function pintar() {
    const grupos = ordenar(todos(), campo.value, recientes);
    filas = plano(grupos);
    sel = Math.min(sel, Math.max(0, filas.length - 1));
    let i = 0;
    lista.replaceChildren(...(filas.length ? grupos.map((g) => h('section', { class: 'pal-grupo', role: 'group', 'aria-label': S.paleta.grupos[g.grupo] },
      h('div', { class: 'titulo-sec' }, S.paleta.grupos[g.grupo]),
      g.items.map((it) => fila(it, i++)))) : [h('p', { class: 'pal-vacio' }, S.paleta.nada)]));
    marcar(false);
  }
  function fila(it, i) {
    return h('div', { class: 'fila pal-fila', role: 'option', id: 'pal-' + i, 'data-id': it.id, 'aria-selected': 'false',
      on: { pointermove: () => { if (sel !== i) { sel = i; marcar(false); } }, pointerdown: (e) => e.preventDefault(), click: () => { sel = i; ejecutar(); } } },
      it.estado ? h('i', { class: 'pal-punto', 'data-estado': it.estado }) : icono(it.ic || 'circulo', 14),
      h('span', { class: 'txt' }, h('b', {}, it.txt), it.sub ? h('small', {}, it.sub) : ''),
      it.atajo ? h('span', { class: 'pal-atajo' }, it.atajo.split(' ').map((k) => h('kbd', {}, k))) : '');
  }
  function marcar(desplazar = true) {
    const bs = lista.querySelectorAll('.pal-fila');
    bs.forEach((b, i) => { b.classList.toggle('sel', i === sel); b.setAttribute('aria-selected', String(i === sel)); });
    if (bs[sel]) { campo.setAttribute('aria-activedescendant', bs[sel].id); if (desplazar) bs[sel].scrollIntoView({ block: 'nearest' }); }
  }
  function mover(d) { if (!filas.length) return; sel = (sel + d + filas.length) % filas.length; marcar(); }
  function ejecutar() {
    const it = filas[sel]; if (!it) return;
    recientes = anotarReciente(recientes, it.id);
    try { localStorage.setItem(CLAVE, JSON.stringify(recientes)); } catch {}
    cerrar(false);
    setTimeout(() => { try { const r = it.fn(); if (r && r.catch) r.catch((e) => console.error('palette', e)); } catch (e) { console.error('palette', e); } }, 0);
  }
  const tecla = (e) => {
    if (!el) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(true); return; }
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); e.stopPropagation(); mover(1); return; }
    if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); e.stopPropagation(); mover(-1); return; }
    if (e.key === 'PageDown') { e.preventDefault(); mover(5); return; }
    if (e.key === 'PageUp') { e.preventDefault(); mover(-5); return; }
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); ejecutar(); return; }
    e.stopPropagation();   // typing in the field never reaches the board keys
  };
  function abrir() {
    if (el) { campo.focus(); campo.select(); return; }
    antes = document.activeElement;
    mas = []; sel = 0;
    campo = h('input', { class: 'pal-campo', type: 'text', placeholder: S.paleta.buscar, 'aria-label': S.paleta.buscar, spellcheck: 'false', autocomplete: 'off',
      role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pal-lista', on: { input: () => { sel = 0; pintar(); }, keydown: tecla } });
    lista = h('div', { class: 'pal-lista', id: 'pal-lista', role: 'listbox' });
    el = h('div', { class: 'velo-dialogo velo-paleta', on: { pointerdown: (e) => { if (e.target === el) cerrar(true); } } },
      h('div', { class: 'flotante paleta', role: 'dialog', 'aria-modal': 'true', 'aria-label': S.paleta.titulo },
        h('div', { class: 'pal-cab' }, icono('mira', 15), campo, h('kbd', {}, 'Esc')),
        lista,
        h('div', { class: 'pie pal-pie' }, h('kbd', {}, '↑'), h('kbd', {}, '↓'), S.paleta.elegir, h('kbd', {}, 'Enter'), S.paleta.abrir, h('kbd', {}, 'Esc'), S.paleta.cerrar)));
    document.body.append(el);
    pintar();
    campo.focus();
    if (extra) {
      const propio = el;
      Promise.resolve(extra()).then((l) => { if (el !== propio || !Array.isArray(l)) return; mas = l; pintar(); }).catch(() => {});
    }
  }
  function cerrar(devolver = true) {
    if (!el) return;
    const e = el; el = null;
    e.remove();
    if (devolver && antes && antes.isConnected && typeof antes.focus === 'function') antes.focus({ preventScroll: true });
    antes = null;
  }
  return { abrir, cerrar, alternar: () => (el ? cerrar(true) : abrir()), get abierta() { return !!el; } };
}
