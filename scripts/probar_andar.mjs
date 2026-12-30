// npm run probar:andar — nadie da un tirón al arrancar, caminar o detenerse: la cámara puede ir en sus ojos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { andar } from '../libreria/piezas3d/andar.js';
const p = { ficha: { pierna: [0.42, 0.42], tobillo: 0.08, cadera: 0.1, hombro: [0.17, 0.4], brazo: [0.27, 0.25], rBrazo: [0.05, 0.045, 0.04] }, alto: 0.9, grupo: { scale: { y: 1 } } };
for (const ritmo of ['paseo', 'normal', 'prisa']) test(`${ritmo}: se inclina al arrancar y al frenar sin tirones`, () => {
  const o = { de: [0, 0], a: [1, -4], por: [[0, -2]], ritmo, t0: 0.5, giro1: -Math.PI / 2 }, fin = andar(p, 0, o).fin;
  for (const [n, saca] of [['inclina', (m) => m.inclina], ['cabeceo', (m) => m.cabeza[0]]]) for (let t = 0; t < fin + 0.5; t += 1 / 30) {
    const [a, b, c] = [-1, 0, 1].map((k) => saca(andar(p, t + k / 30, o))), corto = (x) => Math.atan2(Math.sin(x), Math.cos(x)), tiron = Math.abs(corto(c - b) - corto(b - a)); // 360° es el mismo sitio
    assert.ok(tiron < 0.02, `${n} a los ${t.toFixed(2)} s (acaba a los ${fin.toFixed(2)}): ${tiron.toFixed(3)}`);
  }
});
