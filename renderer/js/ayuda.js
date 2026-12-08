// Shortcuts help panel (the ? key). The texts live in strings.js.
import { h } from './dom.js';
import { S } from './strings.js';

export const ATAJOS = S.ayuda.grupos;
// "Ctrl Shift W" is drawn as key caps; "Double-click a tab" stays plain text.
const TECLA = /^(Ctrl|Shift|Super|Return|Enter|Tab|Esc|Space|[A-Z0-9,@/?+↑↓←→−]|1…9|\/)$/;
const esTeclas = (g) => g.split(' ').filter(Boolean).every((x) => TECLA.test(x));

export function crearAyuda({ alTour = null } = {}) {
  let el = null, pestana = 'atajos';
  const cambiar = (p) => { if (pestana === p) return; pestana = p; const e = el; el = null; if (e) e.remove(); removeEventListener('keydown', tecla, true); abrir(); };
  const cerrar = () => { if (!el) return; const e = el; el = null; removeEventListener('keydown', tecla, true); e.classList.add('saliendo'); setTimeout(() => e.remove(), 140); };
  const tecla = (e) => { if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
  function abrir(p) {
    if (p === 'atajos' || p === 'guia') { if (el && pestana !== p) { cambiar(p); return; } pestana = p; }
    if (el) return;
    el = h('div', { class: 'velo-dialogo', on: { pointerdown: (e) => { if (e.target === el) cerrar(); } } },
      h('div', { class: 'dialogo ayuda', role: 'dialog', 'aria-modal': 'true', 'aria-label': S.ayuda.titulo },
        h('div', { class: 'ayuda-pestanas', role: 'tablist' },
          h('button', { class: 'boton chico' + (pestana === 'atajos' ? ' prim' : ''), role: 'tab', 'aria-selected': String(pestana === 'atajos'), on: { click: () => cambiar('atajos') } }, S.ayuda.pestanaAtajos),
          h('button', { class: 'boton chico' + (pestana === 'guia' ? ' prim' : ''), role: 'tab', 'aria-selected': String(pestana === 'guia'), on: { click: () => cambiar('guia') } }, S.ayuda.pestanaGuia)),
        pestana === 'guia' ? h('div', { class: 'ayuda-grupos ayuda-guia' }, S.ayuda.guia.map(([titulo, filas]) => h('section', {}, h('div', { class: 'titulo-sec' }, titulo),
          filas.map(([n, t]) => h('div', { class: 'guia-fila' }, h('b', {}, n), h('span', {}, t)))))) :
        h('div', { class: 'ayuda-grupos' }, ATAJOS.map(([titulo, filas]) => h('section', {}, h('div', { class: 'titulo-sec' }, titulo),
          filas.map(([k, t]) => h('div', { class: 'atajo' }, h('span', { class: 'teclas' }, k.split('  ·  ').map((g, i) => [i ? h('em', {}, S.ayuda.o) : '', ...(esTeclas(g) ? g.split(' ').filter(Boolean).map((x) => (x === '/' ? h('em', {}, '/') : h('kbd', {}, x))) : [h('span', { class: 'tecla-txt' }, g)])])), h('span', { class: 'atajo-txt' }, t)))))),
        h('p', { class: 'nota-ayuda' }, S.ayuda.nota),
        h('div', { class: 'acciones' }, alTour ? h('button', { class: 'boton', id: 'b-tour', on: { click: () => { cerrar(); setTimeout(alTour, 180); } } }, S.recorrido.boton) : '', h('button', { class: 'boton prim', on: { click: cerrar } }, S.ayuda.cerrar))));
    document.body.append(el); addEventListener('keydown', tecla, true);
  }
  return { abrir, cerrar, get abierta() { return !!el; } };
}
