// La Tierra tiene pruebas: el panel de espejos, el láser que va y vuelve, y el margen de unos milímetros.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, pulso, lim, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearRayo, resplandor, plano } from '../utileria/malla.js';
import { crearRegla } from '../utileria/medir.js';
import { crearSueloLunar, crearAstronauta, crearEspejo } from '../utileria/lunar.js';

const w = palabras('beat_03'), ASTRO = w('astronautas') - 0.08, ESPEJOS = w('espejos'), LASER = w('Un') - 0.1, REB = w('rebota') + 0.1, MIDE = w('y'), MM = w('milímetros') - 0.1;
export const beat03 = armarBeat({
  id: 'beat_03',
  construir(grupo) {
    const l = crearLuces(grupo), punto = new THREE.Group(); punto.add(resplandor(0x4dff7a, 0.95, 0.8), new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), plano(0xeaffea)));
    const margen = new THREE.Group(), geo = new THREE.BoxGeometry(1, 1, 1), m = plano(0xff4d6d); for (let i = 0; i < 3; i += 1) margen.add(new THREE.Mesh(geo, m));
    return { l, tierra: crearPlaneta('tierra', 1.6), luna: crearPlaneta('luna', 0.8), suelo: crearSueloLunar(), astro: crearAstronauta(), espejo: crearEspejo(), ida: crearRayo(0x35e85f, 0.05), vuelta: crearRayo(0x9dff5a, 0.04), punto, margen, regla: crearRegla({ desde: 0.4, hasta: 4.4 }), estrellas: crearEstrellas() };
  },
  rotulos: [{ texto: 'ERROR: MILÍMETROS', de: MM + 0.12, a: 99, y: 150, px: 58, color: '#8dff9e' }],
  globos: [{ texto: '¿Me estás|midiendo?', de: MIDE - 0.05, a: MM + 0.02, x: 225, y: 215, px: 48, a_quien: (e) => e.luna.boca() }],
  planos: [
    { tipo: 'PP', en: 'La', ver: ['l', 'tierra', 'estrellas'], montar({ l, tierra }, camara, t) {
      l.sol.position.set(-6, 4, 6); l.sol.intensity = 2.9; tierra.grupo.position.set(0, 0, 0); tierra.grupo.scale.setScalar(1); const k = paso(t, 0.25, 0.7);
      tierra.actualizar({ mira: [mez(-0.45, 0.3, paso(t, 0.1, 1.3)), 0.06], ladeo: 0.1 * k, gira: 0.3, gesto: { ojo: mez(1, 0.42, k), ojoD: mez(1, 0.62, k), abajo: 0.3 * k, cae: -0.25 * k, ceja: -0.2 * k, cejaD: 1.1 * k, pena: -0.9 * k, boca: { curva: mez(0, 0.5, k), ancho: 0.15, x: 0.05 * k } } });
      camara(V(0, 0.2, mez(9.2, 7.4, paso(t, 0, 1.5))), V(0, 0.12, 0));
    } },
    { tipo: 'PG', en: 'astronautas', antes: 0.08, cielo: 0.16, ver: ['l', 'suelo', 'astro', 'espejo', 'tierra', 'estrellas'], montar({ l, tierra, astro, espejo }, camara, t) {
      l.sol.position.set(-5, 5, 5); l.sol.intensity = 2.6; tierra.grupo.scale.setScalar(1); tierra.grupo.position.set(3.3, 4.9, -24); tierra.actualizar({ mira: [-0.1, 0.35], gira: 0.3, gesto: { ojo: 1, ceja: 0.6, boca: { curva: 1, abre: 0.3, ancho: 0.2 } } });
      const baja = paso(t, ASTRO + 0.1, w('dejaron') + 0.12), sale = paso(t, w('dejaron') + 0.2, ESPEJOS + 0.45), y = (x, z) => Math.sqrt(196 - x * x - z * z) - 14;
      espejo.quaternion.identity(); espejo.scale.setScalar(1.05); espejo.position.set(0.55, y(0.55, 0.7) + mez(0.55, 0.02, baja), 0.7); const x = mez(0.55, -0.72, sale), z = mez(-0.5, 0.1, sale), salto = 0.16 * Math.abs(Math.sin(sale * Math.PI * 2));
      astro.position.set(x, y(x, z) + salto, z); astro.rotation.set(0.12 * (1 - sale) + 0.18 * baja * (1 - sale), mez(0, 0.45, sale), 0); astro.scale.setScalar(1.12); astro.posar({ brazos: 1 - sale, paso: Math.sin(sale * Math.PI * 4) });
      espejo.destello(Math.max(pulso(t, ESPEJOS, 0.7), 0.7 * pulso(t, w('Luna'), 0.6)), lim((t - ESPEJOS) / 0.7));
      const k = paso(t, ASTRO, LASER); camara(mzv(V(-1.1, 2.0, 8.8), V(0.6, 1.8, 7.8), k), mzv(V(0.0, 0.8, 0), V(0.0, 0.65, 0), k), 38);
    } },
    { tipo: 'PG', en: 'Un', antes: 0.1, ver: ['l', 'tierra', 'luna', 'espejo', 'ida', 'vuelta', 'punto', 'estrellas'], montar({ l, tierra, luna, espejo, ida, vuelta, punto }, camara, t) {
      l.sol.position.set(-6, 4, 6); l.sol.intensity = 2.9; const T = V(-0.95, -1.0, 0), M = V(0.95, 1.95, -0.6); tierra.grupo.scale.setScalar(0.92); tierra.grupo.position.copy(T); luna.grupo.position.copy(M);
      const mira = paso(t, REB, REB + 0.3), hab = t > MIDE && t < MM - 0.2 ? Math.abs(Math.sin(t * 10)) * 0.5 : 0;
      tierra.actualizar({ mira: [0.4, -0.3], gira: 0.3, gesto: { ojo: 0.6, ojoD: 0.8, abajo: 0.25, ceja: 0, cejaD: 1, pena: -0.7, boca: { curva: 0.8, ancho: 0.17 } } });
      luna.actualizar({ mira: [mez(0.35, -0.3, mira), mez(-0.1, 0.18, mira)], ladeo: -0.08 * mira, gesto: { ojo: mez(0.6, 1.1, mira) * parp(t, 6.3), ceja: 0.4 + 0.5 * mira, cejaD: 1.2 * mira, pena: 0.1, boca: { curva: -0.4, abre: Math.max(hab, 0.25 * mira), ancho: 0.13 } } });
      espejo.scale.setScalar(0.3); const dir = V(0.12, -0.95, 0.5).normalize(), P = M.clone().addScaledVector(dir, 0.8); espejo.position.copy(P); espejo.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
      const A = T.clone().add(V(0.55, 1.15, 0.25).normalize().multiplyScalar(1.5)), B = P.clone().addScaledVector(dir, 0.14), off = V(0.1, -0.04, 0), va = paso(t, w('láser') - 0.05, REB), re = paso(t, REB, MIDE + 0.15);
      ida.poner(A, mzv(A, B, va)); vuelta.poner(B, mzv(B, A.clone().add(off), re)); const p = t < REB ? mzv(A, B, va) : mzv(B, A.clone().add(off), re); punto.position.copy(p).add(V(0, 0, 0.06)); punto.scale.setScalar((va > 0 && re < 1 ? 0.75 : 0.45) + 1.1 * pulso(t, REB - 0.12, 0.3)); espejo.destello(pulso(t, REB - 0.12, 0.6), 0.5);
      camara(V(0, 0.55, mez(12.4, 11.6, paso(t, LASER, MM))), V(0, 0.12, 0));
    } },
    { tipo: 'PD', en: 'milímetros', antes: 0.1, ver: ['l', 'regla', 'ida', 'punto', 'margen', 'estrellas'], montar({ l, ida, punto, margen }, camara, t) {
      l.sol.position.set(-3, 5, 7); l.sol.intensity = 2.6; const q = paso(t, MM, MM + 0.55), tm = 0.13 * Math.exp(-(t - MM) * 2) * Math.sin(t * 26), x = 2.3 + tm, abre = paso(t, MM + 0.25, MM + 0.6);
      ida.poner(V(x + 1.0, 3.4, -0.5), V(x, 0.03, 0.1)); punto.position.set(x, 0.05, 0.16); punto.scale.setScalar(0.55 + 0.05 * Math.sin(t * 9));
      const s = 0.2 * abre; [[-s, 0.07, 0.03, 0.2], [s, 0.07, 0.03, 0.2], [0, 0.07, 2 * s + 0.03, 0.035]].forEach(([a, y, an, al], i) => { margen.children[i].position.set(2.3 + a, y - 0.24, 0.31); margen.children[i].scale.set(an, al, 0.02); });
      camara(V(mez(2.0, 2.2, q), 0.9, mez(6.2, 5.0, paso(t, MM, w.fin))), V(2.3, -0.3, 0));
    } },
  ],
});
