// Default agents.json and ajustes.json (main process).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const G = require('../main/agentes');
const A = require('../main/ajustes');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'paddock-test-'));

test('la primera vez crea agentes.json con Claude Code, Codex, Gemini y Shell', () => {
  const d = tmp();
  const l = G.leerAgentes(d);
  assert.deepStrictEqual(l.map((a) => a.id), ['claude', 'codex', 'gemini', 'shell']);
  assert.deepStrictEqual(l.map((a) => a.comando), ['claude', 'codex', 'gemini', '$SHELL']);
  for (const a of l) { assert.ok(a.nombre); assert.ok(Array.isArray(a.args)); }
  const enDisco = JSON.parse(fs.readFileSync(path.join(d, 'agentes.json'), 'utf8'));
  assert.strictEqual(enDisco.length, 4);
});

test('respeta lo que el usuario guardó y descarta lo inválido', () => {
  const d = tmp();
  const l = G.guardarAgentes(d, [
    { nombre: 'Aider', comando: 'aider', args: '--model sonnet  --yes', icono: 'cubo', color: '#30a46c' },
    { nombre: '', comando: 'x' },
    { nombre: 'Sin comando', comando: '' },
    { nombre: 'Aider', comando: 'aider2', icono: 'no-existe', color: 'rojo' },
    'basura',
  ]);
  assert.strictEqual(l.length, 2);
  assert.deepStrictEqual(l[0], { id: 'aider', nombre: 'Aider', comando: 'aider', args: ['--model', 'sonnet', '--yes'], estado: 'salida', icono: 'cubo', color: '#30A46C' });
  assert.strictEqual(l[1].id, 'aider-2'); // unique ids
  assert.ok(!('icono' in l[1]) && !('color' in l[1]));
  assert.deepStrictEqual(G.leerAgentes(d), l);
});

test('un agentes.json roto no tira la app: vuelve a los de fábrica', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'agentes.json'), '{ esto no es json');
  assert.strictEqual(G.leerAgentes(d).length, 4);
});

test('busca comandos en el PATH y expande $SHELL', () => {
  const p = G.armarPath(process.env.PATH);
  assert.ok(G.buscarComando('sh', p), 'sh debería estar');
  assert.strictEqual(G.buscarComando('comando-que-no-existe-paddock', p), null);
  assert.strictEqual(G.expandir('$SHELL', { SHELL: '/bin/zsh' }), '/bin/zsh');
  assert.strictEqual(G.expandir('${HOME}/x', { HOME: '/home/a' }), '/home/a/x');
});

test('ajustes por defecto, guardado y limpieza', () => {
  const d = tmp();
  assert.deepStrictEqual(A.leerAjustes(d), { ...A.DEFECTO, recientes: [] });
  A.guardarAjustes(d, { boveda: '/tmp/b', letra: 99, acento: '#f2555a', otra: 'cosa' });
  const a = A.leerAjustes(d);
  assert.strictEqual(a.boveda, '/tmp/b');
  assert.strictEqual(a.letra, 22); // with a cap
  assert.strictEqual(a.acento, '#F2555A');
  assert.ok(!('otra' in a));
  A.guardarAjustes(d, { acento: 'rojo' });
  assert.strictEqual(A.leerAjustes(d).acento, A.DEFECTO.acento);
  for (const c of ['/a', '/b', '/a', '/c']) A.sumarReciente(d, c);
  assert.deepStrictEqual(A.leerAjustes(d).recientes, ['/c', '/a', '/b']);
});

test('catálogo: Cursor, Aider, OpenCode y Goose se agregan una sola vez, con su color e ícono; un id desconocido no hace nada', () => {
  const d = tmp();
  assert.deepStrictEqual(G.CATALOGO.map((c) => c.id), ['cursor', 'aider', 'opencode', 'goose']);
  for (const c of G.CATALOGO) { assert.match(c.instalar, /^curl /); assert.match(c.web, /^https:\/\//); assert.ok(G.ICONOS.includes(c.icono)); }
  let l = G.agregarDelCatalogo(d, 'cursor');
  const cur = l.find((a) => a.id === 'cursor');
  assert.deepStrictEqual([cur.comando, cur.icono, cur.color, cur.estado], ['cursor-agent', 'cubo', '#E4E0DA', 'salida']);
  assert.ok(!('instalar' in cur) && !('web' in cur), 'only agent fields are saved');
  assert.strictEqual(G.agregarDelCatalogo(d, 'cursor').filter((a) => a.id === 'cursor').length, 1, 'twice = once');
  assert.strictEqual(G.agregarDelCatalogo(d, 'nada').length, l.length);
  // an agent the user already added by hand with the same command is not duplicated
  const d2 = tmp(); G.guardarAgentes(d2, [...G.leerAgentes(d2), { nombre: 'Mi Aider', comando: 'aider', args: [] }]);
  assert.strictEqual(G.agregarDelCatalogo(d2, 'aider').filter((a) => a.comando === 'aider').length, 1);
});

test('ajustes: widgets fijados en la barra izquierda (solo clases conocidas, sin repetir) y los perfiles los guardan', () => {
  const a = A.limpiar({ rielWidgets: ['agentes', 'reloj', 'agentes', 'nota', 'malo', 3], orden: ['nueva', 'w-reloj', 'w-temporizador', 'W-mal'] });
  assert.deepStrictEqual(a.rielWidgets, ['agentes', 'reloj']);
  assert.deepStrictEqual(a.orden, ['nueva', 'w-reloj', 'w-temporizador']);
  assert.deepStrictEqual(A.limpiar({}).rielWidgets, []);
  const p = A.limpiar({ pantallas: [{ nombre: 'Code', oculto: [], orden: [], posiciones: {}, rielWidgets: ['git', 'nada'] }, { nombre: 'Old', oculto: [] }] }).pantallas;
  assert.deepStrictEqual(p[0].rielWidgets, ['git']); assert.ok(!('rielWidgets' in p[1]), 'old profiles leave the toolbar as it is');
});
