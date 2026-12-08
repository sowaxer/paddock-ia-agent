// Text and sizes of the git chip (no DOM; the tests import this file).
export const MAX_ARCHIVOS_PANEL = 8;

// Git state (from the main process) → what the chip shows. null = not a repo = no chip.
export function datosChip(g) {
  if (!g) return null;
  const rama = g.rama || 'HEAD';
  const corta = rama.length > 16 ? rama.slice(0, 15) + '…' : rama;
  const lineas = g.mas > 0 || g.menos > 0;
  return { rama, corta, mas: g.mas || 0, menos: g.menos || 0, lineas, archivos: g.cambiados || 0, sinLineas: !lineas && g.cambiados > 0 };
}
// Split the changed files into those listed in the panel and the count left out.
export function archivosPanel(g, max = MAX_ARCHIVOS_PANEL) {
  const l = (g && g.archivos) || [];
  return { vistos: l.slice(0, max), resto: Math.max(0, l.length - max) };
}
