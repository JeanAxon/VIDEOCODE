// 18 · Suena el reloj, el aceite sube a 375 °F y la humedad de la capa revienta en vapor: ahora sí, dorado.
import * as THREE from 'three';
import { matHumedad } from './beat_02.js';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearDescanso, crearEstallido, crearGotasHumedad } from '../utileria/descanso.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { SITIOS, crearEspumadera, crearHornilla, crearTermometro } from '../utileria/fritura.js';
import { PAN_PALIDO, RUG_HEROE, crearCorte, crearEstado, crearTrozo } from '../utileria/pollo.js';
import { caer, llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearBurbujas, crearOlla, crearSalpicadura } from '../utileria/utensilios.js';

const ALTO = 2.55, CZ = 0.7;
export default definirBeat('beat_18', ['ahora', 'trescientos', 'grados', 'vuelve', 'humedad', 'hirviendo'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 4), A = cuando('Ahora'), S = cuando('trescientos'), G = cuando('grados'), V = cuando('vuelve'), U = cuando('uno'), M = cuando('minutos'), H = cuando('humedad'), E = cuando('escapa'), Q = cuando('hirviendo'), C1 = cuando('aceite') + 0.06, C2 = V - 0.14, C3 = M + 0.16, negra = () => poner(crearMesa('#241a15', '#0e0805'), 0, -0.95, 0);
  const d = crearDescanso(); d.estado.poner('palido', 'humedo', 0.8); p[0].add(poner(crearMesa(), 0, -0.29, 0), crearTabla(), d.g);
  const olla = crearOlla(), fuego = crearHornilla(), term = crearTermometro(3.35, 1.05, 0.44), b1 = crearBurbujas(150), v1 = crearVapor(8, 0.13, { ancho: 3, desde: 2 }), monton = new THREE.Group(), e = crearEstado('palido').poner('palido', 'humedo', 0.8); term.g.position.set(-1.15, 1.35, -2.5); b1.g.position.y = olla.nivel;
  monton.add(crearEspumadera(1.45)); [[-0.65, 0.55, 0.45, 4], [0.7, 0.55, 0.4, 5], [0, 0.55, -0.7, 6], [0, 0.62, 1.0, 3], [0.05, 1.35, 0.1, 4]].forEach(([x, y, z, s], i) => { const c = crearTrozo({ semilla: s, control: e, rug: RUG_HEROE }).g; c.scale.setScalar(0.62); c.position.set(x, y, z); c.rotation.y = i * 1.9; monton.add(c); }); p[1].add(negra(), olla.g, fuego.g, term.g, b1.g, v1.g, monton);
  const olla2 = crearOlla(), b2 = crearBurbujas(330), v2 = crearVapor(12, 0.2, { ancho: 3.6, desde: 1.9 }), e2 = crearEstado('palido'), trozos = SITIOS.map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: e2, rug: RUG_HEROE }).g, sal = crearSalpicadura(36, 0.7); c.scale.setScalar(0.68); sal.g.position.set(x, olla2.nivel, z); p[2].add(c, sal.g); return { c, sal, x, z, i }; }); b2.g.position.y = olla2.nivel; p[2].add(negra(), olla2.g, b2.g, v2.g);
  const olla3 = crearOlla(3.1, ALTO), b3 = crearBurbujas(330), v3 = crearVapor(8, 0.12, { ancho: 3.4, desde: ALTO + 0.5 }), corte = crearCorte({ semilla: 3, estado: 'palido', pan: PAN_PALIDO, propia: true, rug: RUG_HEROE }), cara = corte.mitades[0].children[1], gotas = crearGotasHumedad(corte.borde, matHumedad, 40), est = crearEstallido(gotas); corte.g.position.set(0, ALTO + 0.5, CZ); corte.g.rotation.y = -1.42; corte.mitades[1].visible = false; corte.mitades[0].add(gotas.m, est.g); b3.g.position.y = ALTO; p[3].add(negra(), olla3.g, b3.g, v3.g, corte.g);
  const otros = [[-1.75, -1.2, 4], [1.8, -1.3, 5]].map(([x, z, s], i) => { const c = crearTrozo({ semilla: s, control: corte.estado, rug: RUG_HEROE }).g; c.scale.setScalar(0.72); c.position.set(x, ALTO + 0.12, z); c.rotation.y = 1 + i * 2; p[3].add(c); return c; });
  const r1 = crearRotulo(capa, { grande: '375 °F', chico: '2.ª fritura\n190 °C', x: 535, y: 100, tam: 92, ancho: 330 }), r2 = crearRotulo(capa, { grande: '1 O 2 MIN', y: 92, tam: 92 });
  return (t) => {
    const n = ver(t, [C1, C2, C3]); r1.poner(n === 1 ? llegar(S, S + 0.25, t) : 0); r2.poner(n >= 2 ? llegar(U - 0.05, U + 0.2, t) * (1 - paso(H - 0.25, H, t)) : 0); if (n === 1) { const pu = Math.sin(Math.min(1, Math.max(0, (t - G - 0.35) / 0.4)) * Math.PI) * 0.1; if (pu) r1.d.style.transform = `scale(${1 + pu})`; }
    if (n === 0) {
      d.poner(1.4 - t * 9); const q = Math.max(0, t - A), s = q > 0 ? Math.exp(-q * 1.6) : 0; d.reloj.cab.rotation.z = Math.sin(q * 62) * 0.09 * s; d.reloj.cab.position.x = Math.sin(q * 81) * 0.035 * s; d.reloj.cab.scale.setScalar(1 + 0.12 * Math.sin(Math.min(1, q / 0.3) * Math.PI));
      enfocar([-0.5, 4.5, mezclar(13.2, 12.2, paso(0, C1, t))], [-1.1, 0.9, -2.6], { luzEn: [-0.8, 1, -1.5], nitida: 3 });
    } else if (n === 1) {
      const sube = paso(C1 + 0.12, S + 0.15, t), m = paso(G + 0.75, V - 0.3, t); fuego.poner(t, mezclar(0.6, 1.15, paso(C1, C1 + 0.3, t))); term.poner(300 + 75 * paso(0.6, 3.0, t) + (t > 3 ? Math.sin(t * 20) * 0.8 : 0)); olla.mover(t * 1.6); b1.poner(t, [[0, 0, 0.6], [-1.4, 0.6, 0.5], [1.4, 0.3, 0.6], [0.4, -1.5, 0.5]], 0.25 + 0.5 * paso(S, G + 0.6, t)); v1.poner(t, sube); monton.visible = m > 0.01; monton.position.set(mezclar(3.4, 0.4, m), mezclar(8, 2.45, m), 0.6);
      enfocar([0.5, mezclar(0.9, 7.2, sube), mezclar(12.6, 14.2, sube)], [0, mezclar(0.1, 3.75, sube), mezclar(0, -0.6, sube)], { luzEn: [0, 2, 0], luzPos: [-4.5, 9.5, 5], angulo: 0.6, nitida: 5, fuerza: 0.88 });
    } else if (n === 2) {
      const nada = []; e2.poner('humedo', 'dorado', 0.12 + 0.68 * paso(V + 0.2, C3 - 0.1, t)); trozos.forEach((c) => { const a = C2 - 0.12 + c.i * 0.09, k = caer(a, a + 0.3, t), q = t - a - 0.3; c.c.position.set(c.x, mezclar(6.2, olla2.nivel + 0.08, k) + (q > 0 ? -Math.exp(-q * 5) * Math.cos(q * 13) * 0.28 + Math.sin(t * 11 + c.i * 2) * 0.045 : 0), c.z); c.c.rotation.set((1 - k) * 2, 0.4 + c.i * 1.4 + Math.sin(t * 5 + c.i) * 0.05, 1 - k); c.sal.poner(q + 0.03); if (q > 0) nada.push([c.x, c.z, 0.7]); });
      b2.poner(t, nada.length ? nada : [[0, 0, 0.6]], nada.length ? 2 : 0.4); olla2.mover(t * 2.2); v2.poner(t, paso(V + 0.1, V + 0.6, t)); const z = paso(C2, C3, t); enfocar([0.4, mezclar(8.8, 9.0, z), mezclar(12.0, 10.6, z)], [0, mezclar(2.2, 1.75, z), 0.2], { luzEn: [0, 2, 0.4], luzPos: [-4.5, 9.5, 5], nitida: 4, fuerza: 0.88 });
    } else {
      const sale = Math.min(1, Math.max(0, (t - E - 0.12) / 0.92)), oro = paso(Q - 0.1, Q + 0.62, t), bl = 1 - oro; corte.estado.poner('humedo', 'dorado', oro); corte.carne.uDora.value = oro; cara.scale.set(1, 1 - 0.05 * bl, 1 - 0.04 * bl); corte.g.scale.set(1 + 0.03 * bl, 1 - 0.07 * bl, 1); gotas.poner(t, { llega: 1, tiembla: paso(H - 0.2, H + 0.15, t), sale }); est.poner(t, sale, 0.22 * (1 - paso(8.2, 8.7, t))); corte.g.rotation.y = -1.42 + 0.78 * paso(Q + 0.05, Q + 0.65, t); corte.g.position.y = ALTO + 0.5 + Math.sin(t * 9) * 0.02; otros.forEach((c, i) => { c.position.y = ALTO + 0.12 + Math.sin(t * 10 + i * 2) * 0.04; });
      b3.poner(t, [[0, CZ - 0.2, 0.95], [0, CZ + 0.05, 0.85], [-1.75, -1.2, 0.72], [1.8, -1.3, 0.72]], mezclar(1.1, 1.7, paso(H, Q, t))); olla3.mover(t * 2.2); v3.poner(t, 1 - 0.6 * oro); const z = paso(C3, Q + 0.2, t); enfocar([0.15, mezclar(6.2, 5.8, z), mezclar(10.6, 9.2, z)], [0, ALTO + 0.55, CZ], { luzEn: [0, 3, 0.6], luzPos: [-3.5, 9.5, 6], nitida: 3, fuerza: 0.86 });
    }
  };
});
