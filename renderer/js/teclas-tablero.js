// Plain keys on the board, like Hyprland without Super. No DOM here: `contexto(el)` reads where the keyboard is from a plain
// element-like object, and `resolver(e, ctx)` turns a key into an action (or null when the key is not ours). app.js runs the action.
//
// The keys only act when the BOARD has the keyboard: not in an xterm, input, textarea, select, editable text, a panel/dialog,
// and not with Ctrl / Alt / Meta held (those are other chords). Outside cards are read-only, so plain keys are free there.
export const FLECHAS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', h: 'left', l: 'right', k: 'up', j: 'down' };

// Where is the keyboard? `el` is document.activeElement (anything with closest()).
export function contexto(el, { dialogo = false } = {}) {
  const dentro = (sel) => !!(el && el.closest && el.closest(sel));
  return {
    dialogo: !!dialogo || dentro('.velo-dialogo, .dialogo'),
    enTerminal: dentro('.xterm'),
    escribiendo: !!(el && (el.isContentEditable || dentro('input, textarea, select, .flotante, .panel'))),
    enBoton: dentro('button, a, summary, [role=button], [role=switch], [role=option]'),
  };
}

// ctx = contexto(...) + { item: { tipo } | null (focused card), modoFoco: boolean }.
export function resolver(e, ctx) {
  if (!e || !ctx || e.ctrlKey || e.altKey || e.metaKey) return null;
  if (ctx.dialogo || ctx.enTerminal || ctx.escribiendo) return null;
  const k = e.key, l = typeof k === 'string' ? k.toLowerCase() : '';
  const item = ctx.item || null;
  if (ctx.enBoton && (k === 'Enter' || k === ' ' || k === 'Tab')) return null;   // let the button do its own thing
  const dir = FLECHAS[k] || (l.length === 1 ? FLECHAS[l] : undefined);
  if (dir) return { accion: e.shiftKey ? 'move' : 'focus', dir };
  const digito = /^Digit([1-9])$/.exec(e.code || '');
  if (digito && !e.shiftKey) return { accion: 'numero', n: Number(digito[1]) };
  if (k === 'Tab') return { accion: 'ciclo', delta: e.shiftKey ? -1 : 1 };
  if (k === 'Enter' && !e.shiftKey) return item ? { accion: item.tipo === 'externa' ? 'jump' : 'teclado' } : null;
  if (e.shiftKey && l === 'f') return { accion: 'agrandar' };
  if (e.shiftKey && l === 't') return { accion: 'shell' };                     // Shift+T: a plain shell right away (T opens the Terminal panel)                  // Shift+F keeps the old "enlarge" (F now means focus mode)
  if (e.shiftKey) return null;
  if (l === 'q') return { accion: 'close' };
  if (l === 'd') return { accion: 'expandir' };                               // like Super+D: card fills Paddock
  if (l === 'f') return { accion: 'achicar' };                                // back to the board
  if (l === 't') return { accion: 'panelTerminal' };                          // T: the Terminal panel (Shell, Claude Code, Codex, Gemini)
  if (l === 'a') return { accion: 'panelAgente' };                            // A: the Agent panel (added agents and the catalog)
  if (l === 'g') return { accion: 'panelGrupo' };                             // G: the Group panel (several terminals at once)
  if (l === 's') return { accion: 'ordenar' };                                // S: sort the cards of this space by state
  if (item && item.tipo === 'externa') {
    const m = { PageUp: 'pgup', PageDown: 'pgdn', Home: 'home', End: 'end' }[k];
    if (m) return { accion: 'scroll', como: m };
  }
  return null;
}

// Tab / Shift+Tab: the card after (or before) the focused one, wrapping around; with none focused, the first (or the last).
export function ciclo(items, actual, delta) {
  if (!items || !items.length) return null;
  const i = actual ? items.findIndex((x) => x.c === actual.c) : -1;
  if (i < 0) return delta < 0 ? items[items.length - 1] : items[0];
  return items[(i + delta + items.length) % items.length];
}
