// Main process: the window, the terminals (node-pty), the settings, the agents and the vault reading.
const { app, BrowserWindow, ipcMain, dialog, clipboard, Menu, shell, nativeTheme, Notification, safeStorage, screen, net, utilityProcess } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const RENDIMIENTO = require('./rendimiento');
const { NOMBRE_APP, NOMBRE_VISIBLE, ID_APP } = require('./constantes');
const A = require('./ajustes');
const G = require('./agentes');
const { leerBoveda, mirarBoveda } = require('./boveda');
const { crearGestor, entornoPara } = require('./pty');
const H = require('./hooks');
const { crearServidor } = require('./servidor-hooks');
const { crearVigia } = require('./coord');
const TM = require('./terminales');
const T = require('./tablero');
const P = require('./presets');
const { ID_SESION } = require('./estado');
const { crearPuente } = require('./puente');
const { promptOrquestador } = require('./orquestador');
const { crearTraspasos } = require('./traspaso');
const { correrObjetivo } = require('./objetivo');
const PF = require('./perfiles');
const GIT = require('./git');
const WT = require('./worktrees');
const TK = require('./tokens');
const MEM = require('./memoria');
const IMG = require('./imagenes');
const RG = require('./repo-grafo');
const VZ = require('./voz');
const VL = require('./voz-local');
const { crearExternas } = require('./externas');
const { crearZoom, conCacheClientes } = require('./zoom');
const { crearEscritorio, sinEscritorio } = require('./escritorio');
const { crearManejador } = require('./externas-cli');
const AP = require('./apps');
const { crearMusica } = require('./musica');
const { crearResumen } = require('./resumen');
let musica = crearMusica({ traer: (u, o) => require('electron').net.fetch(u, o) });   // swapped by ponerMusica in the visual tests
const { crearApps } = AP;
const IA = require('./iconos-app');
const CAT = require('./catalogo-apps');
const SIS = require('./sistema');
const { Worker } = require('worker_threads');
const TR = require('./transcripto');
const VISTA = require('./vista');
const VA = require('./vista-archivos');
// Previews of local .html files: each opened folder is served on its own paddock-file://<token>/ origin (see main/vista-archivos.js).
// The scheme must be declared before the app is ready.
require('electron').protocol.registerSchemesAsPrivileged([{ scheme: VA.ESQUEMA, privileges: VA.PRIVILEGIOS }]);
const archivosVista = VA.crearArchivos({ home: os.homedir() });
const vistaPermitida = (u) => VISTA.esLocal(u) || archivosVista.conocida(u);
const { abrirFuera, TERMINALES } = require('./abrir-fuera');
const AN = require('./abrir-notas');
const NT = require('./notion');

const RAIZ = path.join(__dirname, '..');
// bin/ (the `paddock` command) goes on the PATH of every console; inside a packaged app it lives outside the asar.
const BIN = path.join(RAIZ, 'bin').replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
const PAGINA = path.join(RAIZ, 'renderer', 'index.html');

// Test mode (PADDOCK_PRUEBA: no native dialogs, no real Hyprland, export folder from PADDOCK_EXPORT_DIR) only exists in an unpackaged run.
const PADDOCK_PRUEBA = !!process.env.PADDOCK_PRUEBA && !app.isPackaged;
app.setName(NOMBRE_APP);
if (process.platform === 'win32') app.setAppUserModelId(ID_APP);
// For tests: another data folder (so it does not mix with the user's).
if (process.env.PADDOCK_DATOS) app.setPath('userData', path.resolve(process.env.PADDOCK_DATOS));
nativeTheme.themeSource = 'dark';

let ventana = null;
let pathTexto = G.armarPath();
const resumenes = crearResumen({ comando: () => G.buscarComando('claude', pathTexto) || 'claude', env: () => ({ ...process.env, PATH: pathTexto }) });
let dejarDeMirar = () => {};
let servidorHooks = null;   // { ruta, cerrar } of the socket where hook.js events arrive
let vigiaCoord = null;      // watcher of the claude-coord files (consoles working in the same repo)
let archivoHooks = '';      // hooks JSON for `claude --settings`
const datos = () => app.getPath('userData');

// What is sent to the page, only while the window is still alive.
function enviar(canal, ...args) {
  if (ventana && !ventana.isDestroyed() && !ventana.webContents.isDestroyed()) ventana.webContents.send(canal, ...args);
}
const gestor = crearGestor({ enviar, nombreApp: NOMBRE_APP });
// Pause all: whatever happens (quit, crash), consoles paused by Paddock are resumed before the process goes away.
process.on('exit', () => { try { gestor.descongelarTodas(); } catch {} });
// `paddock` CLI requests are answered by the page (it owns the board): this bridge carries them there and back.
const puente = crearPuente({
  enviarAPagina: (canal, id, req) => { if (ventana && !ventana.isDestroyed() && !ventana.webContents.isDestroyed()) { ventana.webContents.send(canal, id, req); return true; } return false; },
  esCarpeta: (c) => carpetaValida(c),
});
const traspasos = crearTraspasos();
// Outside Claude sessions (other terminals) and the jump to their window (Hyprland, Sway, KDE Plasma 6 or X11: see escritorio.js). `hyprActual` can be swapped (ponerHypr) so tests never touch the real one.
let hyprActual = PADDOCK_PRUEBA ? { disponible: false, run: async () => '' } : crearEscritorio();   // in tests there is no real desktop unless a fake one is set
const hyprDirecto = { get disponible() { return !!hyprActual.disponible; }, get nombre() { return hyprActual.nombre; }, get motivo() { return hyprActual.motivo; }, run: (a) => hyprActual.run(a) };
const hypr = conCacheClientes(hyprDirecto);   // the two pollers (outside sessions, app icons) share one `clients -j` per second; zoom and `paddock` close read it fresh
let clasesCache = { t: 0, v: null };   // the list of terminal classes is read from ajustes.json at most every 4 s
const clasesTerminalCache = () => { const t = Date.now(); if (!clasesCache.v || t - clasesCache.t > 4000) clasesCache = { t, v: A.leerAjustes(app.getPath('userData')).terminalesClases }; return clasesCache.v; };
let appsCache = { t: 0, v: null };   // the app list (for the board blocks) is read at most every 2 s
const appsBloqueCache = () => { const t = Date.now(); if (!appsCache.v || t - appsCache.t > 2000) appsCache = { t, v: A.leerAjustes(app.getPath('userData')).apps }; return appsCache.v; };
const externas = crearExternas({ propios: () => gestor.pids(), hypr, clasesTerminal: clasesTerminalCache, bloques: appsBloqueCache, alCambiar: (l) => enviar('externas:lista', l), alVista: (v) => enviar('externas:vista', v) });
const zoom = crearZoom({ hypr: hyprDirecto });
const manejadorExternas = crearManejador({ externas, zoom, hypr: hyprDirecto });
const appsMain = crearApps({ hypr, zoom, leerApps: () => A.leerAjustes(app.getPath('userData')).apps, alCambiar: (l) => enviar('apps:lista', l), clasesTerminal: clasesTerminalCache, env: () => ({ ...process.env, PATH: pathTexto }) });
// Dictation: audio comes from the page (MediaRecorder); the transcript goes back as text. The key stays in here (safeStorage).
// On Linux without a keyring, Electron falls back to a "basic_text" backend that only obfuscates: that is NOT treated as secure
// (the automatic test accepts it, since a build machine has no keyring).
const almacenSeguro = {
  isAsyncEncryptionAvailable: async () => {
    if (!(await safeStorage.isAsyncEncryptionAvailable())) return false;
    if (process.platform === 'linux' && !PADDOCK_PRUEBA) { try { return !['basic_text', 'unknown'].includes(safeStorage.getSelectedStorageBackend()); } catch { return false; } }
    return true;
  },
  encryptStringAsync: (t) => safeStorage.encryptStringAsync(t),
  decryptStringAsync: (b) => safeStorage.decryptStringAsync(b),
};
// Voice "On this computer": the model is downloaded only from Settings › Voice; the engine is its own process (voz-local.js).
const modeloLocal = VL.crearModeloLocal({ dir: app.getPath('userData'), fetchFn: (u, o) => net.fetch(u, o) });
const motorLocal = VL.crearMotor({ fork: (m) => utilityProcess.fork(m, [], { serviceName: 'Paddock voice', stdio: 'ignore' }), modulo: path.join(__dirname, 'voz-local-proceso.js'), carpetaModelo: modeloLocal.carpeta });
const localeSistema = () => { try { return (app.getPreferredSystemLanguages && app.getPreferredSystemLanguages()[0]) || app.getLocale(); } catch { return ''; } };
const voz = VZ.crearVoz({ dir: app.getPath('userData'), safeStorage: almacenSeguro, leerVoz: () => A.leerAjustes(app.getPath('userData')).voz, env: () => ({ ...process.env, PATH: pathTexto }), local: { modelo: modeloLocal, motor: motorLocal, locale: localeSistema } });
// Notion (optional second brain): its secret is stored encrypted the same way, in notion-key.bin.
const claveNotion = VZ.crearAlmacenClave({ dir: app.getPath('userData'), safeStorage: almacenSeguro, nombre: 'notion-key.bin' });
let notionEstado = { sincronizando: false, ultima: 0, resultado: null, error: '' };
async function sincronizarNotion() {
  if (notionEstado.sincronizando) return notionEstado;
  notionEstado = { ...notionEstado, sincronizando: true, error: '' };
  enviar('notion:estado', notionEstado);
  try {
    const dir = NT.carpetaNotion(datos());
    const resultado = await NT.sincronizar({ token: await claveNotion.leer(), dir, alProgreso: (n, t) => enviar('notion:estado', { ...notionEstado, progreso: [n, t] }) });
    notionEstado = { sincronizando: false, ultima: Date.now(), resultado, error: '' };
    const aj = A.leerAjustes(datos());
    if (aj.fuenteNotas === 'notion' && aj.boveda !== dir) { A.guardarAjustes(datos(), { boveda: dir }); mirar(); }
    bovedaActual().then((b) => enviar('boveda:cambio', b)).catch(() => {});
  } catch (e) { notionEstado = { ...notionEstado, sincronizando: false, error: String((e && e.message) || e) }; }
  enviar('notion:estado', notionEstado);
  return notionEstado;
}
const exportador = IMG.crearExportador();   // PNGs (image + marks) for agents, in a temp folder
const objetivosAprobados = new Set(); // "folder\0command" pairs the user already confirmed in this session

// PATH of the user's login shell (when the app is opened from the menu, Electron does not inherit it in full).
function pathDeLogin() {
  if (process.platform === 'win32') return Promise.resolve();
  const sh = process.env.SHELL || '/bin/bash';
  return new Promise((ok) => {
    execFile(sh, ['-ilc', 'printf "__PADDOCK__%s__PADDOCK__" "$PATH"'], { timeout: 4000, env: { ...process.env, TERM: 'dumb' } }, (_err, salida) => {
      const m = /__PADDOCK__(.*?)__PADDOCK__/s.exec(String(salida || ''));
      if (m && m[1]) pathTexto = G.armarPath(m[1] + path.delimiter + (process.env.PATH || ''));
      ok();
    });
  });
}

// ---------- window ----------
function leerEstadoVentana() {
  const e = A.leerJson(path.join(datos(), 'ventana.json'));
  return e && Number.isFinite(e.width) && Number.isFinite(e.height) ? e : { width: 1440, height: 900 };
}
// The saved top-left corner must fall inside the work area of some connected display.
function posicionVisible(e) {
  try { return screen.getAllDisplays().some(({ workArea: w }) => e.x >= w.x && e.y >= w.y && e.x < w.x + w.width && e.y < w.y + w.height); } catch { return true; }
}
function guardarEstadoVentana() {
  if (!ventana || ventana.isDestroyed()) return;
  try { A.escribirJson(path.join(datos(), 'ventana.json'), { ...ventana.getNormalBounds(), maximizada: ventana.isMaximized() }); } catch {}
}

function crearVentana() {
  const e = { ...leerEstadoVentana() }, mac = process.platform === 'darwin';
  if (!Number.isFinite(e.x) || !Number.isFinite(e.y) || !posicionVisible(e)) { delete e.x; delete e.y; } // saved on a monitor that is gone
  ventana = new BrowserWindow({
    x: e.x, y: e.y, width: e.width, height: e.height, minWidth: 880, minHeight: 560,
    title: NOMBRE_VISIBLE, backgroundColor: (() => { try { return A.leerAjustes(datos()).tema === 'claro' ? '#F2F2F4' : '#0C0C0D'; } catch { return '#0C0C0D'; } })(), show: false,
    frame: mac, titleBarStyle: mac ? 'hiddenInset' : undefined, trafficLightPosition: mac ? { x: 16, y: 18 } : undefined,
    icon: path.join(RAIZ, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(RAIZ, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, spellcheck: false,
      // Preview cards (<webview>). Every guest is hardened in will-attach-webview below: local src only, own session, no Node, no preload.
      webviewTag: true,
    },
  });
  ventana.webContents.on('will-attach-webview', (ev, prefs, params) => { if (!VISTA.blindarWebview(prefs, params, vistaPermitida)) ev.preventDefault(); });
  if (e.maximizada) ventana.maximize();
  ventana.loadFile(PAGINA, { search: PADDOCK_PRUEBA ? 'prueba=1' : '' });
  ventana.once('ready-to-show', () => ventana.show());
  // If the page reloads, its terminals are orphaned: they are closed.
  // Only a load of the page itself counts: a preview card (<webview>) attaching also fires this event on the window.
  ventana.webContents.on('did-start-loading', () => { if (!ventana.webContents.isLoadingMainFrame()) return; gestor.cerrarTodas(); puente.cancelarTodo('The Paddock window was reloaded.'); });
  // The page never navigates elsewhere or opens windows: external links go to the browser.
  ventana.webContents.on('will-navigate', (ev, url) => { if (url !== ventana.webContents.getURL()) ev.preventDefault(); });
  ventana.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  for (const ev of ['maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen']) ventana.on(ev, () => enviar('ventana:estado', { maximizada: ventana.isMaximized() || ventana.isFullScreen() }));
  let reloj = null;
  const guardarLuego = () => { clearTimeout(reloj); reloj = setTimeout(guardarEstadoVentana, 500); };
  ventana.on('resize', guardarLuego); ventana.on('move', guardarLuego);
  ventana.on('close', guardarEstadoVentana);
  ventana.on('closed', () => { ventana = null; gestor.cerrarTodas(); });
  return ventana;
}

// ---------- vault ----------
async function bovedaActual() {
  const { boveda } = A.leerAjustes(datos());
  return boveda ? leerBoveda(boveda) : null;
}
function mirar() {
  dejarDeMirar();
  const { boveda } = A.leerAjustes(datos());
  dejarDeMirar = boveda ? mirarBoveda(boveda, () => { bovedaActual().then((b) => enviar('boveda:cambio', b)).catch(() => {}); }) : () => {};
}

// ---------- Claude Code hooks ----------
// Generated in userData on startup (Electron's path can change between versions); the socket is opened here.
async function iniciarHooks() {
  try {
    archivoHooks = H.escribirSettings(datos(), { exe: process.execPath, script: path.join(__dirname, 'hook.js'), statusline: path.join(__dirname, 'statusline.js') });
    servidorHooks = await crearServidor({ ruta: H.rutaSocket(datos()), alEvento: (e) => { enviar('hook:evento', e); if (vigiaCoord && e.sessionId) vigiaCoord.nota(e.sessionId, e.consola); }, alPeticion: (m) => manejadorExternas.peticion(m) || puente.pedir(m), alUso: (u) => enviar('plan:uso', u) });
    if (!servidorHooks) archivoHooks = '';
    if (!vigiaCoord) { vigiaCoord = crearVigia({ alCambiar: (l) => enviar('coord:repos', l) }); vigiaCoord.iniciar(); }
  } catch { archivoHooks = ''; servidorHooks = null; }
}

// ---------- token usage (a worker thread reads the transcripts) ----------
// PADDOCK_CLAUDE_DIR replaces ~/.claude (tests and screenshots use sample transcripts); CLAUDE_CONFIG_DIR is Claude Code's own setting.
const dirClaude = () => process.env.PADDOCK_CLAUDE_DIR || process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
function leerTokens() {
  const ags = G.leerAgentes(datos());
  const raices = [{ ruta: path.join(dirClaude(), 'projects'), perfil: '' },
    ...PF.raicesPerfiles(datos(), PF.leerPerfiles(datos(), ags), ags)];
  return new Promise((ok) => {
    const w = new Worker(path.join(__dirname, 'tokens-worker.js'), { workerData: { raices, cache: path.join(datos(), 'uso-cache.json') } });
    const fin = (r) => { ok(r); w.terminate().catch(() => {}); };
    w.once('message', (m) => fin(m.ok ? { ok: true, archivos: m.archivos } : { ok: false, error: m.error }));
    w.once('error', (e) => fin({ ok: false, error: String(e && e.message || e) }));
    w.once('exit', (c) => fin({ ok: false, error: `The usage reader stopped (exit ${c}).` }));   // no message at all: do not wait forever
  });
}

// Temp folders left by a crash (images sent to agents, handoffs, voice clips): only ours, only older than a day.
function barrerTemporales() {
  const tmp = os.tmpdir(), dia = Date.now() - 24 * 3600e3;
  let nombres = []; try { nombres = fs.readdirSync(tmp); } catch { return; }
  for (const n of nombres) {
    if (!/^paddock-(img|handoff|voice)-[A-Za-z0-9]{6}$/.test(n)) continue;
    const r = path.join(tmp, n);
    try { const st = fs.lstatSync(r); if (st.isDirectory() && st.uid === process.getuid() && st.mtimeMs < dia) fs.rmSync(r, { recursive: true, force: true }); } catch {}
  }
}

// ---------- IPC: only ids and texts; everything is validated here ----------
function deLaApp(ev) {
  const url = ev.senderFrame && ev.senderFrame.url;
  return typeof url === 'string' && url.startsWith('file://') && decodeURIComponent(new URL(url).pathname).endsWith('/renderer/index.html');
}
function manejar(canal, fn) {
  ipcMain.handle(canal, (ev, ...args) => { if (!deLaApp(ev)) throw new Error('origin not allowed'); return fn(...args); });
}
function escuchar(canal, fn) {
  ipcMain.on(canal, (ev, ...args) => { if (deLaApp(ev)) fn(...args); });
}
// Transcript roots where a Claude conversation can live: ~/.claude (or PADDOCK_CLAUDE_DIR) and the config folders of the profiles.
function raicesClaude(perfil) {
  const ags = G.leerAgentes(datos());
  const base = path.join(dirClaude(), 'projects');
  const extra = PF.raicesPerfiles(datos(), PF.leerPerfiles(datos(), ags), ags).filter((r) => !perfil || r.perfil === perfil.id).map((r) => r.ruta);
  return perfil ? extra : [base, ...extra];
}
const sesionResumible = (id, cwd, perfil) => TR.tieneConversacion(raicesClaude(perfil), id, cwd);
const conInstalado = (lista) => lista.map((a) => ({ ...a, instalado: !!G.buscarComando(a.comando, pathTexto) }));
const conRuta = (lista) => lista.map((p) => ({ ...p, ruta: PF.carpetaPerfil(datos(), p.id) }));
// Terminals installed here, for the pickers (first start, Settings): 'auto' picks the first one.
const terminalesInstaladas = () => (process.platform === 'darwin' ? ['terminal', ...(fs.existsSync('/Applications/iTerm.app') ? ['iterm'] : [])]
  : TERMINALES[process.platform === 'win32' ? 'win32' : 'linux'].filter((t) => G.buscarComando(t, pathTexto)));
// Memory for every new agent (Settings › Second brain › "Give it to every new agent"): the global note + the note of its folder.
function textoMemoria(aj, carpeta, elegida = null) {   // elegida: the picker's per-console switch (true / false), null = the setting
  if (!(typeof elegida === 'boolean' ? elegida : aj.memoriaAuto) || !aj.boveda || !carpetaValida(aj.boveda)) return '';
  const g = MEM.leerMemoria(aj.boveda, aj.memoriaSub, '').texto.trim();
  const p = carpetaValida(carpeta) ? MEM.leerMemoria(aj.boveda, aj.memoriaSub, carpeta).texto.trim() : '';
  if (!g && !p) return '';
  const t = ['The user keeps these notes for every agent (Paddock memory). Keep them in mind:', g ? '## Global\n' + g : '', p ? '## This project\n' + p : ''].filter(Boolean).join('\n\n');
  return t.slice(0, 6000).split(']==]').join('] ==]').replace(/\0/g, '');
}
const carpetaValida = (c) => { try { return typeof c === 'string' && c && fs.statSync(c).isDirectory(); } catch { return false; } };

function registrarIpc() {
  manejar('app:info', () => ({ nombre: NOMBRE_VISIBLE, version: app.getVersion(), plataforma: process.platform, home: os.homedir() }));
  manejar('ajustes:leer', () => { const ags = G.leerAgentes(datos()); return { ajustes: A.leerAjustes(datos()), agentes: conInstalado(ags), perfiles: conRuta(PF.leerPerfiles(datos(), ags)), terminales: terminalesInstaladas() }; });
  manejar('perfiles:guardar', (lista) => conRuta(PF.guardarPerfiles(datos(), lista, G.leerAgentes(datos()))));
  // Git of a console's folder (read-only except the three confirmed actions)
  manejar('coord:repos', () => (vigiaCoord ? vigiaCoord.actual() : []));
  manejar('proyecto:de', (cwd) => (typeof cwd === 'string' && cwd.length < 4096 ? TM.proyectoDe(cwd) : ''));
  manejar('git:estado', (cwd) => GIT.estadoGit(cwd, { env: { ...process.env, PATH: pathTexto } }));
  manejar('git:log', (cwd) => GIT.logGit(cwd, 5, { env: { ...process.env, PATH: pathTexto } }));
  // git push: a native confirmation first (out of the page's reach). Test mode skips the dialog.
  const confirmarPush = async ({ mensaje, detalle }) => PADDOCK_PRUEBA || (await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Push', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Git', message: mensaje, detail: detalle, noLink: true })).response === 0;
  manejar('git:accion', (cwd, accion, mensaje) => GIT.accionGit(cwd, String(accion), mensaje, { env: { ...process.env, PATH: pathTexto }, confirmar: confirmarPush }));
  // Worktrees per agent (see worktrees.js): the page sends a folder, a branch name and choices; merge, push and remove ask natively.
  const opcGit = () => ({ env: { ...process.env, PATH: pathTexto } });
  const preguntar = async ({ mensaje, detalle, si }) => PADDOCK_PRUEBA || (await dialog.showMessageBox(ventana, { type: 'question', buttons: [si || 'OK', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Git', message: mensaje, detail: detalle, noLink: true })).response === 0;
  manejar('worktree:sugerir', (cwd, nombre) => WT.sugerir(cwd, String(nombre).slice(0, 100), opcGit()));
  manejar('worktree:crear', async (cwd, rama, nombre) => {
    if (!carpetaValida(cwd)) return { ok: false, error: 'The folder does not exist.' };
    return WT.crearWorktree(cwd, String(rama).slice(0, 200), String(nombre).slice(0, 100), A.leerAjustes(datos()).worktrees, opcGit());
  });
  manejar('worktree:ajustes', (cwd) => WT.ajustesDeCarpeta(cwd, A.leerAjustes(datos()).worktrees, opcGit()));
  // The setup command is a program Paddock will run in new worktree consoles: a new one needs a native confirmation.
  manejar('worktree:ajustesGuardar', async (cwd, cambios) => {
    const aj = A.leerAjustes(datos());
    const actual = await WT.ajustesDeCarpeta(cwd, aj.worktrees, opcGit());
    if (!actual) throw new Error('This folder is not in a git repository.');
    const nuevo = WT.limpiarAjusteRepo(cambios);
    if (nuevo.preparar && nuevo.preparar !== actual.preparar && !PADDOCK_PRUEBA) {
      const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Use this command', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Worktrees',
        message: 'Run this command first in every new worktree of this repository?', detail: `${nuevo.preparar}\n\n${actual.repo}` });
      if (r.response !== 0) nuevo.preparar = actual.preparar;
    }
    A.guardarAjustes(datos(), { worktrees: { ...aj.worktrees, [actual.repo]: nuevo } });
    return { repo: actual.repo, ...nuevo };
  });
  manejar('worktree:revisarFusion', (cwd) => WT.revisarFusion(cwd, opcGit()));
  manejar('worktree:fusionar', (cwd) => WT.fusionar(cwd, { ...opcGit(), confirmar: preguntar }));
  // Open PR: the same native push confirmation as the git panel; then only a github.com https URL is opened.
  manejar('worktree:pr', async (cwd) => {
    const r = await WT.prepararPR(cwd, { ...opcGit(), confirmar: confirmarPush });
    if (r.ok && r.url && /^https:\/\/github\.com\//.test(r.url) && !PADDOCK_PRUEBA) await shell.openExternal(r.url);
    return r;
  });
  manejar('worktree:quitar', (cwd) => WT.quitarWorktree(cwd, { ...opcGit(), confirmar: async (x) => {
    if (PADDOCK_PRUEBA) return { ok: true, borrarRama: x.borrarRama };
    const r = await dialog.showMessageBox(ventana, { type: x.avisos.length ? 'warning' : 'question', buttons: ['Remove', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Worktree',
      message: x.mensaje, detail: x.detalle + '\n\nThe console in it closes.', checkboxLabel: x.rama ? `Also delete the branch ${x.rama}` : undefined, checkboxChecked: x.borrarRama, noLink: true });
    return { ok: r.response === 0, borrarRama: !!r.checkboxChecked };
  } }));
  manejar('uso:leer', async (sesiones, otras) => {
    const limpias = {};
    if (sesiones && typeof sesiones === 'object') for (const [k, v] of Object.entries(sesiones).slice(0, 200)) if (/^[A-Za-z0-9_-]{1,100}$/.test(k) && typeof v === 'string') limpias[k] = v.slice(0, 40);
    const r = await leerTokens();
    if (!r.ok) return { ok: false, error: r.error };
    return { ok: true, ...TK.resumir(r.archivos, { sesiones: limpias, otras: typeof otras === 'string' ? otras.slice(0, 40) : undefined }), archivos: r.archivos.length };
  });
  manejar('rendimiento:medir', (lista) => {
    const filas = (Array.isArray(lista) ? lista : []).slice(0, 300).filter((x) => x && Number.isInteger(x.pid) && x.pid > 1);
    const m = RENDIMIENTO.medir(filas.map((x) => x.pid));
    return { filas: filas.map((x) => ({ id: x.id, cpu: m[x.pid] ? m[x.pid].cpu : null, rss: m[x.pid] ? m[x.pid].rss : 0, vivo: !!m[x.pid] })), sistema: RENDIMIENTO.sistema() };
  });
  manejar('ajustes:guardar', async (cambios) => {
    if (!cambios || typeof cambios !== 'object') throw new Error('invalid settings');
    const antes = A.leerAjustes(datos());
    const permitidos = {};
    for (const k of ['atenuar', 'boveda', 'carpeta', 'letra', 'acento', 'tema', 'vidrio', 'notificaciones', 'avisarPegado', 'pizarra', 'oculto', 'rielWidgets', 'atajos', 'orden', 'posiciones', 'pantallas', 'pantalla', 'interfazVersion', 'abrirAgentes', 'espacioAgentes', 'terminal', 'memoriaSub', 'voz', 'bienvenida', 'apps', 'terminalesClases', 'memoriaAuto', 'fuenteNotas', 'notasApp', 'notasComando']) if (k in cambios) permitidos[k] = cambios[k];
    // Notion as the second brain: the vault becomes the local copy of the pages (made now if it is not there yet).
    if (permitidos.fuenteNotas === 'notion') { const d = NT.carpetaNotion(datos()); fs.mkdirSync(d, { recursive: true }); permitidos.boveda = d; }
    else if (permitidos.fuenteNotas === 'carpeta' && antes.fuenteNotas === 'notion' && !('boveda' in permitidos)) permitidos.boveda = '';
    // The vault and the default folder must be existing directories (or empty).
    for (const k of ['boveda', 'carpeta']) if (k in permitidos && permitidos[k] !== '' && !carpetaValida(permitidos[k])) throw new Error(`That ${k === 'boveda' ? 'vault' : 'folder'} does not exist.`);
    // The terminal command is a program Paddock will launch: a new one needs a native confirmation too.
    if ('terminal' in permitidos) {
      const nueva = A.limpiar({ terminal: permitidos.terminal }).terminal;
      if (nueva !== antes.terminal && nueva !== A.DEFECTO.terminal && !PADDOCK_PRUEBA) {
        const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Use this terminal', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Terminal',
          message: 'Open new agents with this terminal?', detail: `${nueva}\n\nPaddock will run it to open agents outside, with their folder.` });
        if (r.response !== 0) permitidos.terminal = antes.terminal;
      }
    }
    // The command that opens notes is a program Paddock will launch too: same native confirmation for a new one.
    if ('notasComando' in permitidos) {
      const nuevo = A.limpiar({ notasComando: permitidos.notasComando }).notasComando;
      if (nuevo && nuevo !== antes.notasComando && !PADDOCK_PRUEBA) {
        const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Use this command', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Notes',
          message: 'Open your notes with this command?', detail: `${nuevo}\n\n{file} becomes the path of the note.` });
        if (r.response !== 0) permitidos.notasComando = antes.notasComando;
      }
    }
    // The transcription command is the one setting that makes the app run a program: a new one needs a native confirmation.
    if ('voz' in permitidos) {
      permitidos.voz = VZ.limpiarVoz(permitidos.voz);
      if (permitidos.voz.modo === 'command' && permitidos.voz.comando && (permitidos.voz.comando !== antes.voz.comando || antes.voz.modo !== 'command') && !PADDOCK_PRUEBA) {
        const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Use this command', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Voice',
          message: 'Run this command to transcribe your dictation?', detail: `${permitidos.voz.comando}\n\nIt receives the path of the recorded audio and must print the text.` });
        if (r.response !== 0) { permitidos.voz = antes.voz; }
      }
      // A new API URL while a key is stored would send that key to the new server: same native confirmation.
      if (permitidos.voz !== antes.voz && permitidos.voz.url !== antes.voz.url && voz.clave.existe() && !PADDOCK_PRUEBA) {
        const r = await dialog.showMessageBox(ventana, { type: 'warning', buttons: ['Use this URL', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Voice',
          message: 'Send your stored API key to this server?', detail: `${permitidos.voz.url}\n\nYour saved dictation API key will be sent there with every recording.` });
        if (r.response !== 0) permitidos.voz = { ...permitidos.voz, url: antes.voz.url };
      }
    }
    // An app card of type 'ventana' runs a command: a command that was not in the list before needs a native confirmation too.
    if ('apps' in permitidos) {
      const limpias = A.limpiar({ apps: permitidos.apps }).apps, conocidos = new Set([...antes.apps, ...A.DEFECTO.apps].filter((x) => x.tipo === 'ventana').map((x) => x.abrir));
      const nuevos = limpias.filter((x) => x.tipo === 'ventana' && !conocidos.has(x.abrir));
      if (nuevos.length && !PADDOCK_PRUEBA) {
        const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Allow', 'Cancel'], defaultId: 1, cancelId: 1, title: 'App icons',
          message: 'Run these commands to open app icons?', detail: nuevos.map((x) => x.abrir).join('\n') });
        if (r.response !== 0) permitidos.apps = antes.apps;
      }
    }
    const a = A.guardarAjustes(datos(), permitidos);
    if ('terminalesClases' in permitidos) clasesCache = { t: 0, v: null };
    if ('apps' in permitidos) { appsCache = { t: 0, v: null }; appsMain.tick().catch(() => {}); externas.tick({ forzar: true }).catch(() => {}); }
    if (a.boveda !== antes.boveda) { mirar(); bovedaActual().then((b) => enviar('boveda:cambio', b)).catch(() => {}); }
    return a;
  });
  // Voice: the page sends the recording (bytes) and gets text back; the API key is write-only from the page.
  manejar('voz:transcribir', (bytes, mime) => {
    if (!(bytes instanceof ArrayBuffer || ArrayBuffer.isView(bytes))) return { ok: false, error: 'Invalid recording.' };
    return voz.transcribir(bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes, typeof mime === 'string' ? mime.slice(0, 60) : '');
  });
  manejar('notion:estado', async () => ({ ...notionEstado, hay: claveNotion.existe(), seguro: await claveNotion.seguro(), carpeta: NT.carpetaNotion(datos()) }));
  manejar('notion:clave-guardar', async (k) => { await claveNotion.guardar(k); return { hay: true }; });
  manejar('notion:clave-borrar', async () => { claveNotion.borrar(); return { hay: false }; });
  manejar('notion:sincronizar', () => sincronizarNotion());
  manejar('voz:local-estado', () => ({ ...modeloLocal.estado(), carpeta: modeloLocal.carpeta, idiomaSistema: VL.idiomaWhisper('', localeSistema()) }));
  manejar('voz:local-bajar', () => { modeloLocal.descargar((e) => enviar('voz:local-estado', e)); return modeloLocal.estado(); });
  manejar('voz:local-cancelar', () => { modeloLocal.cancelar(); return true; });
  manejar('voz:local-borrar', async () => { motorLocal.parar(); const e = await modeloLocal.borrar(); enviar('voz:local-estado', e); return e; });
  manejar('voz:clave', async () => ({ hay: voz.clave.existe(), seguro: await voz.clave.seguro() }));
  manejar('voz:clave-guardar', async (k) => { await voz.clave.guardar(k); return { hay: true, seguro: true }; });
  manejar('voz:clave-borrar', async () => { voz.clave.borrar(); return { hay: false, seguro: await voz.clave.seguro() }; });
  // A command that was not in the list before is a program the app will launch: native confirmation, and a cancel keeps the old list.
  manejar('agentes:guardar', async (lista) => {
    const antes = G.leerAgentes(datos()), nuevos = G.limpiarLista(lista);
    // The whole command line counts (command, args, resume args, profile variable), not just the program: `$SHELL -c <anything>` is new too.
    const firma = (a) => JSON.stringify([a.comando, a.args || [], a.resume || [], a.perfilEnv || '']);
    const linea = (a) => [a.comando, ...(a.args || [])].map((x) => (/[\s'"]/.test(x) ? JSON.stringify(x) : x)).join(' ');
    const conocidos = new Set(antes.map(firma));
    const cmdNuevos = nuevos.filter((a) => !conocidos.has(firma(a))).map(linea);
    if (cmdNuevos.length && !PADDOCK_PRUEBA) {
      const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Allow', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Agents',
        message: 'Run these commands to open agents?', detail: cmdNuevos.join('\n') });
      if (r.response !== 0) return conInstalado(antes);
    }
    return conInstalado(G.guardarAgentes(datos(), nuevos));
  });
  // Catalog (Copilot, Aider…): known commands from main/agentes.js, so adding one needs no extra confirmation.
  manejar('agentes:catalogo', () => { const l = G.leerAgentes(datos()); return G.CATALOGO.map(({ id, nombre, comando, icono, color, instalar, web }) => ({ id, nombre, comando, icono, color, instalar, web,
    instalado: !!G.buscarComando(comando, pathTexto), agregado: l.some((a) => a.id === id || a.comando === comando) })); });
  manejar('agentes:agregar-catalogo', (id) => conInstalado(G.agregarDelCatalogo(datos(), String(id))));
  manejar('agentes:restaurar', () => conInstalado(G.guardarAgentes(datos(), G.AGENTES_DEFECTO)));
  manejar('dialogo:carpeta', async (titulo) => {
    const r = await dialog.showOpenDialog(ventana, { title: typeof titulo === 'string' ? titulo.slice(0, 80) : 'Choose folder', properties: ['openDirectory', 'createDirectory'] });
    return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
  });
  manejar('boveda:leer', () => bovedaActual());
  // ---- preview cards: open the page in the browser (local URLs only) and the inspector of one preview (only our own webviews) ----
  manejar('vista:abrirFuera', async (u) => {
    const local = VISTA.urlLocal(String(u || ''));
    const archivo = local ? null : archivosVista.abrir(VISTA.urlArchivo(String(u || '')));
    const url = local || (archivo && !archivo.error ? archivo.url : '');
    if (!url) throw new Error('Only pages on this computer (localhost) or local .html files can be opened from a preview.');
    if (!PADDOCK_PRUEBA) await shell.openExternal(url);
    return url;
  });
  // A local .html file typed in a preview, picked in the file dialog or printed by a console → its file:// URL and the private origin
  // to load it from, or { error } (noRuta, noExiste, noHtml, raiz).
  manejar('vista:archivo', (texto) => archivosVista.abrir(String(texto || '').slice(0, 4096)));
  manejar('vista:elegirArchivo', async (titulo) => {
    const r = await dialog.showOpenDialog(ventana, { title: typeof titulo === 'string' ? titulo.slice(0, 80) : 'Open an HTML file', properties: ['openFile'], filters: [{ name: 'HTML', extensions: ['html', 'htm'] }] });
    return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
  });
  manejar('vista:inspector', (id) => {
    const { webContents } = require('electron');
    const wc = Number.isInteger(id) ? webContents.fromId(id) : null;
    if (!wc || wc.getType() !== 'webview' || !ventana || wc.hostWebContents !== ventana.webContents) return false;
    if (wc.isDevToolsOpened()) { wc.closeDevTools(); return false; }
    wc.openDevTools({ mode: 'detach', title: `Inspector · ${VISTA.urlLocal(wc.getURL()) || 'preview'}` });
    return true;
  });
  // ---- vault notes (preview, open in Obsidian), memory, images, repo diagram, exports ----
  manejar('boveda:nota', (rel) => { const aj = A.leerAjustes(datos()); return MEM.leerNota(aj.boveda, rel); });
  // "Open note with…" (Settings › Second brain): Obsidian, the system's app for .md, VS Code, the file manager or the user's own command.
  manejar('obsidian:abrir', async (rel) => {
    const aj = A.leerAjustes(datos());
    const abs = MEM.rutaEnBoveda(aj.boveda, rel);
    if (!abs) throw new Error('That note is not inside the vault.');
    const plan = AN.planAbrir(aj.notasApp, aj.notasComando, abs);
    if (plan.tipo === 'error') throw new Error(plan.error);
    if (PADDOCK_PRUEBA) return plan.url || plan.ruta || plan.exe;
    if (plan.tipo === 'url') await shell.openExternal(plan.url);
    else if (plan.tipo === 'ruta') { const e = await shell.openPath(plan.ruta); if (e) throw new Error(e); }
    else if (plan.tipo === 'mostrar') shell.showItemInFolder(plan.ruta);
    else {
      const exe = G.buscarComando(plan.exe, pathTexto);
      if (!exe) throw new Error(`"${plan.exe}" is not installed or not in the PATH.`);
      const { spawn } = require('child_process');
      const h = spawn(exe, plan.args, { cwd: path.dirname(abs), detached: true, stdio: 'ignore', env: entornoPara(process.env, pathTexto, NOMBRE_APP) });
      h.on('error', () => {}); h.unref();
    }
    return plan.url || plan.ruta || plan.exe;
  });
  manejar('memoria:leer', (cwd) => {
    const aj = A.leerAjustes(datos());
    if (!aj.boveda) return { boveda: false, sub: aj.memoriaSub };
    return { boveda: true, sub: aj.memoriaSub, global: MEM.leerMemoria(aj.boveda, aj.memoriaSub, ''), proyecto: carpetaValida(cwd) ? { ...MEM.leerMemoria(aj.boveda, aj.memoriaSub, cwd), carpeta: cwd } : null };
  });
  manejar('memoria:guardar', (ambito, cwd, texto) => {
    const aj = A.leerAjustes(datos());
    if (!aj.boveda) throw new Error('Pick an Obsidian vault first (Settings).');
    if (ambito === 'proyecto' && !carpetaValida(cwd)) throw new Error('That project folder does not exist.');
    return MEM.guardarMemoria(aj.boveda, aj.memoriaSub, ambito === 'proyecto' ? cwd : '', texto);
  });
  manejar('imagenes:guardar', (dataUrl) => IMG.guardarImagen(datos(), dataUrl));
  manejar('imagenes:leer', (archivo) => IMG.leerImagen(datos(), archivo));
  manejar('imagenes:exportar', (base64) => ({ ruta: exportador.exportarPng(base64) }));
  manejar('repo:grafo', async (cwd) => {
    if (!carpetaValida(cwd)) throw new Error('That folder does not exist anymore.');
    return RG.grafoDeCarpeta(cwd);
  });
  // Diagram export: the user picks the file (native dialog). In the automatic test it goes to PADDOCK_EXPORT_DIR instead.
  manejar('exportar:guardar', async (nombre, tipo, contenido) => {
    const datosArchivo = IMG.contenidoExport(String(tipo), contenido);
    const sugerido = IMG.nombreExport(nombre, String(tipo));
    let ruta;
    if (PADDOCK_PRUEBA) ruta = path.join(process.env.PADDOCK_EXPORT_DIR || os.tmpdir(), sugerido);
    else {
      const r = await dialog.showSaveDialog(ventana, { title: 'Export diagram', defaultPath: path.join(os.homedir(), sugerido), filters: [{ name: String(tipo) === 'png' ? 'PNG image' : 'Excalidraw', extensions: [IMG.EXPORTABLES[String(tipo)].ext.slice(1)] }] });
      if (r.canceled || !r.filePath) return null;
      ruta = r.filePath;
    }
    fs.writeFileSync(ruta, datosArchivo);
    return { ruta };
  });
  manejar('pty:crear', async ({ agenteId, cwd, cols, rows, consolaId, retomar, orq, perfil, memoria, preparar } = {}) => {
    const ag = G.leerAgentes(datos()).find((a) => a.id === agenteId);
    if (!ag) throw new Error('That agent does not exist.');
    const archivo = G.buscarComando(ag.comando, pathTexto);
    if (!archivo) throw new Error(`${ag.nombre}: "${ag.comando}" is not installed or not in the PATH.`);
    const aj = A.leerAjustes(datos());
    const carpeta = carpetaValida(cwd) ? cwd : carpetaValida(aj.carpeta) ? aj.carpeta : os.homedir();
    const args = ag.args.map((x) => G.expandir(x));
    const env = entornoPara(process.env, pathTexto, NOMBRE_APP);
    // Profile: its own config folder through the agent's "perfilEnv" variable (the page only sends the profile id).
    let perfilUsado = null, primeraVez = false, retomado = !!retomar;
    if (typeof perfil === 'string' && perfil) {
      perfilUsado = PF.leerPerfiles(datos(), G.leerAgentes(datos())).find((p) => p.id === perfil && p.agente === ag.id);
      if (!perfilUsado) throw new Error('That profile does not exist anymore. Pick another one in Settings › Profiles.');
      Object.assign(env, PF.entornoPerfil(datos(), perfilUsado, ag));
      primeraVez = PF.primerUso(datos(), perfilUsado);
    }
    const idConsola = Number.isInteger(consolaId) && consolaId > 0 ? consolaId : 0;
    if (idConsola && servidorHooks) {
      env.PADDOCK_CONSOLA_ID = String(idConsola); env.PADDOCK_SOCKET = servidorHooks.ruta;
      env.PADDOCK_EXE = process.execPath; env.PATH = BIN + path.delimiter + env.PATH; // the `paddock` command
    }
    // Orchestrator: Claude Code gets the briefing as an appended system prompt; other agents get it typed by the page.
    // Memory (if turned on) goes the same way, never into a plain shell and not when resuming (the conversation already had it).
    let briefing = '';
    const extra = [];
    if (orq && typeof orq === 'object' && idConsola) extra.push(promptOrquestador({ nombre: orq.nombre, conectadas: orq.conectadas }));
    if (!retomar) { const m = textoMemoria(aj, carpeta, typeof memoria === 'boolean' ? memoria : null); if (m) extra.push(m); }
    if (extra.length && ag.id !== 'shell') { const texto = extra.join('\n\n'); if (ag.estado === 'hooks-claude') args.push('--append-system-prompt', texto); else briefing = texto; }
    // Claude Code: the app's own hooks via --settings (added to the user's; their config is not touched).
    if (ag.estado === 'hooks-claude' && archivoHooks && idConsola) args.push('--settings', archivoHooks);
    // Resume: the "resume" arguments from agentes.json, with {id} replaced by the session id (validated).
    if (retomar && ag.resume && ag.resume.length) {
      const conId = ag.resume.some((x) => x.includes('{id}'));
      let id = typeof retomar === 'string' && ID_SESION.test(retomar) ? retomar : '';
      // Claude Code: only resume a conversation that exists (a console closed at the trust prompt left an id with nothing behind it).
      if (id && ag.estado === 'hooks-claude' && !sesionResumible(id, carpeta, perfilUsado)) id = '';
      if (!conId || id) args.push(...ag.resume.map((x) => x.replace('{id}', id)));
      else if (conId) retomado = false;
    }
    // A new worktree console: the repo's setup command (Settings of that repo, confirmed natively when saved) runs first, visibly,
    // then the agent replaces the shell. The command comes from the settings, never from the page (it only says "first start").
    let lanzar = { archivo, args };
    if (preparar === true && !retomar && process.platform !== 'win32') {
      const cmd = await WT.preparacionDe(carpeta, aj.worktrees, { env: { ...process.env, PATH: pathTexto } });
      if (cmd) { env.PADDOCK_PREPARAR = cmd; lanzar = { archivo: '/bin/sh', args: ['-c', 'printf "\\033[2m$ %s\\033[0m\\n" "$PADDOCK_PREPARAR"; eval "$PADDOCK_PREPARAR" || printf "\\033[31mSetup command failed.\\033[0m\\n"; unset PADDOCK_PREPARAR; exec "$0" "$@"', archivo, ...args] }; }
    }
    const r = gestor.crear({ archivo: lanzar.archivo, args: lanzar.args, cwd: carpeta, cols, rows, env });
    try { A.sumarReciente(datos(), carpeta); } catch {} // a settings write error must not leave a running pty without an id
    return { ...r, cwd: carpeta, agenteId: ag.id, briefing, retomado, perfil: perfilUsado ? perfilUsado.id : '', primeraVez };
  });
  escuchar('pty:escribir', (id, d) => { if (Number.isInteger(id) && typeof d === 'string' && d.length < 1e6) gestor.escribir(id, d); });
  escuchar('pty:dibujado', (id, n) => { if (Number.isInteger(id) && Number.isInteger(n)) gestor.dibujado(id, n); });
  escuchar('pty:tamano', (id, c, f) => { if (Number.isInteger(id)) gestor.tamano(id, c, f); });
  escuchar('pty:cerrar', (id) => { if (Number.isInteger(id)) gestor.cerrar(id); });
  // Pause all / Resume all: only ids of consoles this process started (gestor ignores any other id). → the ids that changed.
  manejar('pty:congelar', (ids, si) => (Array.isArray(ids) ? ids.filter(Number.isInteger).slice(0, 64).filter((id) => (si === true ? gestor.congelar(id) : gestor.descongelar(id))) : []));
  escuchar('paddock:respuesta', (id, r) => { if (Number.isInteger(id)) puente.responder(id, r); });
  // Handoff: temporary summary file (only paths issued here can be used).
  manejar('traspaso:archivo', () => traspasos.nuevo());
  manejar('traspaso:existe', (r) => traspasos.existe(r));
  manejar('traspaso:leer', (r) => { const t = traspasos.leer(r); traspasos.borrar(r); return t; });
  escuchar('traspaso:borrar', (r) => traspasos.borrar(r));
  // Loop goal: a shell command in the console's folder; the first time each command runs, the user confirms it natively.
  manejar('objetivo:correr', async (cwd, comando) => {
    if (!carpetaValida(cwd)) return { codigo: -1, salida: 'The console folder no longer exists.' };
    if (typeof comando !== 'string' || !comando.trim() || comando.length > 1000) return { codigo: -1, salida: 'Invalid command.' };
    const clave = `${cwd}\0${comando}`;
    if (!PADDOCK_PRUEBA && !objetivosAprobados.has(clave)) {
      const r = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Run', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Loop goal',
        message: 'Run this loop goal command?', detail: `${comando}\n\nFolder: ${cwd}\n\nIt runs after every round of the loop, and the loop ends when it exits with code 0.` });
      if (r.response !== 0) return { codigo: -3, salida: 'Cancelled by the user.' };
      objetivosAprobados.add(clave);
    }
    return correrObjetivo({ cwd, comando, env: entornoPara(process.env, pathTexto, NOMBRE_APP) });
  });
  // Outside sessions: the page asks for the list and clicks a card (by session id; the window address never comes from the page).
  manejar('apps:lista', () => appsMain.lista());
  manejar('apps:ir', (id) => appsMain.ir(String(id)));
  manejar('apps:minimizar', async (id) => { const r = await appsMain.minimizar(String(id)); externas.tick({ forzar: true }).catch(() => {}); return r; });
  // Right-click on a dock icon › "Show on the board": the command saved for an auto app comes from its own running process (read here, not
  // sent by the page), so it needs no confirmation.
  manejar('apps:tablero', (id, on) => {
    const antes = A.leerAjustes(datos());
    const r = AP.marcarBloque(antes.apps, String(id), on === true, appsMain.lista());
    if (!Array.isArray(r)) return { ok: false, error: r.error };
    const a = A.guardarAjustes(datos(), { apps: r });
    appsCache = { t: 0, v: null }; appsMain.tick().catch(() => {}); externas.tick({ forzar: true }).catch(() => {});
    return { ok: true, ajustes: a };
  });
  // The user edits the dock from the dock: installed apps (read here; the page only sends the .desktop id), their own command (native
  // confirmation, like Settings), a website, remove and move. Every change is saved in ajustes.json `apps` and the dock repaints.
  let instaladasCache = { t: 0, v: [] };
  const instaladas = () => { if (Date.now() - instaladasCache.t > 30000) instaladasCache = { t: Date.now(), v: CAT.listarInstaladas() }; return instaladasCache.v; };
  const guardarApps = (r) => {
    if (!Array.isArray(r)) return { ok: false, error: (r && r.error) || 'Could not change the dock.' };
    const a = A.guardarAjustes(datos(), { apps: r });
    appsCache = { t: 0, v: null }; appsMain.tick().catch(() => {}); externas.tick({ forzar: true }).catch(() => {});
    return { ok: true, ajustes: a };
  };
  // Board widgets (System, Network): whole-computer numbers, asked every 2 s only while such a widget is on screen.
  const medirSistema = SIS.crearSistema();
  manejar('sistema:medir', () => medirSistema());
  manejar('apps:instaladas', () => instaladas().map(({ id, nombre }) => ({ id, nombre })));
  manejar('apps:iconoInstalada', (id) => { const x = instaladas().find((i) => i.id === String(id)); if (!x) return null; try { return IA.iconoDeApp({ id: x.id, clases: [x.clase], abrir: x.abrir }); } catch { return null; } });
  manejar('apps:agregar', (id, bloque) => { const x = instaladas().find((i) => i.id === String(id)); return guardarApps(CAT.agregarInstalada(A.leerAjustes(datos()).apps, x, { bloque: bloque === true })); });
  manejar('apps:agregarPropia', async (op) => {
    const o = op && typeof op === 'object' ? op : {};
    const r = CAT.agregarPropia(A.leerAjustes(datos()).apps, { nombre: String(o.nombre || ''), comando: o.comando ? String(o.comando) : '', url: o.url ? String(o.url) : '' });
    if (r.error) return { ok: false, error: r.error };
    if (r.comando && !PADDOCK_PRUEBA) {
      const d = await dialog.showMessageBox(ventana, { type: 'question', buttons: ['Allow', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Dock', message: 'Run this command when you click the new icon?', detail: r.comando, noLink: true });
      if (d.response !== 0) return { ok: false, cancelado: true, error: 'Cancelled.' };
    }
    return guardarApps(r.lista);
  });
  const quitadas = [];   // [{ app, indice }]: icons removed from the dock (newest last, up to 10), each one's notice can bring it back
  manejar('apps:quitar', (id) => {
    const antes = A.leerAjustes(datos()).apps, i = antes.findIndex((a) => a.id === String(id));
    const r = guardarApps(CAT.quitarApp(antes, String(id)));
    if (r.ok && i >= 0) { for (let k = quitadas.length - 1; k >= 0; k--) if (quitadas[k].app.id === antes[i].id) quitadas.splice(k, 1); quitadas.push({ app: antes[i], indice: i }); if (quitadas.length > 10) quitadas.shift(); }
    return r;
  });
  manejar('apps:deshacerQuitar', (id) => {
    const k = id == null || id === '' ? quitadas.length - 1 : quitadas.findIndex((q) => q.app.id === String(id));
    if (k < 0) return { ok: false, error: 'Nothing to undo.' };
    const [q] = quitadas.splice(k, 1);
    return guardarApps(CAT.restaurarApp(A.leerAjustes(datos()).apps, q.app, q.indice));
  });
  manejar('apps:mover', (id, dir) => guardarApps(CAT.moverApp(A.leerAjustes(datos()).apps, String(id), Number(dir) < 0 ? -1 : 1)));
  // The real icon of an app as a data URL (null: the page draws a monogram). Cached per app; the page asks once per app.
  const iconosApps = new Map();
  manejar('apps:icono', (id) => {
    const pedido = String(id).replace(/^ap-/, '');   // a board block asks with its card id
    let a = A.leerAjustes(datos()).apps.find((x) => x.id === pedido);
    if (!a) { const e = appsMain.lista().find((x) => x.auto && x.id === String(id)); if (e) { let exe = ''; try { if (Number.isInteger(e.pid) && e.pid > 1) exe = fs.readlinkSync(`/proc/${e.pid}/exe`); } catch {} a = { id: e.id, clases: [e.clase], auto: true, exe }; } }   // automatic entry: icon by window class
    if (!a) return null;
    const k = `${a.id}|${(a.clases || []).join(',')}|${a.abrir || ''}|${a.proceso || ''}|${a.icono || ''}|${a.exe || ''}`;
    if (!iconosApps.has(k)) { let u = null; try { u = IA.iconoDeApp(a); } catch {} if (iconosApps.size >= 80) iconosApps.delete(iconosApps.keys().next().value); iconosApps.set(k, u); }   // capped: one entry per window class seen
    return iconosApps.get(k);
  });
  // "Now playing" card (MPRIS through playerctl): state, previous / play-pause / next and the cover art as a data URL.
  manejar('musica:estado', () => musica.estado());
  manejar('musica:accion', (id, que) => musica.accion(String(id), String(que)));
  manejar('musica:tapa', (url) => musica.tapa(String(url)));
  manejar('externas:lista', () => externas.lista());
  manejar('externas:vista', (id) => externas.vistaDe(String(id)));
  // Pit wall: what you asked and what the agent answered, one sentence each (Claude Haiku through the user's `claude`).
  manejar('resumen:pedir', (d) => resumenes.pedir({ titulo: String((d && d.titulo) || ''), pedidos: Array.isArray(d && d.pedidos) ? d.pedidos.map(String).slice(-3) : [], respuesta: String((d && d.respuesta) || '') }));
  // A board block of an app (ap-<app id>): brought like a dock click (out of a scratchpad, focused, never maximized).
  manejar('externas:ir', async (id) => {
    if (typeof id === 'string' && id.startsWith('ap-')) { const r = await appsMain.ir(id.slice(3)); externas.tick({ forzar: true }).catch(() => {}); return r; }
    return manejadorExternas.saltarPorId(id);
  });
  // Live picture of an app block's window (the id is the card id; the window id comes from the main process's own list).
  manejar('externas:miniatura', (id) => {
    const x = typeof id === 'string' && id.startsWith('ap-') ? externas.porId(id) : null;
    return x && x.ventana && hypr.disponible && (!hypr.nombre || hypr.nombre === 'hyprland') ? AP.capturarVentana(x.ventana.stableId) : null;
  });
  manejar('externas:volver', () => (hypr.disponible ? zoom.volver().then(() => ({ ok: true }), (e) => ({ ok: false, error: String(e && e.message || e) })) : { ok: false, error: sinEscritorio(hypr, 'Going back') }));
// Orders for outside sessions (through paddock-run), "can this conversation be resumed?", and opening an agent in an external terminal.
  manejar('externas:cerrar', (id) => manejadorExternas.cerrarPorId(id));
  manejar('externas:enviar', (id, texto, tipo) => externas.enviarOrden(String(id), texto, tipo === 'keys' ? 'keys' : 'text'));
  manejar('sesion:resumible', (id, cwd) => typeof id === 'string' && ID_SESION.test(id) && sesionResumible(id, carpetaValida(cwd) ? cwd : '', null));
  manejar('agentes:abrir-fuera', async (agenteId, cwd, memoria) => {
    const ag = G.leerAgentes(datos()).find((a) => a.id === agenteId);
    if (!ag) return { ok: false, motivo: 'error', error: 'That agent does not exist.' };
    const aj = A.leerAjustes(datos());
    const archivo = G.buscarComando(ag.comando, pathTexto);
    if (!archivo) return { ok: false, motivo: 'error', error: `${ag.nombre}: "${ag.comando}" is not installed or not in the PATH.` };
    const carpeta = carpetaValida(cwd) ? cwd : carpetaValida(aj.carpeta) ? aj.carpeta : os.homedir();
    // a plain shell is a Shell card: no paddock-run in front of it
    const args = ag.args.map((x) => G.expandir(x));
    const mem = ag.estado === 'hooks-claude' ? textoMemoria(aj, carpeta, typeof memoria === 'boolean' ? memoria : null) : '';   // outside, only Claude Code can take it (as a system prompt)
    if (mem) args.push('--append-system-prompt', mem);
    const r = await abrirFuera({ hypr: hyprDirecto, terminal: aj.terminal, espacio: aj.espacioAgentes, carpeta, comando: archivo, args,
      paddockRun: ag.id === 'shell' ? null : path.join(BIN, 'paddock-run'), lista: externas.lista(), buscar: (c) => G.buscarComando(c, pathTexto) });
    // The new Claude opens in the background (the terminal is launched with `silent`: nothing takes the focus). Look for it soon and often so
    // its card (a pending one first, from the paddock-run socket) shows up right away.
    if (r.ok) { try { A.sumarReciente(datos(), carpeta); } catch {} for (const ms of [250, 700, 1400, 2500, 4500, 8000]) setTimeout(() => externas.tick({ forzar: true }).catch(() => {}), ms); }
    return r.ok ? { ok: true, ws: r.ws } : { ok: false, motivo: r.motivo, error: r.error };
  });
  manejar('tablero:leer', () => T.leerTablero(datos()));
  // A failed write (disk full, no permission) is said once every few minutes: otherwise the next start would quietly show an old board.
  let avisoGuardar = 0;
  escuchar('tablero:guardar', (t) => {
    try { T.guardarTablero(datos(), t); } catch (e) {
      console.error('board save failed:', e);
      if (Date.now() - avisoGuardar < 5 * 60e3 || !ventana) return;
      avisoGuardar = Date.now();
      dialog.showMessageBox(ventana, { type: 'warning', buttons: ['OK'], title: NOMBRE_VISIBLE, message: 'The board could not be saved.', detail: String((e && e.message) || e).slice(0, 300) }).catch(() => {});
    }
  });
  manejar('presets:leer', () => P.leerPresets(datos()));
  manejar('presets:guardar', (lista) => P.guardarPresets(datos(), lista));
  // Bring Paddock's own window to the front even when it sits on another Hyprland workspace (focus() alone does not switch workspaces there).
  async function traerVentana() {
    if (!hyprDirecto.disponible) return;
    try {
      const w = JSON.parse((await hyprDirecto.run(['clients', '-j'])) || '[]').find((c) => String(c.class || '').toLowerCase() === NOMBRE_APP.toLowerCase());
      if (w && /^0x[0-9a-f]+$/.test(String(w.address))) await hyprDirecto.run(['dispatch', `hl.dsp.focus({ window = "address:${w.address}" })`]);
    } catch {}
  }
  escuchar('aviso:mostrar', (titulo, texto, id) => {
    if (!A.leerAjustes(datos()).notificaciones || !Notification.isSupported()) return;
    if (!ventana || ventana.isFocused()) return;
    try {
      const n = new Notification({ title: String(titulo).slice(0, 80), body: String(texto).slice(0, 200), silent: false });
      // A click shows Paddock on the card that asked (its permission buttons are there); without an id, the next one that needs you.
      const cual = typeof id === 'string' && id.length < 200 ? id : '';
      n.on('click', () => { if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); traerVentana(); enviar('saltar:necesita', cual); } });
      n.show();
    } catch {}
  });
  manejar('portapapeles:leer', () => clipboard.readText());
  escuchar('portapapeles:escribir', (t) => { if (typeof t === 'string' && t.length < 1e7) clipboard.writeText(t); });
  escuchar('ventana:accion', (accion) => {
    if (!ventana) return;
    if (accion === 'minimizar') ventana.minimize();
    else if (accion === 'maximizar') ventana.isMaximized() ? ventana.unmaximize() : ventana.maximize();
    else if (accion === 'cerrar') ventana.close();
  });
  manejar('ventana:estado', () => ({ maximizada: !!ventana && ventana.isMaximized() }));
}

// On Mac a menu is needed for copy/paste and quit; on Linux and Windows the window has no menu.
function menu() {
  if (process.platform !== 'darwin') { Menu.setApplicationMenu(null); return; }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { role: 'editMenu' },
    { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'zoom' }, { role: 'togglefullscreen' }] },
  ]));
}

if (!PADDOCK_PRUEBA && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); } });
  app.whenReady().then(async () => {
    // First run (no saved dock yet): keep only the suggested apps that are installed here; none installed = an empty dock.
    try {
      const crudo = A.leerJson(path.join(app.getPath('userData'), 'ajustes.json'));
      if (!crudo || !Array.isArray(crudo.apps)) A.guardarAjustes(app.getPath('userData'), { apps: AP.defectoApps().filter((x) => { try { return appsMain.instalada(x); } catch { return false; } }) });
    } catch {}
    barrerTemporales();
    // No browser permissions (camera, notifications, etc.): the app does not use them.
    const { session } = require('electron');
    // The only exception: the microphone (audio only) for dictation, and only for the app's own page.
    const soloMicrofono = (permiso, detalles) => permiso === 'media' && Array.isArray(detalles && detalles.mediaTypes) && detalles.mediaTypes.length > 0 && detalles.mediaTypes.every((t) => t === 'audio');
    session.defaultSession.on('will-download', (ev) => ev.preventDefault());   // the page never downloads anything
    session.defaultSession.setPermissionRequestHandler((_wc, permiso, ok, detalles) => ok(soloMicrofono(permiso, detalles) && String(detalles.requestingUrl || '').startsWith('file://')));
    session.defaultSession.setPermissionCheckHandler((_wc, permiso, _origen, detalles) => permiso === 'media' && detalles.mediaType === 'audio');
    // Preview cards: their own in-memory session with no permissions at all; every guest page is locked to this machine.
    VISTA.blindarSesion(session.fromPartition(VISTA.PARTICION), { archivos: archivosVista, esquema: VA.ESQUEMA });
    const fueraVista = (u) => { if (PADDOCK_PRUEBA) (global.__vistaFuera ||= []).push(u); else shell.openExternal(u); };   // the tests never open a browser
    app.on('web-contents-created', (_ev, wc) => { if (wc.getType() === 'webview') { VISTA.blindarInvitado(wc, fueraVista, Date.now, archivosVista.mismaCarpeta); archivosVista.seguir(wc); } });
    menu();
    registrarIpc();
    await iniciarHooks();
    await Promise.race([pathDeLogin(), new Promise((ok) => setTimeout(ok, 1500))]);
    crearVentana();
    mirar();
    externas.iniciar(); appsMain.iniciar();
    // Notion: sync at start and every 30 min, only when it is the chosen second brain and a secret is stored.
    const notionAuto = () => { const aj = A.leerAjustes(datos()); if (aj.fuenteNotas === 'notion' && claveNotion.existe() && !PADDOCK_PRUEBA) sincronizarNotion().catch(() => {}); };
    setTimeout(notionAuto, 8000); setInterval(notionAuto, 30 * 60 * 1000).unref();
    app.on('activate', async () => {
      if (ventana) return;
      // macOS: closing the last window stopped the poller and the hooks server; bring them back with the new window
      if (!servidorHooks) await iniciarHooks();
      externas.iniciar(); appsMain.iniciar(); mirar();
      crearVentana();
    });
  });
  app.on('window-all-closed', () => { externas.parar(); appsMain.parar(); gestor.cerrarTodas(); dejarDeMirar(); if (vigiaCoord) { vigiaCoord.parar(); vigiaCoord = null; } if (servidorHooks) { servidorHooks.cerrar(); servidorHooks = null; } if (process.platform !== 'darwin' || PADDOCK_PRUEBA) app.quit(); });
  let saliendo = false;
  app.on('before-quit', (ev) => {
    // Quit is held ~300 ms so consoles that ignored SIGHUP get SIGKILL before the process goes away (the timer in pty.cerrar would not run).
    if (!saliendo && gestor.vivas() > 0) { saliendo = true; ev.preventDefault(); gestor.matarAlSalir(300, () => app.quit()); return; }
    gestor.descongelarTodas(); gestor.cerrarTodas(); traspasos.borrarTodo(); exportador.borrarTodo(); motorLocal.parar(); modeloLocal.cancelar(); archivosVista.cerrar(); });
}

module.exports = { ponerHypr: (h) => { hyprActual = h; }, ponerMusica: (m) => { musica = m; }, externas, zoom, apps: appsMain };
