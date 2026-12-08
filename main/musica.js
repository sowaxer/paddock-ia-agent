// "Now playing" card: any MPRIS player (Spotify, a browser, mpv…) through `playerctl`. Never runs a shell: execFile with fixed args.
// The page asks for the state while the card is on screen and sends previous / play-pause / next for a player it got from here.
const fs = require('fs');
const { execFile } = require('child_process');
const { fileURLToPath } = require('url');

const SEP = '\x1f';   // unit separator: titles can hold any printable character
const CAMPOS = ['playerInstance', 'playerName', 'status', 'title', 'artist', 'album', 'mpris:artUrl', 'mpris:length', 'position'];
const FORMATO = CAMPOS.map((c) => `{{${c}}}`).join(SEP);
const ACCIONES = new Set(['previous', 'play-pause', 'next']);
const MAX_TAPA = 2 * 1024 * 1024;
const TOPE_CACHE = 24;

const microASeg = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n / 1e6 : 0; };
const corto = (s, n) => String(s || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);

// One line per player → { id, nombre, estado, titulo, artista, album, tapa, largo, pos } (lengths in seconds).
function parsear(salida) {
  const out = [];
  for (const linea of String(salida || '').split('\n')) {
    if (!linea.includes(SEP)) continue;
    const p = linea.split(SEP);
    if (p.length < CAMPOS.length) continue;
    const [id, nombre, estado, titulo, artista, album, tapa, largo, pos] = p;
    if (!id) continue;
    out.push({ id: corto(id, 120), nombre: corto(nombre || id, 60), estado: ['Playing', 'Paused', 'Stopped'].includes(estado) ? estado : 'Stopped',
      titulo: corto(titulo, 300), artista: corto(artista, 300), album: corto(album, 300), tapa: corto(tapa, 2000), largo: microASeg(largo), pos: microASeg(pos) });
  }
  return out;
}
// The player to show: the first one playing, else the first paused one with a title, else the first one at all.
function elegir(lista) {
  return lista.find((x) => x.estado === 'Playing') || lista.find((x) => x.estado === 'Paused' && x.titulo) || lista[0] || null;
}
const nombreBonito = (n) => { const s = String(n || '').split('.')[0]; return s ? s[0].toUpperCase() + s.slice(1) : ''; };

function crearMusica({ ejecutar = execFile, traer = null, leerArchivo = fs.promises.readFile } = {}) {
  let conocidos = new Set(), tapas = new Set();
  const cache = new Map();   // art URL → data URL | null

  const correr = (args) => new Promise((ok) => ejecutar('playerctl', args, { timeout: 2500, maxBuffer: 256 * 1024 }, (err, so) => ok({ err, so: String(so || '') })));

  async function estado() {
    const { err, so } = await correr(['-a', 'metadata', '--format', FORMATO]);
    if (err && err.code === 'ENOENT') return { ok: false, falta: true };
    const lista = parsear(so);   // "No players found" exits with an error and no lines: that is just "nothing playing"
    conocidos = new Set(lista.map((x) => x.id)); tapas = new Set(lista.map((x) => x.tapa).filter(Boolean));
    const x = elegir(lista);
    return { ok: true, actual: x ? { ...x, app: nombreBonito(x.nombre) } : null, otros: lista.length };
  }

  async function accion(id, que) {
    id = String(id || ''); que = String(que || '');
    if (!ACCIONES.has(que)) return { ok: false, error: 'Unknown action.' };
    if (!conocidos.has(id)) return { ok: false, error: 'That player is gone.' };
    const { err } = await correr(['-p', id, que]);
    return err ? { ok: false, error: corto(err.message, 200) } : { ok: true };
  }

  // Cover art as a data URL (the page only shows data: images). http(s) and file:// images, 2 MB at most, cached.
  async function tapa(url) {
    url = String(url || '');
    if (!url || !tapas.has(url)) return null;   // only art a player reported: the page cannot make us read or fetch anything else
    if (cache.has(url)) return cache.get(url);
    let r = null;
    try {
      const u = new URL(url);
      if (u.protocol === 'file:') {
        const ruta = fileURLToPath(u);
        const tipo = /\.png$/i.test(ruta) ? 'image/png' : /\.jpe?g$/i.test(ruta) ? 'image/jpeg' : /\.webp$/i.test(ruta) ? 'image/webp' : '';
        if (tipo) { const b = await leerArchivo(ruta); if (b.length <= MAX_TAPA) r = `data:${tipo};base64,${b.toString('base64')}`; }
      } else if ((u.protocol === 'https:' || u.protocol === 'http:') && traer) {
        const res = await traer(url, { signal: AbortSignal.timeout(6000) });
        const tipo = String(res.headers.get('content-type') || '').split(';')[0].trim();
        if (res.ok && /^image\/(png|jpeg|webp|gif)$/.test(tipo)) {
          const b = Buffer.from(await res.arrayBuffer());
          if (b.length <= MAX_TAPA) r = `data:${tipo};base64,${b.toString('base64')}`;
        }
      }
    } catch { r = null; }
    if (cache.size >= TOPE_CACHE) cache.delete(cache.keys().next().value);
    cache.set(url, r);
    return r;
  }

  return { estado, accion, tapa };
}

module.exports = { crearMusica, parsear, elegir, FORMATO, SEP };
