// Automatic groups: sessions on the same project group by themselves; manual teams and the user's "ungroup" are respected.
import test from 'node:test';
import assert from 'node:assert';
import { planAutoGrupos, nombreProyecto, cadena } from '../renderer/js/autogrupos-core.js';

const m = (key, proyecto, equipo = null) => ({ key, proyecto, equipo });

test('two sessions on one project make a new automatic team; one alone does not', () => {
  const r = planAutoGrupos({ miembros: [m('x:a', '/p/acme'), m('x:b', '/p/acme'), m('c:1', '/p/otro')] });
  assert.deepStrictEqual(r.crear, [{ proyecto: '/p/acme', keys: ['x:a', 'x:b'] }]);
  assert.deepStrictEqual(r.asignar, []); assert.deepStrictEqual(r.soltar, []);
});

test('a third session joins the existing automatic team', () => {
  const equipos = [{ id: 7, auto: true, proyecto: '/p/acme' }];
  const r = planAutoGrupos({ miembros: [m('x:a', '/p/acme', 7), m('x:b', '/p/acme', 7), m('c:3', '/p/acme')], equipos });
  assert.deepStrictEqual(r.crear, []);
  assert.deepStrictEqual(r.asignar, [{ equipo: 7, keys: ['c:3'] }]);
});

test('manual teams, vetoed projects and members taken out are left alone', () => {
  const equipos = [{ id: 2, nombre: 'Mine' }];
  assert.deepStrictEqual(planAutoGrupos({ miembros: [m('x:a', '/p', 2), m('x:b', '/p', 2)], equipos }).crear, []);
  assert.deepStrictEqual(planAutoGrupos({ miembros: [m('x:a', '/p', 2), m('x:b', '/p')], equipos }).crear, []);   // only one free
  assert.deepStrictEqual(planAutoGrupos({ miembros: [m('x:a', '/p'), m('x:b', '/p')], vetados: ['/p'] }).crear, []);
  assert.deepStrictEqual(planAutoGrupos({ miembros: [m('x:a', '/p'), m('x:b', '/p')], sueltos: ['x:b'] }).crear, []);
});

test('an automatic team with one member left comes apart; a member on another project leaves it', () => {
  const equipos = [{ id: 7, auto: true, proyecto: '/p' }];
  assert.deepStrictEqual(planAutoGrupos({ miembros: [m('x:a', '/p', 7)], equipos }).soltar, [{ equipo: 7, keys: ['x:a'], disolver: true }]);
  const r = planAutoGrupos({ miembros: [m('x:a', '/p', 7), m('x:b', '/p', 7), m('x:c', '/q', 7)], equipos });
  assert.deepStrictEqual(r.soltar, [{ equipo: 7, keys: ['x:c'], disolver: false }]);
});

test('project names and the chain of lines', () => {
  assert.strictEqual(nombreProyecto('/srv/code/acme/'), 'acme');
  const caja = (x) => ({ x, y: 0, w: 100, h: 100 });
  assert.deepStrictEqual(cadena([{ key: 'b', caja: caja(500) }, { key: 'a', caja: caja(0) }, { key: 'c', caja: caja(900) }]), [['a', 'b'], ['b', 'c']]);
  assert.deepStrictEqual(cadena([{ key: 'a', caja: caja(0) }]), []);
});

import { juntar, archivosEnComun, urlsEnVista } from '../renderer/js/autogrupos-core.js';
import { lugarLibre } from '../renderer/js/geometria.js';
import { urlsLocales } from '../renderer/js/vista-core.js';
import { solapan } from '../renderer/js/geometria.js';

test('gathering: a far member moves next to the team without overlapping; a near one stays', () => {
  const f = { x: 1000, y: 0, w: 500, h: 300 };
  const lejos = { key: 'x:b', caja: { x: -2000, y: 900, w: 500, h: 300 } }, cerca = { key: 'x:c', caja: { x: 1550, y: 0, w: 500, h: 300 } };
  const r = juntar({ fijos: [f], moviles: [lejos, cerca], ocupadas: [], libre: (o, t, c) => lugarLibre(o, t, c, { reservada: null }) });
  assert.strictEqual(r.length, 1); assert.strictEqual(r[0].key, 'x:b');
  const nueva = { x: r[0].x, y: r[0].y, w: 500, h: 300 };
  assert.ok(!solapan(nueva, f) && !solapan(nueva, cerca.caja));
  assert.ok(Math.hypot(nueva.x - f.x, nueva.y - f.y) < 900);
  assert.deepStrictEqual(juntar({ fijos: [], moviles: [lejos], libre: lugarLibre }), []);
});

test('same file: only files both sessions edited recently', () => {
  const now = 100 * 60 * 1000;
  const a = [['/r/src/app.js', now - 1000], ['/r/old.js', now - 60 * 60 * 1000], ['/r/x.css', now]];
  const b = [['/r/src/app.js', now - 5000], ['/r/old.js', now], ['/r/y.css', now]];
  assert.deepStrictEqual(archivosEnComun(a, b, now), ['app.js']);
  assert.deepStrictEqual(archivosEnComun(undefined, b, now), []);
});

test('local pages in a session view: assistant text only, no repeats', () => {
  const v = { entradas: [{ k: 'u', t: 'open http://localhost:1/' }, { k: 'a', t: 'Running at http://localhost:5173/' }, { k: 'h', t: 'Bash(npm run dev)' }, { k: 'a', t: 'again http://localhost:5173/' }] };
  assert.deepStrictEqual(urlsEnVista(v, urlsLocales), ['http://localhost:5173/']);
  assert.deepStrictEqual(urlsEnVista(null, urlsLocales), []);
});
