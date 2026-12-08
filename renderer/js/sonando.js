// "Now playing" card (a board node, tipo 'sonando'): cover, title, artist, progress and previous / play-pause / next for whatever
// MPRIS player is playing (Spotify, a browser, mpv…). The main process runs `playerctl`; this file only draws and asks once a second
// while a card is on screen. Pure helpers are exported for the tests.
import { h } from './dom.js';
import { S } from './strings.js';
import { icono } from './iconos.js';

export const tiempo = (s) => {
  const n = Math.max(0, Math.floor(Number(s) || 0)), hh = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), ss = String(n % 60).padStart(2, '0');
  return hh ? `${hh}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
// Fraction 0…1 of the song played (0 when the length is unknown: live streams, some browsers).
export const avance = (pos, largo) => (largo > 0 ? Math.max(0, Math.min(1, (Number(pos) || 0) / largo)) : 0);
export const crearSonando = (id, espacio, x, y) => ({ id, tipo: 'sonando', espacio, caja: { x: Math.round(x - 230), y: Math.round(y - 16), w: 460, h: 180 } });

const PASO_MS = 1000;

export function crearSonandoUi({ refs, nodos, visible, borrar, avisar = () => {} }) {
  let actual = null, falta = false, reloj = 0, pidiendo = false, tapaUrl = '', tapaData = null, ultimaAccion = 0;
  const montadas = () => nodos().filter((n) => n.tipo === 'sonando');

  function pintar(r) {
    const x = actual, N = S.sonando;
    r.el.classList.toggle('vacia', !x);
    r.el.classList.toggle('sonando-ya', !!x && x.estado === 'Playing');
    r.titulo.textContent = x ? (x.titulo || N.sinTitulo) : (falta ? N.falta : N.nada);
    r.titulo.title = x ? x.titulo : '';
    r.artista.textContent = x ? (x.artista || x.album || '') : (falta ? N.faltaAyuda : N.nadaAyuda);
    r.artista.title = x ? r.artista.textContent : '';
    r.app.textContent = x ? x.app : '';
    r.app.hidden = !x;
    const f = x ? avance(x.pos, x.largo) : 0;
    r.barra.style.transform = `scaleX(${f})`;
    r.barra.parentElement.hidden = !x || !x.largo;
    r.pos.textContent = x && x.largo ? tiempo(x.pos) : '';
    r.largo.textContent = x && x.largo ? '-' + tiempo(x.largo - x.pos) : '';
    const tocando = !!x && x.estado === 'Playing';
    r.play.replaceChildren(icono(tocando ? 'pausa' : 'play', 18));
    r.play.title = r.play.ariaLabel = tocando ? N.pausa : N.play;
    for (const b of [r.ant, r.play, r.sig]) b.disabled = !x;
    const img = x && tapaData ? tapaData : '';
    if (r.tapa.getAttribute('src') !== img) { if (img) r.tapa.src = img; else r.tapa.removeAttribute('src'); }
    r.tapa.hidden = !img; r.tapaVacia.hidden = !!img;
  }
  const pintarTodas = () => { for (const n of montadas()) { const r = refs.get(n.id); if (r && r.titulo) pintar(r); } };

  async function pedir() {
    if (pidiendo) return;
    pidiendo = true;
    const e = await window.paddock.musica.estado().catch(() => null);
    pidiendo = false;
    if (!e) return;
    falta = !!e.falta;
    actual = e.ok ? e.actual : null;
    const url = actual ? actual.tapa : '';
    if (url !== tapaUrl) {
      tapaUrl = url; tapaData = null;
      if (url) window.paddock.musica.tapa(url).then((d) => { if (tapaUrl === url) { tapaData = typeof d === 'string' && d.startsWith('data:image/') ? d : null; pintarTodas(); } }).catch(() => {});
    }
    pintarTodas();
  }
  // Polls only while a card is visible and the window is on screen.
  function vigilar() {
    const hay = montadas().some(visible);
    if (hay && !reloj) { pedir(); reloj = setInterval(() => { if (!document.hidden) pedir(); }, PASO_MS); }
    else if (!hay && reloj) { clearInterval(reloj); reloj = 0; }
  }

  async function accion(que) {
    if (!actual || Date.now() - ultimaAccion < 250) return;
    ultimaAccion = Date.now();
    if (que === 'play-pause') { actual = { ...actual, estado: actual.estado === 'Playing' ? 'Paused' : 'Playing' }; pintarTodas(); }   // answer at once, the poll confirms
    const r = await window.paddock.musica.accion(actual.id, que).catch((e) => ({ ok: false, error: String((e && e.message) || e) }));
    if (!r || !r.ok) avisar(S.sonando.fallo(r && r.error), 'mal');
    setTimeout(pedir, 180);
  }

  function montar(n) {
    const N = S.sonando;
    const boton = (ic, titulo, que, clase = '') => h('button', { class: 'sn-btn ' + clase, title: titulo, 'aria-label': titulo, on: { click: (e) => { e.stopPropagation(); accion(que); } } }, icono(ic, clase ? 18 : 16));
    const r = {};
    r.tapa = h('img', { class: 'sn-tapa', alt: '', draggable: 'false', hidden: true });
    r.tapaVacia = h('span', { class: 'sn-tapa vacia', 'aria-hidden': 'true' }, icono('musica', 26));
    r.titulo = h('b', { class: 'sn-titulo' });
    r.artista = h('span', { class: 'sn-artista' });
    r.app = h('small', { class: 'sn-app' });
    r.barra = h('i', { class: 'sn-lleno' });
    r.pos = h('time', { class: 'sn-t' }); r.largo = h('time', { class: 'sn-t' });
    r.ant = boton('anterior', N.anterior, 'previous');
    r.play = boton('play', N.play, 'play-pause', 'sn-play');
    r.sig = boton('siguiente', N.siguiente, 'next');
    const cerrar = h('button', { class: 'n-btn sn-x', title: S.nodos.borrar, 'aria-label': S.nodos.borrar, on: { click: (e) => { e.stopPropagation(); borrar(n); } } }, icono('cerrar', 12));
    r.el = h('article', { class: 'nodo sonando', role: 'group', 'aria-label': N.aria },
      h('div', { class: 'sn-arte', 'data-arrastre': '' }, r.tapa, r.tapaVacia),
      h('div', { class: 'sn-info', 'data-arrastre': '' },
        h('div', { class: 'sn-textos' }, r.titulo, r.artista, r.app),
        h('div', { class: 'sn-pista', hidden: true }, r.barra),
        h('div', { class: 'sn-pie' }, r.pos, h('span', { class: 'sn-ctrl' }, r.ant, r.play, r.sig), r.largo)),
      cerrar);
    r.refrescar = () => { pintar(r); vigilar(); };
    pintar(r);
    setTimeout(vigilar, 0);
    return r;
  }
  return { montar, vigilar, pedir, get actual() { return actual; } };
}
