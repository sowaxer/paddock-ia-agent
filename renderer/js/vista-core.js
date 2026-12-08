// Preview cards, the pure part (the tests import this file): which addresses a preview may show and how a local URL is found
// in a console's output. Same allow-list as main/vista.js (a test keeps both in step): http(s) to localhost, 127.0.0.1 or [::1].

const HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const MAX_URL = 2048;

// "http://localhost:5173/x" → the normalized URL; anything not local, with a user/password, or too long → ''.
export function urlLocal(u) {
  if (typeof u !== 'string' || !u || u.length > MAX_URL || /[\s\0]/.test(u)) return '';
  let x; try { x = new URL(u); } catch { return ''; }
  if (x.protocol !== 'http:' && x.protocol !== 'https:') return '';
  if (!HOSTS.has(x.hostname.toLowerCase()) || x.username || x.password) return '';
  return x.href;
}
export const esLocal = (u) => !!urlLocal(u);

// What a person types in the address field: "5173", ":5173", "5173/app", "localhost:3000/app" or a full URL → the local URL, or ''.
export function normalizarUrl(texto) {
  const t = String(texto ?? '').trim();
  const puerto = /^:?(\d{1,5})([/?#]\S*)?$/.exec(t);   // "5173" or "5173/app"
  if (puerto) { const n = Number(puerto[1]); return n >= 1 && n <= 65535 ? urlLocal(`http://localhost:${n}${puerto[2] || '/'}`) : ''; }
  if (/^(localhost|127\.0\.0\.1|\[::1\])([:/?#]|$)/i.test(t)) return urlLocal('http://' + t);
  return urlLocal(t);
}

// Terminal output → plain text (colors, cursor moves and OSC titles / hyperlinks removed).
export const sinAnsi = (s) => String(s ?? '')
  .replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, '')
  .replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '')
  .replace(/\x1b[()][A-Za-z0-9]/g, '')
  .replace(/\x1b[@-Z\\-_=>]/g, '');

// Local URLs printed in some plain text ("Local: http://localhost:5173/"), in order, without repeats.
// completas: skip a URL that touches the end of the text (the rest of it may still be on its way).
export function urlsLocales(texto, { completas = false } = {}) {
  const out = [], t = String(texto ?? '');
  for (const m of t.matchAll(/\bhttps?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?(?:[/?#][^\s"'<>`)\]}]*)?[.,;!?]*(?=[\s"'<>`)\]}]|$)/gi)) {
    if (completas && m.index + m[0].length >= t.length) continue;
    const u = urlLocal(m[0].replace(/[.,;:!?]+$/, ''));
    if (u && !out.includes(u)) out.push(u);
  }
  return out;
}

// Watches the output of one console for a local URL. Chunks can cut a URL in two, so a short tail of the previous chunk is kept.
// alimentar(chunk) → the newest local URL seen in this chunk (or '' when none).
export function crearDetector(cola = 160) {
  let resto = '';
  return {
    alimentar(chunk) {
      const t = resto + sinAnsi(chunk);
      resto = t.slice(-cola);
      if (!/localhost|127\.0\.0\.1|\[::1\]/i.test(t)) return '';
      const l = urlsLocales(t, { completas: true });
      return l.length ? l[l.length - 1] : '';
    },
  };
}
