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
