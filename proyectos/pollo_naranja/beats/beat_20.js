// 20 · El plano del hambre: los trozos giran en la salsa, brillan y caen al plato. El que espera se ablanda.
import * as THREE from 'three';
import { crearPlatoLleno } from './beat_01.js';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearPlato, poner } from '../utileria/cocina.js';
import { crearVapor, enfocar } from '../utileria/estudio.js';
import { crearAguada, crearPalillos } from '../utileria/mesa.js';
import { crearRalladura } from '../utileria/naranja.js';
import { crearEstado, crearTrozo } from '../utileria/pollo.js';
import { azar, caer, mezclar, paso } from '../utileria/ruido3d.js';
import { crearAjoJengibre, crearChile, crearSalsaSarten, crearSarten } from '../utileria/sarten.js';

const N = 0.46, PUESTOS = [[0, 0, 3], [1.36, 0.1, 4], [0.62, 1.24, 5], [-0.74, 1.18, 6], [-1.38, -0.04, 4], [-0.66, -1.2, 5], [0.72, -1.18, 6]];
export default definirBeat('beat_20', ['salsa', 'brille', 'sirvelo', 'esperando', 'ablandar'], ({ g }, cuando) => {
  const { p, ver } = crearPlanos(g, 3), P0 = cuando('pasalo'), S = cuando('salsa'), B = cuando('brille'), V = cuando('sirvelo'), C1 = V - 0.06, I = cuando('si'), C2 = I - 0.08, D = cuando('dejas'), E = cuando('esperando'), A = cuando('ablandar');
  const todo = new THREE.Group(), sar = crearSarten(), aj = crearAjoJengibre(), ch = crearChile(), salsa = crearSalsaSarten(), hilos = crearRalladura(200, { plato: false, radio: 1.5, plano: true }), e = crearEstado('dorado'), vap = crearVapor(9, 0.16, { ancho: 3, desde: 1.2 }), destello = new THREE.PointLight('#fff4dd', 0, 9, 1.6); sar.rotation.y = -0.75; ch.g.position.y = 0.17; aj.g.position.y = 0.2; hilos.g.position.y = N + 0.02;
  const trozos = PUESTOS.map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e, salpica: 14, NF: 140, NA: 170 }).g; c.scale.setScalar(0.66); c.children[1].visible = false; todo.add(c); return { c, r: Math.hypot(x, z), a: Math.atan2(z, x), i }; }); todo.add(sar, aj.g, ch.g, salsa.m, hilos.g); p[0].add(poner(crearMesa('#241a15', '#0e0805'), 0, 0, 0), todo, vap.g, destello);
  const brillo = crearEstado('dorado').glasear(1.6), plato = crearPlatoLleno(brillo), caen = plato.children.slice(2).map((o, i) => ({ o, x: o.position.x, y: o.position.y, z: o.position.z, i })), v1 = crearVapor(10, 0.2, { ancho: 3, desde: 1.6 }), luz1 = new THREE.PointLight('#fff4dd', 0, 9, 1.6); plato.children[1].scale.set(0.8, 1, 0.8); p[1].add(crearMesa('#4a2210', '#140602'), plato, v1.g, luz1);
  const solo = crearTrozo({ semilla: 3, salpica: 12 }), otro = crearTrozo({ semilla: 5, control: brillo, salpica: 14 }), agua = crearAguada(1.6, 4, { claro: '#ee7206', hondo: '#cf4f02', mezcla: '#f58a14', aFino: 0.84, aHondo: 0.96 }), pal = crearPalillos(), v2 = crearVapor(6, 0.16, { desde: 1.2 }); agua.g.position.set(-0.6, 0.06, 0.35); otro.g.scale.setScalar(0.85); pal.g.rotation.set(0, 0.3, 1.0); p[2].add(crearMesa(), crearPlato('#e9e6df', 3.1), agua.g, solo.g, otro.g, pal.g, v2.g);
  return (t) => {
    const n = ver(t, [C1, C2]);
    if (n === 0) {
      const gira = paso(S - 0.35, B + 0.1, t) * 2.3 + Math.max(0, t - B) * 0.25, mueve = paso(S - 0.4, S - 0.1, t) * (1 - paso(B - 0.1, B + 0.3, t)); e.glasear(mezclar(-0.3, 1.6, paso(S - 0.35, B - 0.05, t)));
      trozos.forEach(({ c, r, a, i }) => { const ini = P0 - 0.32 + i * 0.065, k = caer(ini, ini + 0.38, t), q = t - ini - 0.38, an = a + gira, vuelta = paso(S - 0.3 + azar(i) * 0.25, B - 0.25 + azar(i + 4) * 0.25, t), salta = Math.sin(vuelta * Math.PI) * (0.34 + 0.3 * azar(i + 8)); c.position.set(Math.cos(an) * r, mezclar(5.2, N + 0.24, k) + (q > 0 ? -Math.exp(-q * 7) * Math.abs(Math.sin(q * 13)) * 0.16 : 0) + salta, Math.sin(an) * r); c.rotation.set((1 - k) * 2.2 + vuelta * TAU, i * 1.7 + gira * 0.4, (1 - k)); c.children[1].visible = vuelta > 0.6; });
      todo.position.set(Math.cos(t * 12) * 0.09 * mueve, 0, Math.sin(t * 12) * 0.09 * mueve); aj.poner(9, { dora: 0.8 }); ch.poner(9, { reparte: 1 }); aj.g.rotation.y = ch.g.rotation.y = -gira * 0.5; hilos.poner(9, 0, 1, [0.5, 1.75, 0.3]); hilos.g.rotation.y = -gira * 0.5; salsa.poner(t, { nivel: N, cubre: 1, espesa: 1, hervor: 0.5 * mueve, giro: gira * 2, surco: 0.6 * mueve }); vap.poner(t, 0.8);
      const f = paso(B - 0.15, C1 - 0.02, t); destello.position.set(mezclar(-3.4, 3.4, f), 2.7, 1.5); destello.intensity = 13 * Math.sin(f * Math.PI); const z = paso(0, C1, t); enfocar([0.3, mezclar(7.4, 5.6, z), mezclar(12.6, 9.4, z)], [0, mezclar(1.0, 0.75, z), 0.1], { nitida: 4.5, luzPos: [-4.5, 9.5, 5], angulo: 0.55, fuerza: 0.92 });
    } else if (n === 1) {
      caen.forEach(({ o, x, y, z, i }) => { const ini = C1 - 0.2 + i * 0.062, k = caer(ini, ini + 0.34, t), q = t - ini - 0.34; o.position.set(x, mezclar(y + 5.5, y, k) + (q > 0 ? Math.exp(-q * 9) * Math.abs(Math.sin(q * 15)) * 0.14 : 0), z); o.rotation.set((1 - k) * 1.8, i * 1.7, (1 - k) * -0.8); });
      const q = t - C1, f = paso(3.35, 4.1, t); plato.rotation.y = 0.1 + q * 0.16; v1.poner(t + 2, paso(0.2, 0.8, q)); luz1.position.set(mezclar(-3.6, 3.6, f), 3.4, 2.6); luz1.intensity = 11 * Math.sin(f * Math.PI); enfocar([0.3, 5.0 - q * 0.5, 13.0 - q * 1.7], [0, 1.0, 0]);
    } else {
      const k = paso(E, A + 0.35, t), b = paso(A - 0.35, A + 0.35, t), lev = paso(D + 0.02, E + 0.15, t), cierra = paso(C2, D, t); solo.estado.poner('dorado', 'aguado', paso(E - 0.1, A + 0.1, t)).glasear(1.6); solo.estado.u.uMate.value = paso(E, A + 0.2, t); solo.estado.manchar([0.05, 0.72, 0.1], 0.95, 0.85 * b); solo.g.position.set(-0.6, 0.56 - 0.15 * b, 0.35); solo.g.rotation.y = 0.4; solo.g.scale.set(1 + 0.12 * b, 1 - 0.31 * b, 1 + 0.12 * b); solo.g.children[1].scale.setScalar(1 - 0.07 * paso(E + 0.05, A, t)); agua.poner(k, t);
      const x = 1.15 + lev * 1.3, y = 0.5 + lev * 5.6; otro.g.position.set(x, y, -0.9); otro.g.rotation.set(0, 2, -0.2 * lev); pal.g.position.set(x + (1 - cierra) * 1.6, y + 0.1 + (1 - cierra) * 1.4, -0.9); pal.abrir(mezclar(1.15, 0.7, cierra)); otro.g.visible = pal.g.visible = lev < 0.99; v2.g.position.x = -0.6; v2.poner(t, 1 - k);
      const z = paso(C2, 7.23, t); enfocar([0.3, mezclar(7.4, 5.6, z), mezclar(12.2, 8.8, z)], [mezclar(0.25, -0.5, z), mezclar(0.7, 0.45, z), 0.1], { frio: paso(E - 0.1, E + 0.7, t), nitida: 3.5 });
    }
  };
});
const TAU = 6.28318;
