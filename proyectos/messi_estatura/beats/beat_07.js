// Beat 07 · «En el club algunos no querían arriesgarse por un niño de trece años. Pero al directivo Carles Rexach le bastó con verlo diez minutos.»
// ESTADO: animado. La carpeta dice la edad; nadie señala su estatura.
import { armarBeat } from '../utileria/montaje.js';
import * as THREE from 'three';
import { palabras, curva, sube, pulso } from '../utileria/animar.js';
import { campoClub } from '../utileria/lugares2.js';
import { carpeta, cronometro, balon as pelota } from '../utileria/objetos2.js';
import { R_PELOTA } from '../utileria/objetos.js';
import '../utileria/elenco2.js';
import { encuadra } from '../utileria/encuadre.js';
import { porLados } from '../utileria/agarres2.js';
import { POSES_MANO, manoCon, sujetar, lim, mez } from '../utileria/base3d.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';
import { camina, secuencia, viva, mezDedos } from '../utileria/mover.js';
import { estira } from '../utileria/futbol.js';
import { trota, recta, apoya, pasoDe, conduce, rueda, reubica } from '../utileria/carrera.js';

const w = palabras('beat_07');
const de_pie = (p, x, z, giro = 0, sep = 0.15) => ({ pos: [x, p.alto, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18]) });
/** La carpeta delante del pecho de quien la lleva, por los dos lados. haciaMi: la tapa mira a quien la lee y por arriba asoman las hojas. Si está abierta hacia la cámara, la mano izquierda va con el borde de la tapa. */
function llevaCarpeta(e, p, base, { d = 0.56, y = 2.02, x = -0.30, abre = 0, haciaMi = false } = {}) {
  const g = base.giro; const C = [base.pos[0] + d * Math.sin(g), y, base.pos[2] + d * Math.cos(g)]; const [manoD, manoI] = porLados(p, C, g, { x, medio: 0.225, baja: -0.13 }); const c = e.carpeta; c.position.set(...C); c.rotation.set(haciaMi ? -x : x, haciaMi ? g + Math.PI : g, 0, 'YXZ'); c.abre(abre); e.hojas.forEach((h, i) => { h.position.y = h.userData.y + (haciaMi ? 0.030 - 0.004 * i : 0); });
  if (abre > 0 && !haciaMi) { const q = c.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -2.6 * abre)).multiply(c.quaternion.clone().invert()); const lomo = new THREE.Vector3(-c.w / 2, 0, 0).applyQuaternion(c.quaternion).add(c.position); const v = (a) => new THREE.Vector3(...a).applyQuaternion(q).toArray(); manoI.en = new THREE.Vector3(...manoI.en).sub(lomo).applyQuaternion(q).add(lomo).toArray(); manoI.dedos = v(manoI.dedos); manoI.palma = v(manoI.palma); }
  p.posar({ ...base, manoD, manoI });
}
/** El reloj va en la mano izquierda, del lado del campo: así la palma y la esfera quedan a la vista cuando anda hacia la derecha. */
const CRONO = (p, punto, dedos, palma, codo, lado = 'I') => manoCon(p, lado, 'crono', punto, dedos, palma, codo);

/** El pulgar sobre el botón, sin tocarlo. */
const PULGAR_ALTO = { ...POSES_MANO.crono, p: [[0.99, 0.10, 0.02], [0.78, -0.18, 0.60]] };

export const beat07 = armarBeat({
  id: 'beat_07', ambiente: 0.3,
  rotulos: [{ texto: '10 MIN', de: w('diez') - 0.04, y: 146, px: 104, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { campo: campoClub({ hojas: [-5, 5, -7, 8] }) }; grupo.add(sets.campo); const [messi, a, b, da, db, rex] = ['messi_13', 'rival_a', 'rival_c', 'directivo_a', 'directivo_b', 'rexach'].map((q) => persona(q)); const carp = carpeta(); const hojas = carp.children.slice(1, 5); for (const h of hojas) h.userData.y = h.position.y; const reloj = cronometro(); const balon = pelota();
    return { hojas, sets, messi, a, b, da, db, rex, carpeta: carp, reloj, balon, actores: [messi, a, b, da, db, rex, carp, reloj, balon], marcas: marcasDe([messi, a, b, da, db, rex]) };
  },
  planos: [
    { tipo: 'PM', en: 'En', montar(e, camara, t) {
      const { da, db, rex } = e; rex.cabeza.visible = true; entrar(e, 'campo', [da, db, rex, e.carpeta]); const N = w('no'); const Q = w('querían');
      const d0 = { ...de_pie(da, -0.66, 0.10, 0.80), cabeza: [0.10, 0.30, 0], cara: cara('neutra', { mira: [0.15, 0] }) }; const d1 = { ...d0, cabeza: [0.22, 0.10, 0], cara: cara('duda', { mira: [0.12, -0.22] }) }; const niega = 0.20 * Math.sin((t - Q + 0.1) * 12) * pulso(t, Q - 0.1, 0.75);
      const qa = viva(secuencia(da, t, d0, [[0.06, 0.36, d1]]), t, { ojos: [1.35] }); qa.cabeza[1] += niega; llevaCarpeta(e, da, qa, { haciaMi: true, x: -0.24, y: 2.02 + 0.03 * pulso(t, 0.05, 0.5) });
      const pide = { loc: true, en: [-0.38, 0.40, 0.30], dedos: [-0.35, 0.55, 0.75], palma: [0.1, 0.85, -0.5], codo: [-0.7, -0.7, -0.3], pose: 'ofrecer' }; const b0 = { ...de_pie(db, 0.74, 0.10, -0.80), cabeza: [0.04, 0.05, 0], cara: cara('neutra', { mira: [-0.1, 0] }) }; const b1 = { ...b0, cabeza: [0.16, -0.12, 0.04], cara: cara('duda', { mira: [-0.15, -0.20] }), manoD: pide }; const b2 = { ...b1, inclina: -0.03, cabeza: [0.04, 0.12, 0.08], manoD: { ...pide, en: [-0.46, 0.50, 0.26], dedos: [-0.70, 0.55, 0.45] } };
      db.posar(viva(secuencia(db, t, b0, [[0.12, 0.38, b1, { arco: 0.05 }], [N, 0.36, b2]]), t, { fase: 2, ojos: [0.95] }));
      /* el mayor deja la carpeta y mira al campo */ const r0 = { ...de_pie(rex, 0.06, -0.95, 0.10), cabeza: [0.16, -0.40, 0], cara: cara('sereno', { mira: [-0.12, -0.18] }) }; rex.posar(viva(secuencia(rex, t, r0, [[0.24, 0.40, { ...r0, cabeza: [0, 0.62, 0], cara: cara('sereno', { mira: [0.25, 0] }) }]]), t, { fase: 4, ojos: [0.40] }));
      camara([0, 2.36, 6.3], [0, 2.36, 0], 34, { sube: 40 });
    } },
    { tipo: 'PD', en: 'arriesgarse', montar(e, camara, t) {
      const { da } = e; entrar(e, 'campo', [da, e.carpeta]); const A = w('arriesgarse') - 0.06; const cierra = curva((t - A) / 0.30); const golpe = pulso(t, A + 0.24, 0.22); const N = w('niño'); const niega = 0.16 * Math.sin((t - N + 0.28) * 13) * pulso(t, N - 0.28, 0.75);
      const q = { ...de_pie(da, 0, 0, 0), inclina: 0.03 * golpe, cabeza: [mez(0.16, 0.28, cierra), niega, 0], cara: cara('duda', { mira: [0, -0.28] }) }; llevaCarpeta(e, da, viva(q, t, { ojos: [A + 0.46] }), { d: 0.50, y: 2.06 - 0.025 * golpe, x: -0.14, abre: 0.17 * (1 - cierra) });
      camara([0.16, 2.32, 4.35], [0, 2.32, 0.3], 32, { sube: 115 });
    } },
    { tipo: 'PG', en: 'trece', montar(e, camara, t) {
      const { da, db, messi, balon } = e; entrar(e, 'campo', [da, db, messi, balon, e.carpeta]); const P = w('Pero') - 0.10; const AN = w('años');
      /* tras «años», el de la carpeta da media vuelta y se va; el otro lo sigue con la mirada */ const a0 = { ...de_pie(da, -1.12, 0.55, 1.35), cabeza: [0.10, 0.12 * Math.sin((t - AN) * 11) * pulso(t, AN, 0.8), 0], cara: cara('duda') }; const a1 = { ...de_pie(da, -1.12, 0.58, 0.0), cabeza: [0.10, 0, 0], cara: cara('duda') }; const R = -1.45; const a2 = { ...de_pie(da, -1.14, 0.58, R, 0.10), cabeza: [0.04, 0, 0], cara: cara('neutra') }; const T1 = P + 0.62; const ida = 1.75 * (t - T1);
      let qa = t < P + 0.31 ? reubica(da, a0, a1, lim((t - P) / 0.31), { primero: 1 }) : reubica(da, a1, a2, lim((t - P - 0.31) / 0.31), { primero: 1 }); if (ida > 0) qa = { ...estira(da, camina(da, { desde: [-1.14, 0.58], rumbo: R, total: 6, s: ida, L: 0.62, sep: 0.10 })), cabeza: [0.04, 0, 0], cara: cara('neutra') }; llevaCarpeta(e, da, viva(qa, t, { ojos: [P + 0.1] }), { d: 0.52, y: 1.92, x: -0.20 });
      const b0 = { ...de_pie(db, 1.12, 0.55, -1.35), cabeza: [0.10, 0.05, 0], cara: cara('duda') }; db.posar(viva(secuencia(db, t, b0, [[AN + 0.15, 0.34, { ...b0, cabeza: [0.16, 0.50, 0], cara: cara('duda', { mira: [0.1, -0.1] }) }], [P + 0.12, 0.40, { ...b0, cabeza: [0.02, 0.02, 0], cara: cara('neutra') }]]), t, { fase: 2, ojos: [4.1] }));
      /* él espera: se mece sobre la pelota, que rueda bajo su peso, y mira a uno y a otro */ const E = messi.escala; const z = -1.7; const me = 0.035 * Math.sin((t - 3.3) * 4.2) * sube(t, 3.62, 0.4); balon.position.set(0, R_PELOTA, z + 0.05 + me); balon.rotation.set(0.3 + me / R_PELOTA, 0.5, 0); const K = [-1, 1].map((s) => [s * 0.27, 0.66, z + 0.50 + me * 0.6]);
      const m0 = { pos: [0, R_PELOTA * 2 + 0.085 * E, z - 0.03 + me * 1.5], inclina: 0.20, cabeza: [-0.26, 0, 0], cara: cara('inseguro', { mira: [0, 0.05] }), pies: pies(messi, [-0.25, z + 0.60, -0.22], [0.25, z + 0.60, 0.22]), rodillas: [[-0.30, 0.9, 0.5], [0.30, 0.9, 0.5]], ...Object.fromEntries([-1, 1].map((s, i) => [i ? 'manoI' : 'manoD', { en: [K[i][0] - s * 0.01, K[i][1] + 0.135, K[i][2] - 0.10], dedos: [-s * 0.12, -0.42, 0.90], palma: [0, -0.92, -0.38], codo: [s, 0.1, -0.3], pose: 'rodilla' }])) }; const gira = (y, n = 'inseguro', o = {}) => ({ ...m0, cabeza: [-0.24, y, 0], cara: cara(n, { mira: [y * 0.4, 0.08], ...o }) });
      messi.posar(viva(secuencia(messi, t, m0, [[AN + 0.20, 0.32, gira(-0.45)], [AN + 0.62, 0.36, gira(0.42)], [P + 0.10, 0.36, gira(-0.40)], [P + 0.72, 0.34, { ...m0, inclina: 0.30, cabeza: [0.10, 0, 0], cara: cara('inseguro', { mira: [0, -0.25] }) }]]), t, { ojos: [3.62, 5.05], cuanto: 0.6 }));
      encuadra(camara, { zs: 0.75, alto: 3.17, techo: 110, suelo: 830 });
    } },
    { tipo: 'PM', en: 'Rexach', montar(e, camara, t) {
      const { rex, reloj } = e; rex.cabeza.visible = true; entrar(e, 'campo', [rex, reloj]); const r = 0.95; const s = 0.62 + 1.25 * (t - w('le')); const q = estira(rex, camina(rex, { desde: [-0.62, 0], rumbo: r, total: 5, s: Math.max(0, s), L: 0.48, sep: 0.10 })); const A = w('Rexach'); const lee = 1 - sube(t, A + 0.22, 0.34); const clic = pulso(t, A + 0.10, 0.18);
      const P = [q.pos[0] + 0.66 - 0.05 * lee, 2.10 + 0.07 * lee - 0.012 * clic + 0.010 * Math.sin((s / 0.48) * Math.PI * 2), q.pos[2] + 0.16]; rex.posar(viva({ ...q, inclina: 0.04, cabeza: [mez(0.08, 0.24, lee), mez(0.18, 0.10, lee), 0], cara: cara('sereno', { mira: [0.12, mez(-0.12, -0.30, lee)], ceja: 0.25 }), manoI: CRONO(rex, P, [0.90, 0.34, 0.10], [-0.10, 0.10, 0.98], [0.1, -1, -0.2]) }, t, { ojos: [A + 0.34], cuanto: 0.5 })); sujetar(rex, 'I', reloj, 'crono'); reloj.minuto(3.2 * lim((t - A - 0.18) / 0.75));
      const f = 0.72 * (q.pos[0] + 0.116); camara([0.10 + f, 2.36, 5.7], [0.10 + f, 2.36, 0], 34, { sube: 40 });
    } },
    { tipo: 'PG', en: 'bastó', montar(e, camara, t) {
      const { rex, reloj, messi, a, b, balon } = e; rex.cabeza.visible = true; entrar(e, 'campo', [rex, reloj, messi, a, b, balon]); const T = w('bastó') + 0.22; const g = 2.05; const sigue = mez(-0.10, 0.22, lim((t - T + 0.30) / 0.8)); const ve = sube(t, T - 0.15, 0.3);
      rex.posar(viva({ ...de_pie(rex, -0.98, 0.7, g), cabeza: [0.02 - 0.05 * ve, 0.10 + sigue, 0], cara: cara('asombro', { abreBoca: 0, boca: mez(0.05, 0.35, ve), ceja: 0.75 * ve }), manoI: CRONO(rex, [-0.32, 2.06, 0.34], [0.86, 0.40, -0.10], [0.05, 0.10, 0.99], [0.1, -1, -0.2]) }, t, { cuanto: 0.5 })); sujetar(rex, 'I', reloj, 'crono'); reloj.minuto(6 + 3 * (t - T));
      /* pasa entre los dos con la pelota; ellos llegan tarde */ const L = pasoDe(messi); const s0 = apoya(L, 'I'); const via = recta(0.52, -2.3, 1.25, s0); const s = s0 + 3.0 * (t - T); messi.posar(trota(messi, { via, s, L, baja: 0.10, inclina: 0.18, cabeza: [-0.06, -0.15, 0], cara: cara('valiente') })); rueda(balon, via, s + conduce(s, L, { cerca: 0.86, pie: 'I' }), 0.06);
      const La = pasoDe(a); const sa = apoya(La, 'I'); a.posar(trota(a, { via: recta(-0.22, -3.7, 0.55, sa), s: sa + (t < T ? 1.7 : 0.7) * (t - T), L: La, sep: 0.12, abre: 0.10, inclina: 0.10, baja: 0.10, patada: 0.14, cabeza: [0.10, mez(0.30, 0.62, lim((t - T + 0.3) / 0.7)), 0], cara: cara('extrano') }));
      const Lb = pasoDe(b); const sb = apoya(Lb, 'D'); b.posar(trota(b, { via: recta(1.55, -3.5, -0.9, sb), s: sb + (t < T ? 1.6 : 0.6) * (t - T), L: Lb, sep: 0.12, abre: 0.10, inclina: 0.12, baja: 0.12, patada: 0.14, cabeza: [0.14, mez(-0.10, 0.75, lim((t - T + 0.2) / 0.65)), 0], cara: cara('asombro', { abreBoca: 0 }) }));
      encuadra(camara, { x: 0.10, zs: 0.7, alto: 3.13, techo: 130, suelo: 835, fov: 34 });
    } },
    { tipo: 'PD', en: 'diez', montar(e, camara, t) {
      const { rex, reloj } = e; entrar(e, 'campo', [rex, reloj]); /* desde sus ojos: la esfera mira hacia él. El pulgar baja en «diez» y la aguja se clava en el 10 */ const D = w('diez'); const alza = 1 - curva((t - D + 0.04) / 0.18); const aprieta = pulso(t, D + 0.08, 0.20); const m = CRONO(rex, [0.02, 2.06 - 0.010 * aprieta, -0.84 - 0.05 * (1 - sube(t, D - 0.06, 0.4))], [-0.95, 0.10, -0.22], [-0.16, 0.45, 0.88], [0.9, -0.9, 0.1], 'D');
      rex.posar({ ...de_pie(rex, 0, 0, Math.PI), manoD: { ...m, pose: mezDedos('crono', PULGAR_ALTO, alza) } }); rex.cabeza.visible = false; sujetar(rex, 'D', reloj, 'crono'); reloj.minuto(t < D + 0.14 ? mez(8.4, 10, lim((t - D + 0.06) / 0.20)) : 10);
      const k = 0.03 * sube(t, w('minutos'), 0.9); camara([0.02, 2.62 - k, -0.30 - k * 0.9], [0.02, 2.06, -0.84], 36, { sube: 90 });
    } },
  ],
});
