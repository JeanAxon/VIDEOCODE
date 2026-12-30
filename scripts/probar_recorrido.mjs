// npm run probar:recorrido — la cámara del plano secuencia: pasa por sus claves, no salta, no frena de más y no baja del suelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { recorrer, encuadreDe, posicionDe } from '../libreria/piezas3d/recorrido.js';

const lejos = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const claves = [{ t: 0, pos: [-1.9, .2, 3], mira: [-1, 1.4, 6] }, { t: 3, mira: [-1, 1.3, 1], d: 1.8, az: 10, el: 5, fov: 46 }, { t: 6, queda: 1, pos: [0, 1.5, 0], mira: [-1, 1, 0], fov: 58 }, { t: 10, mira: [0, 1, 0], d: 12, az: 80, el: 60, fov: 40 }];
const camara = (u) => posicionDe(recorrer(u, claves));
test('llega a cada clave a su hora', () => { for (const c of claves) assert.ok(lejos(camara(c.t), posicionDe(encuadreDe(c))) < 1e-6); });
test('ni un salto, y la velocidad cambia poco a poco', () => {
  let v0 = null; for (let i = 1; i <= 600; i += 1) { const v = camara(i / 60).map((q, k) => (q - camara((i - 1) / 60)[k]) * 60); if (v0) assert.ok(lejos(v, v0) < .9, `tirón en ${(i / 60).toFixed(2)} s: ${lejos(v, v0).toFixed(2)}`); v0 = v; }
});
test('no frena al pasar por una clave intermedia y sí donde espera', () => {
  const vel = (u) => lejos(camara(u + .01), camara(u - .01)) / .02; assert.ok(vel(3) > .4, `${vel(3)}`); assert.ok(vel(6.5) < 1e-6);
});
test('gira por el lado corto, y vuelta: 1 da un giro entero', () => {
  const a = { t: 0, mira: [0, 1, 0], d: 2, az: 170 }, b = { t: 1, mira: [0, 1, 0], d: 2, az: -170 };
  assert.ok(Math.abs(recorrer(.5, [a, b]).az - 180) < 1e-6); assert.ok(Math.abs(recorrer(1, [a, { ...b, vuelta: 1 }]).az - 550) < 1e-6);
});
test('un contrapicado extremo no atraviesa el suelo', () => { for (let el = -80; el <= 0; el += 2) assert.ok(posicionDe({ mira: [0, 1.2, 0], d: 5, az: 0, el })[1] >= .12); });
test('claves desordenadas: se dice cuál', () => assert.throws(() => recorrer(1, [{ t: 2, mira: [0, 0, 0], d: 1 }, { t: 1, mira: [0, 0, 0], d: 1 }]), /1 s/));
