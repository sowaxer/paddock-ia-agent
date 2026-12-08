// Preview cards: the localhost allow-list (main and page in step), finding a local URL in console output, the hardening of the
// <webview> guests, the saved node, and `paddock preview` from the CLI down to the board API.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { EventEmitter } from 'node:events';
import * as P from '../renderer/js/vista-core.js';
import { crearApi } from '../renderer/js/paddock-api.js';

const require = createRequire(import.meta.url);
const M = require('../main/vista.js');
const { parsear, ejecutar } = require('../main/paddock-cli.js');
const { crearPuente } = require('../main/puente.js');
const { limpiarNodos } = require('../main/nodos.js');

const SI = ['http://localhost:5173/', 'http://localhost', 'https://localhost:8443/app?x=1#y', 'http://127.0.0.1:8000/', 'http://[::1]:3000/', 'HTTP://LOCALHOST:80/a'];
const NO = ['', 'localhost:5173', 'http://localhost.evil.com/', 'http://evil.com/?localhost', 'http://user:pw@localhost/', 'http://127.0.0.2/', 'http://0.0.0.0:3000/',
  'http://192.168.1.4:5173/', 'file:///etc/passwd', 'javascript:alert(1)', 'ws://localhost:5173/', 'http://localhost:99999/', 'http://local host/', 'http://[::2]/',
  'http://localhost@evil.example/', 'http://evil.com#@localhost', `http://localhost/${'a'.repeat(3000)}`, null, 42];

test('allow-list: only http(s) to localhost, 127.0.0.1 or [::1], any port; main and page agree', () => {
  for (const u of SI) { assert.ok(M.esLocal(u), `main allows ${u}`); assert.ok(P.esLocal(u), `page allows ${u}`); assert.equal(M.urlLocal(u), P.urlLocal(u)); }
  for (const u of NO) { assert.equal(M.urlLocal(u), '', `main refuses ${u}`); assert.equal(P.urlLocal(u), '', `page refuses ${u}`); }
  assert.equal(M.urlLocal('http://localhost:5173'), 'http://localhost:5173/');
});

test('normalizarUrl: a bare port or a host without scheme becomes a localhost URL; main and page agree', () => {
  const casos = { 5173: 'http://localhost:5173/', ':3000': 'http://localhost:3000/', '5173/app?x=1': 'http://localhost:5173/app?x=1', 'localhost:8080/app': 'http://localhost:8080/app', '127.0.0.1:9000': 'http://127.0.0.1:9000/',
    '[::1]:4000': 'http://[::1]:4000/', '  http://localhost:1/  ': 'http://localhost:1/', 0: '', 70000: '', 'example.com': '', 'localhost.evil.com': '', 'https://example.com': '' };
  for (const [entra, sale] of Object.entries(casos)) { assert.equal(M.normalizarUrl(entra), sale, entra); assert.equal(P.normalizarUrl(entra), sale, entra); }
});

test('local URLs in console output: colors stripped, other hosts ignored, a URL cut between chunks is not offered half', () => {
  assert.deepEqual(P.urlsLocales('  ➜  Local:   http://localhost:5173/\n  ➜  Network: http://192.168.1.4:5173/\nAPI at http://127.0.0.1:8000. ok'), ['http://localhost:5173/', 'http://127.0.0.1:8000/']);
  assert.deepEqual(P.urlsLocales('see (http://localhost:3000/docs) and "http://[::1]:4000/"'), ['http://localhost:3000/docs', 'http://[::1]:4000/']);
  assert.deepEqual(P.urlsLocales('http://localhost:3000.evil.com/ https://example.com'), []);
  const d = P.crearDetector();
  assert.equal(d.alimentar('  \x1b[32m➜\x1b[39m  Local:   \x1b[36mhttp://localhost:\x1b[1m51'), '', 'half a URL is not offered');
  assert.equal(d.alimentar('73\x1b[22m/\x1b[39m\r\n'), 'http://localhost:5173/');
  assert.equal(P.crearDetector().alimentar('compiling...\r\n'), '');
});

test('webview hardening: no preload, no Node, sandbox, own partition, no popups, local src only', () => {
  const prefs = { preload: '/evil.js', preloadURL: 'file:///evil.js', nodeIntegration: true, contextIsolation: false, sandbox: false, webSecurity: false, partition: 'persist:x' };
  const params = { src: 'http://localhost:5173/', allowpopups: 'true', preload: '/evil.js', partition: 'persist:x' };
  assert.equal(M.blindarWebview(prefs, params), true);
  assert.ok(!('preload' in prefs) && !('preloadURL' in prefs) && !('preload' in params));
  assert.equal(prefs.disablePopups, false, 'popups reach the window-open handler, which always denies the window');
  assert.deepEqual([prefs.nodeIntegration, prefs.contextIsolation, prefs.sandbox, prefs.webSecurity, prefs.webviewTag, prefs.partition, params.partition],
    [false, true, true, true, false, M.PARTICION, M.PARTICION]);
  assert.ok(!M.PARTICION.startsWith('persist:'), 'in-memory session');
  for (const src of ['https://example.com/', 'file:///etc/passwd', '', undefined]) assert.equal(M.blindarWebview({}, { src }), false, String(src));
});

test('guest page: outside links go to the browser (rate-limited), local ones stay, permissions and downloads denied, remote page loads cancelled', () => {
  const wc = new EventEmitter(), abiertas = [], cargadas = [];
  let t = 10000, abrir = null;
  wc.setWindowOpenHandler = (f) => { abrir = f; };
  wc.loadURL = (u) => { cargadas.push(u); return Promise.resolve(); };
  M.blindarInvitado(wc, (u) => abiertas.push(u), () => t);
  assert.deepEqual(abrir({ url: 'http://localhost:5173/other' }), { action: 'deny' });
  assert.deepEqual(abrir({ url: 'https://example.com/' }), { action: 'deny' });
  assert.deepEqual(abrir({ url: 'https://example.com/spam' }), { action: 'deny' });   // within 2 s: dropped
  assert.deepEqual(abrir({ url: 'file:///etc/passwd' }), { action: 'deny' });
  assert.deepEqual([cargadas, abiertas], [['http://localhost:5173/other'], ['https://example.com/']]);
  const nav = (url) => { const ev = { url, prevenido: false, preventDefault() { this.prevenido = true; } }; wc.emit('will-navigate', ev, url); return ev.prevenido; };
  t += 5000;
  assert.equal(nav('http://127.0.0.1:3000/next'), false);
  assert.equal(nav('https://example.org/'), true);
  assert.deepEqual(abiertas, ['https://example.com/', 'https://example.org/']);
  const red = { url: 'https://evil.example/', isMainFrame: true, prevenido: false, preventDefault() { this.prevenido = true; } };
  wc.emit('will-redirect', red); assert.equal(red.prevenido, true);
  const anidada = { prevenido: false, preventDefault() { this.prevenido = true; } }; wc.emit('will-attach-webview', anidada); assert.equal(anidada.prevenido, true);

  const ses = new EventEmitter(); const h = {};
  ses.setPermissionRequestHandler = (f) => { h.pedir = f; }; ses.setPermissionCheckHandler = (f) => { h.mirar = f; }; ses.setDevicePermissionHandler = (f) => { h.disp = f; };
  ses.webRequest = { onBeforeRequest: (_filtro, f) => { h.pedido = f; } };
  M.blindarSesion(ses);
  let r; h.pedir(null, 'media', (v) => { r = v; }); assert.equal(r, false);
  assert.equal(h.mirar(null, 'notifications'), false); assert.equal(h.disp(), false);
  const desc = { prevenido: false, preventDefault() { this.prevenido = true; } }; ses.emit('will-download', desc); assert.equal(desc.prevenido, true);
  const pedido = (url, resourceType) => { let x; h.pedido({ url, resourceType }, (v) => { x = v; }); return x.cancel; };
  assert.deepEqual([pedido('https://evil.example/', 'mainFrame'), pedido('http://localhost:5173/', 'mainFrame'), pedido('https://cdn.example/lib.js', 'script')], [true, false, false]);
});

test('saved preview nodes: only a local URL survives; the linked console is an id', () => {
  const ids = new Set([1]);
  const [a] = limpiarNodos([{ id: 3, tipo: 'vista', espacio: 1, url: 'http://localhost:5173', consola: 7, caja: { x: 10, y: 20, w: 640, h: 400 }, extra: 'x' }], ids);
  assert.deepEqual(a, { id: 3, espacio: 1, tipo: 'vista', caja: { x: 10, y: 20, w: 640, h: 400 }, url: 'http://localhost:5173/', consola: 7 });
  assert.deepEqual(limpiarNodos([{ id: 4, tipo: 'vista', espacio: 1, url: 'https://example.com/' }, { id: 5, tipo: 'vista', espacio: 1, url: '' }], ids), []);
  const [b] = limpiarNodos([{ id: 6, tipo: 'vista', espacio: 1, url: 'http://[::1]:3000/', consola: 'x' }], ids);
  assert.ok(!('consola' in b) && b.caja.w >= 280);
});

// ---- `paddock preview`
const conectarFalso = (respuesta, pedidos) => () => {
  const s = new EventEmitter();
  s.setEncoding = () => {}; s.destroy = () => {};
  s.write = (linea) => { const m = JSON.parse(linea); pedidos.push(m); setImmediate(() => s.emit('data', JSON.stringify(respuesta(m)) + '\n')); };
  setImmediate(() => s.emit('connect'));
  return s;
};
const correr = async (argv, respuesta = (m) => ({ ok: true, datos: { url: m.args.url, nueva: true } })) => {
  const sal = [], err = [], pedidos = [];
  const codigo = await ejecutar(argv, { env: { PADDOCK_SOCKET: '/no/socket', PADDOCK_CONSOLA_ID: '4' }, salida: (t) => sal.push(t), error: (t) => err.push(t), conectar: conectarFalso(respuesta, pedidos) });
  return { codigo, sal: sal.join('\n'), err: err.join('\n'), pedidos };
};

test('paddock preview: parsing, a bare port means localhost, anything not local is refused before asking the app', async () => {
  assert.equal(parsear(['preview', '5173']).cmd, 'vista');
  assert.equal(parsear(['vista', 'http://localhost:3000']).cmd, 'vista');
  let r = await correr(['preview', '5173']);
  assert.deepEqual([r.codigo, r.pedidos.map((m) => [m.c, m.cmd, m.args])], [0, [[4, 'vista', { url: 'http://localhost:5173/' }]]]);
  assert.match(r.sal, /Preview opened: http:\/\/localhost:5173\/ \(linked to this console\)/);
  r = await correr(['preview', 'localhost:8080/app'], () => ({ ok: true, datos: { url: 'http://localhost:8080/app', nueva: false } }));
  assert.match(r.sal, /Preview updated: http:\/\/localhost:8080\/app/);
  for (const malo of [['preview'], ['preview', 'a', 'b'], ['preview', 'https://example.com'], ['preview', 'http://localhost.evil.com:3000']]) {
    r = await correr(malo);
    assert.equal(r.codigo, 1, malo.join(' ')); assert.equal(r.pedidos.length, 0); assert.match(r.err, /paddock preview:/);
  }
  assert.match(require('../main/paddock-cli.js').AYUDA, /paddock preview <url\|port>/);
  r = await ejecutar(['preview', '5173'], { env: {}, salida: () => {}, error: () => {} });
  assert.equal(r, 1, 'outside a Paddock console it needs PADDOCK_SOCKET / PADDOCK_CONSOLA_ID');
});

test('paddock preview: the bridge refuses a non-local URL and the board opens a preview linked to the caller', async () => {
  const enviadas = [];
  const puente = crearPuente({ enviarAPagina: (_canal, id, req) => { enviadas.push(req); setImmediate(() => puente.responder(id, { ok: true, datos: {} })); return true; } });
  assert.equal((await puente.pedir({ c: 2, cmd: 'vista', args: { url: 'https://example.com/' } })).ok, false);
  assert.equal((await puente.pedir({ c: 2, cmd: 'vista', args: { url: 'http://localhost:5173/' } })).ok, true);
  assert.deepEqual(enviadas, [{ c: 2, cmd: 'vista', args: { url: 'http://localhost:5173/' } }]);

  const kira = { id: 2, nombre: 'Kira', estado: 'listo', conectadas: new Set() }, abiertas = [];
  const api = crearApi({ consolas: () => [kira], equipos: () => [], abrirVista: (c, url) => { abiertas.push([c.nombre, url]); return { url, nueva: true }; } });
  assert.deepEqual(await api.manejar({ c: 2, cmd: 'vista', args: { url: 'http://localhost:5173' } }), { ok: true, datos: { url: 'http://localhost:5173/', nueva: true } });
  const mal = await api.manejar({ c: 2, cmd: 'vista', args: { url: 'http://evil.example/' } });
  assert.equal(mal.ok, false); assert.match(mal.error, /only shows pages on this computer/);
  assert.deepEqual(abiertas, [['Kira', 'http://localhost:5173/']]);
  assert.equal((await api.manejar({ c: 9, cmd: 'vista', args: { url: 'http://localhost:1/' } })).ok, false, 'an unknown console cannot open one');
});
