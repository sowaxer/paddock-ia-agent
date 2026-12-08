// Preview cards (node tipo 'vista'): a page served on this computer, live inside the board, in a <webview>.
// The frame is the widget frame (header + body + red X). The header holds the address field, Back, Reload, Open in the browser,
// the Inspector (DevTools, its own window) and Options (link / unlink a console). A preview linked to a console draws a thin red
// thread to it, like the threads to the notes.
// Why <webview> and not a WebContentsView: a WebContentsView is a native layer painted above the whole page, so it would cover
// menus, dialogs and the other cards, and would have to be moved and scaled by hand on every pan and zoom. A <webview> is part of
// the board (it pans, zooms and stacks like any card). Its risks are closed in main (main/vista.js): local src only, own session,
// no Node, no preload, sandbox, no permissions, no popups, navigation outside this computer goes to the browser.
import { h, NS } from './dom.js';
import { S } from './strings.js';
import { icono } from './iconos.js';
import { menuApp } from './apps.js';
import { cableEntre } from './geometria.js';
import { normalizarUrl, urlLocal, crearDetector } from './vista-core.js';

export const PARTICION = 'paddock-preview';   // same as main/vista.js (main forces it anyway)
export const TAMANO = Object.freeze({ w: 720, h: 480 });

export const crearVista = (id, espacio, url, x, y, consola = null) => ({
  id, tipo: 'vista', espacio, url: urlLocal(url), caja: { x: Math.round(x), y: Math.round(y), w: TAMANO.w, h: TAMANO.h }, ...(consola ? { consola } : {}),
});

export function crearVistasUi({ refs, nodos, visible, borrar, guardar = () => {}, avisar = () => {}, consolas, cables, elegirConsola = async () => null }) {
  const V = S.vista;
  const grupo = cables ? document.createElementNS(NS, 'g') : null;
  if (grupo) { grupo.setAttribute('class', 'hilos-vista'); cables.prepend(grupo); }
  const trazos = new Map();   // node id → path
  let raf = 0;

  const consolaDe = (n) => (n.consola && consolas.porId ? consolas.porId(n.consola) : null);

  // ---- threads to the linked consoles (a loop only while some preview is linked)
  function dibujar() {
    raf = 0;
    const vivos = new Set();
    const enlazadas = nodos().filter((n) => n.tipo === 'vista' && n.consola);
    for (const n of enlazadas) {
      const c = consolaDe(n);
      if (!c || !visible(n) || !consolas.visible(c) || !grupo) continue;
      vivos.add(n.id);
      let p = trazos.get(n.id);
      if (!p) { p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'hilo-nota hilo-vista'); p.dataset.vista = String(n.id); grupo.append(p); trazos.set(n.id, p); }
      p.setAttribute('d', cableEntre(c.caja, n.caja).d);
    }
    for (const [k, p] of trazos) if (!vivos.has(k)) { p.remove(); trazos.delete(k); }
    if (enlazadas.length) raf = requestAnimationFrame(dibujar);
  }
  const dibujarLuego = () => { if (!raf) raf = requestAnimationFrame(dibujar); };

  function montar(n) {
    const campo = h('input', { class: 'vista-dir', type: 'text', spellcheck: 'false', autocomplete: 'off', placeholder: V.ph, maxlength: '2048', 'aria-label': V.direccion, title: V.direccion });
    const btn = (ic, titulo, fn, clase = '') => h('button', { class: 'b-icono vista-b ' + clase, type: 'button', title: titulo, 'aria-label': titulo,
      on: { pointerdown: (e) => e.stopPropagation(), click: (e) => { e.stopPropagation(); fn(e.currentTarget); } } }, icono(ic, 14));
    const atras = btn('anterior', V.atras, () => { if (wv && listo && wv.canGoBack()) wv.goBack(); }, 'vista-atras');
    const recargar = btn('reiniciar', V.recargar, () => { if (wv && listo) wv.reload(); else if (n.url) cargar(n.url); }, 'vista-recargar');
    const fuera = btn('externa', V.fuera, () => { const u = urlLocal(actual()); if (u) window.paddock.vista.abrirFuera(u).catch(() => {}); }, 'vista-fuera');
    const insp = btn('prompt', V.inspector, async () => {
      if (!wv || !listo) return;
      const abierto = await window.paddock.vista.inspector(wv.getWebContentsId()).catch(() => false);
      insp.classList.toggle('on', !!abierto); insp.setAttribute('aria-pressed', String(!!abierto));
    }, 'vista-insp');
    const op = btn('menu', V.opciones, (b) => { const r = b.getBoundingClientRect(); menuOpciones(r.left, r.bottom + 4); }, 'vista-op');
    const enlace = h('span', { class: 'vista-enlace', hidden: true });
    const cuerpo = h('div', { class: 'vista-cuerpo' });
    const aviso = h('div', { class: 'wg-vacio vista-aviso' });
    const cerrar = h('button', { class: 'n-btn wg-x', title: S.nodos.borrar, 'aria-label': S.nodos.borrar, on: { click: (e) => { e.stopPropagation(); borrar(n); } } }, icono('cerrar', 12));
    const el = h('article', { class: 'nodo widget vista', role: 'group', 'aria-label': V.nombre },
      h('header', { class: 'wg-cab vista-cab', 'data-arrastre': '' }, h('span', { class: 'wg-ico' }, icono('globo', 13)), campo, atras, recargar, fuera, insp, enlace, op),
      cuerpo, cerrar);
    el.addEventListener('contextmenu', (e) => { if (e.target.closest('input')) return; e.preventDefault(); e.stopPropagation(); menuOpciones(e.clientX, e.clientY); });

    let wv = null, listo = false;
    const actual = () => { try { return wv && listo ? wv.getURL() : n.url; } catch { return n.url; } };
    function mostrarAviso(titulo, sub) { aviso.replaceChildren(h('b', {}, titulo), sub ? h('small', {}, sub) : ''); if (!aviso.isConnected) cuerpo.append(aviso); }
    const quitarAviso = () => aviso.remove();
    function botones() {
      let atrasOk = false; try { atrasOk = !!(wv && listo && wv.canGoBack()); } catch {}
      atras.disabled = !atrasOk; recargar.disabled = !n.url; fuera.disabled = !n.url; insp.disabled = !(wv && listo);
    }
    function pintarEnlace() {
      const c = consolaDe(n);
      enlace.hidden = !c;
      if (c) { enlace.replaceChildren(icono('conectar', 11), h('span', {}, '@' + c.nombre)); enlace.title = V.enlazada(c.nombre); }
      el.classList.toggle('enlazada', !!c);
    }
    // The guest: only created once there is a local address; the partition is fixed here and forced again by main.
    function crearWebview(url) {
      wv = document.createElement('webview');
      wv.setAttribute('partition', PARTICION);
      wv.setAttribute('src', url);
      wv.className = 'vista-web';
      wv.addEventListener('dom-ready', () => { listo = true; botones(); });
      const navego = (e) => { if (e.isMainFrame === false) return; const u = urlLocal(e.url); if (!u) return; campo.value = u; if (u !== n.url) { n.url = u; guardar(); } quitarAviso(); botones(); };
      wv.addEventListener('did-navigate', navego);
      wv.addEventListener('did-navigate-in-page', navego);
      wv.addEventListener('did-start-loading', () => el.classList.add('cargando'));
      wv.addEventListener('did-stop-loading', () => { el.classList.remove('cargando'); botones(); });
      wv.addEventListener('did-fail-load', (e) => { if (e.isMainFrame && e.errorCode !== -3) mostrarAviso(V.falla, V.fallaSub(e.validatedURL || n.url)); });
      wv.addEventListener('devtools-opened', () => insp.classList.add('on'));
      wv.addEventListener('devtools-closed', () => insp.classList.remove('on'));
      cuerpo.append(wv);
    }
    function cargar(url) {
      const u = normalizarUrl(url);
      if (!u) { avisar(V.soloLocal, 'mal', 4000); campo.value = n.url; return false; }
      quitarAviso();
      if (u !== n.url) { n.url = u; guardar(); }
      campo.value = u;
      if (!wv) crearWebview(u);
      else if (listo) wv.loadURL(u).catch(() => {});
      else wv.setAttribute('src', u);
      botones();
      return true;
    }
    campo.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); if (cargar(campo.value)) campo.blur(); }
      else if (e.key === 'Escape') { campo.value = n.url; campo.blur(); }
    });
    campo.addEventListener('focus', () => campo.select());

    function menuOpciones(x, y) {
      const c = consolaDe(n);
      menuApp(x, y, [
        { txt: V.enlazar, ic: 'conectar', fn: async () => { const k = await elegirConsola({ x, y }, V.enlazarTitulo); if (k) enlazar(k); } },
        ...(c ? [{ txt: V.irConsola(c.nombre), ic: 'flecha', fn: () => (consolas.saltarA || consolas.irA)(c) }, { txt: V.desenlazar(c.nombre), ic: 'cerrar', fn: () => { delete n.consola; guardar(); pintarEnlace(); dibujarLuego(); } }] : []),
      ], { haciaAbajo: true });
    }
    function enlazar(c) { n.consola = c.id; guardar(); pintarEnlace(); dibujarLuego(); }

    campo.value = n.url || '';
    if (n.url) crearWebview(n.url); else mostrarAviso(V.vacia, V.vaciaSub);
    botones(); pintarEnlace(); dibujarLuego();
    const pintar = () => { pintarEnlace(); dibujarLuego(); };
    return { el, pintar, refrescar: pintar, cargar, enlazar, enfocar: () => campo.focus(), get webview() { return wv; } };
  }

  // The preview linked to this console (the newest one), if there is any.
  const deConsola = (c) => nodos().filter((n) => n.tipo === 'vista' && n.consola === c.id).sort((a, b) => b.id - a.id)[0] || null;
  return { montar, deConsola, dibujar: dibujarLuego };
}

// "Open preview" on a console header: when a console prints a local address (a dev server saying "Local: http://localhost:5173/"),
// a small action appears among its header badges. Nothing opens by itself. One action per console, for the newest address;
// × hides it until a different address is printed. abrir(c, url) opens or reuses the preview linked to that console.
export function crearOfertas({ abrir, yaMostrada = () => false }) {
  const estado = new Map();   // console id → { detector, url (offered or dismissed), el }
  function quitar(c) { const e = estado.get(c.id); if (e && e.el) { e.el.remove(); e.el = null; } }
  function alDatos(c, chunk) {
    let e = estado.get(c.id);
    if (!e) { e = { detector: crearDetector(), url: '', el: null }; estado.set(c.id, e); }
    const url = e.detector.alimentar(chunk);
    if (!url || url === e.url) return;
    e.url = url;
    quitar(c);
    if (yaMostrada(c, url) || !c.insignias) return;
    const etiqueta = (() => { try { const x = new URL(url); return x.port ? `:${x.port}` : x.hostname; } catch { return ''; } })();
    e.el = h('span', { class: 'insignia-cab vista-oferta', title: S.vista.abrirDe(url) },
      h('button', { class: 'ib-abrir', type: 'button', 'aria-label': S.vista.abrirDe(url), on: { click: (ev) => { ev.stopPropagation(); quitar(c); abrir(c, url); } } },
        icono('globo', 11), h('span', {}, `${S.vista.nombre} ${etiqueta}`)),
      h('button', { class: 'ib-x', type: 'button', title: S.vista.descartar, 'aria-label': S.vista.descartar, on: { click: (ev) => { ev.stopPropagation(); quitar(c); } } }, icono('cerrar', 9)));
    c.insignias.append(e.el);
  }
  return { alDatos, quitar, olvidar: (c) => { quitar(c); estado.delete(c.id); } };
}
