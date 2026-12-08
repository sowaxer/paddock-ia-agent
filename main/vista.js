// Preview cards: a page served on THIS machine (a dev server) shown inside a board card through a <webview>.
// Only http(s) to localhost, 127.0.0.1 or [::1] (any port) is allowed. Everything else is refused or sent to the browser.
// The guest page gets its own in-memory session, no Node, no preload, sandbox, no permissions, no downloads, no popups.
// renderer/js/vista-core.js has the same allow-list for the page (a test keeps both in step).

const PARTICION = 'paddock-preview';   // no "persist:" prefix: cookies and storage live in memory and go away with the app
const HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const MAX_URL = 2048;

// "http://localhost:5173/x" → the normalized URL; anything not local, with a user/password, or too long → ''.
function urlLocal(u) {
  if (typeof u !== 'string' || !u || u.length > MAX_URL || /[\s\0]/.test(u)) return '';
  let x; try { x = new URL(u); } catch { return ''; }
  if (x.protocol !== 'http:' && x.protocol !== 'https:') return '';
  if (!HOSTS.has(x.hostname.toLowerCase()) || x.username || x.password) return '';
  return x.href;
}
const esLocal = (u) => !!urlLocal(u);
// What a person or an agent types: "5173", ":5173", "5173/app", "localhost:3000/app" or a full URL → the local URL, or '' when not allowed.
function normalizarUrl(texto) {
  const t = String(texto ?? '').trim();
  const puerto = /^:?(\d{1,5})([/?#]\S*)?$/.exec(t);   // "5173" or "5173/app"
  if (puerto) { const n = Number(puerto[1]); return n >= 1 && n <= 65535 ? urlLocal(`http://localhost:${n}${puerto[2] || '/'}`) : ''; }
  if (/^(localhost|127\.0\.0\.1|\[::1\])([:/?#]|$)/i.test(t)) return urlLocal('http://' + t);
  return urlLocal(t);
}

// Hardens one <webview> before it attaches (will-attach-webview on the app window): forced safe preferences, only a local
// src, only our partition. Returns false when the guest must not be created.
function blindarWebview(webPreferences, params) {
  for (const k of ['preload', 'preloadURL']) delete webPreferences[k];
  Object.assign(webPreferences, { nodeIntegration: false, nodeIntegrationInSubFrames: false, contextIsolation: true, sandbox: true, webSecurity: true,
    allowRunningInsecureContent: false, experimentalFeatures: false, plugins: false, webviewTag: false, partition: PARTICION });
  // Popups reach the guest's window-open handler (blindarInvitado), which always denies the new window: a local address loads in
  // the card, an outside one goes to the browser. Without this Chromium drops them silently (a target=_blank link does nothing).
  webPreferences.disablePopups = false;
  if (params) { delete params.preload; params.partition = PARTICION; }
  return esLocal(params && params.src);
}

// The session of the previews: deny every permission, never download, and cancel any top-level page load that is not local
// (a redirect to the internet, a link that slipped through). Sub-resources a dev page loads itself are not touched.
function blindarSesion(ses) {
  ses.setPermissionRequestHandler((_wc, _permiso, ok) => ok(false));
  ses.setPermissionCheckHandler(() => false);
  if (ses.setDevicePermissionHandler) ses.setDevicePermissionHandler(() => false);
  ses.on('will-download', (ev) => ev.preventDefault());
  ses.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (d, responder) => {
    responder({ cancel: d.resourceType === 'mainFrame' && !esLocal(d.url) });
  });
}

// The guest page itself: links and window.open to local pages stay in the card, the rest goes to the browser (http/https only).
// A page that keeps opening outside links cannot flood the browser: at most one every 2 s.
function blindarInvitado(wc, abrirFuera, ahora = Date.now) {
  let ultimo = 0;
  const fuera = (url) => {
    if (!/^https?:\/\//i.test(url) || esLocal(url) || ahora() - ultimo < 2000) return;
    ultimo = ahora(); abrirFuera(url);
  };
  wc.setWindowOpenHandler(({ url }) => {
    if (esLocal(url)) wc.loadURL(url).catch(() => {});
    else fuera(url);
    return { action: 'deny' };
  });
  const vigilar = (ev, url) => { if (!esLocal(url)) { ev.preventDefault(); fuera(url); } };
  wc.on('will-navigate', (ev, url) => vigilar(ev, ev.url || url));
  wc.on('will-redirect', (ev, url, _enSitio, principal) => { if (ev.isMainFrame ?? principal) vigilar(ev, ev.url || url); });
  wc.on('will-attach-webview', (ev) => ev.preventDefault());   // a preview never nests another webview
}

module.exports = { PARTICION, HOSTS, urlLocal, esLocal, normalizarUrl, blindarWebview, blindarSesion, blindarInvitado };
