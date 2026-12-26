// Beat 08 · «En diciembre del dos mil Rexach firmó en una servilleta el compromiso de ficharlo. Después el Barcelona se hizo cargo de todo el tratamiento.»
// ESTADO: animado. La servilleta lleva garabatos ilegibles: no copia la real.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, curva, sube, gesto, pulso } from '../utileria/animar.js';
import { cocina } from '../utileria/lugares.js';
import { mesaClub } from '../utileria/lugares2.js';
import { servilleta, servilletaDoblada, boligrafo, tapaBoli, tazaCafe, platito, silla, sobreBolsa } from '../utileria/objetos2.js';
import { estuche, fajo } from '../utileria/objetos.js';
import '../utileria/elenco2.js';
import { escribeEn, porLados } from '../utileria/agarres2.js';
import { manoCon, sujetar, lim, mez } from '../utileria/base3d.js';
import { secuencia, viva, mezCara } from '../utileria/mover.js';
import { servilletaFirmada } from '../utileria/firma.js';
import { persona, entrar, pies, cara, marcasDe } from '../utileria/escena.js';

const w = palabras('beat_08'); const Y = 1.34;
/** Rexach sentado a la mesa, de cara a la cámara. */
const sentado = (p, mas = {}) => ({ pos: [0, 0.98, -0.98], inclina: 0.10, pies: pies(p, [-0.18, -0.30, -0.1], [0.18, -0.30, 0.1]), ...mas });
const apoyada = (s, x, z, giro = 0.45) => ({ en: [s * x, Y + 0.040, z], dedos: [-s * giro, -0.06, 0.9], palma: [0, -1, 0], codo: [s, -0.2, -0.3], pose: 'relajada' });

export const beat08 = armarBeat({
  id: 'beat_08', ambiente: 0.32,
  rotulos: [{ texto: 'DICIEMBRE|DE 2000', de: 0, a: w('Rexach') - 0.06, y: 150, px: 74, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { club: mesaClub(), cocina: cocina() }; grupo.add(...Object.values(sets)); const rex = persona('rexach'); const mama = persona('mama');
    const blanca = servilleta({ arruga: 0.30 }); const firmada = servilletaFirmada(); const boli = boligrafo(); const tapa = tapaBoli(); const taza = tazaCafe(); const plato = platito(); const si = silla(); si.position.set(0, 0, -1.02); sets.club.add(blanca, firmada, boli, tapa, taza, plato, si);
    const c = sets.cocina; const est = estuche(); const abierto = sobreBolsa(); const doblada = servilletaDoblada(); const fajos = [0, 1, 2].map((i) => fajo(i + 3)); c.add(est, abierto); abierto.add(doblada, ...fajos); c.taza.visible = false; for (const f of fajos) f.children.slice(-2).forEach((q) => { q.visible = false; }); est.position.set(0.52, c.mesaY, -0.10); est.rotation.y = -0.22;
    return { sets, rex, mama, blanca, firmada, boli, tapa, taza, plato, est, abierto, doblada, fajos, actores: [rex, mama], marcas: marcasDe([rex, mama]) };
  },
  planos: [
    { tipo: 'CEN', en: 'En', montar(e, camara, t) {
      const { rex, blanca, firmada, boli, tapa, taza, plato } = e; entrar(e, 'club', [rex]); rex.cabeza.visible = true; firmada.visible = false; blanca.visible = true;
      /* aparta la taza, que estaba encima de la servilleta; luego la otra mano la estira y las arrugas se aplanan */ const va = curva((t - 0.04) / 0.46); const alisa = curva((t - 0.72) / 0.46); const T = [mez(-0.02, -0.33, va), Y + 0.012, mez(0.06, 0.02, va)]; plato.position.set(T[0], Y, T[2]); taza.position.set(...T); taza.rotation.y = -1.9; blanca.position.set(mez(0.05, 0.08, alisa), Y, 0.04); blanca.rotation.y = mez(0.16, 0.10, alisa); blanca.scale.set(mez(0.97, 1, alisa), mez(2.6, 1, alisa), 1);
      const toma = manoCon(rex, 'D', 'vaso', [T[0], T[1] + 0.075, T[2]], [0.10, -0.10, 0.99], [0.98, 0, -0.10], [-1, -0.1, -0.2]); const q = sentado(rex, { inclina: 0.16, cabeza: [0.20, 0, 0], manoD: toma, manoI: apoyada(1, mez(0.34, 0.42, alisa), mez(-0.20, -0.26, alisa) + 0.10 * pulso(t, 0.72, 0.46), 0.25) }); const suelta = { ...q, manoD: { ...toma, en: [toma.en[0] - 0.13, toma.en[1] + 0.05, toma.en[2] - 0.05], pose: 'ofrecer' } }; const estira = { ...q, manoD: { ...apoyada(-1, 0.26, -0.26, 0.25), pose: 'relajada' } };
      rex.posar(viva(secuencia(rex, t, q, [[0.74, 0.16, suelta], [0.90, 0.34, estira]]), t, { cuanto: 0.4 })); boli.scale.setScalar(1); boli.position.set(0.41, Y + 0.0145, 0.12); boli.rotation.set(Math.PI / 2, 0, 0.35); tapa.visible = false; boli.visible = true;
      camara([0.0, Y + 3.0, 0.80], [0.0, Y, 0.10], 34, { sube: 0 });
    } },
    { tipo: 'PM', en: 'Rexach', montar(e, camara, t) {
      const { rex, blanca, firmada, boli, tapa, taza, plato } = e; entrar(e, 'club', [rex]); rex.cabeza.visible = true; firmada.visible = false; blanca.visible = true; plato.position.set(-0.78, Y, 0.05); taza.position.set(-0.78, Y + 0.012, 0.05); blanca.position.set(0.02, Y, 0.10); blanca.rotation.y = 0; blanca.scale.setScalar(1); boli.visible = tapa.visible = true; boli.scale.setScalar(1); tapa.scale.setScalar(1);
      /* agarre de escribir, con el antebrazo en el borde de la mesa; la otra mano saca la tapa por la punta y la deja sobre el mantel */ const F = w('firmó'); const baja = sube(t, F + 0.44, 0.40); const P = [mez(-0.13, -0.05, baja), Y + mez(0.13, 0.014, baja), mez(-0.02, 0.08, baja)]; const manoD = escribeEn(rex, 'D', P, [0.55, -0.22, 0.76], [0.50, -0.80, -0.30], [-0.75, -1, -0.1]);
      const base = sentado(rex, { inclina: mez(0.16, 0.22, baja), cabeza: [mez(0.12, 0.20, baja), 0, 0], cara: cara('sereno', { mira: [0, -0.25], boca: 0.30 }), manoD, manoI: { ...apoyada(1, 0.4, -0.2) } }); rex.posar(base); sujetar(rex, 'D', boli, 'boli'); const eje = new THREE.Vector3(0, -1, 0).applyQuaternion(boli.quaternion); const punta = boli.localToWorld(new THREE.Vector3(0, -0.062, 0));
      const saca = curva((t - w('Rexach')) / 0.16); const lleva = curva((t - w('Rexach') - 0.12) / 0.26); const puesta = new THREE.Vector3(0.36, Y + 0.016, 0.06); const enPunta = punta.clone().addScaledVector(eje, mez(-0.028, 0.055, saca)); const C = enPunta.lerp(puesta, lleva); C.y += 0.05 * Math.sin(Math.PI * lleva); const q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje); const q1 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.25, 0, 0.97).normalize()); tapa.position.copy(C); tapa.quaternion.copy(q0).slerp(q1, lleva); tapa.updateMatrixWorld(true);
      const toma = manoCon(rex, 'I', 'papelito', [C.x, C.y + 0.004, C.z], [-0.34, -0.14, 0.92], [0.02, -0.98, -0.16], [0.75, -1, -0.1]); const deja = sube(t, F + 0.10, 0.22); const quieta = { ...apoyada(1, 0.52, -0.22, 0.30), codo: [0.75, -1, -0.1] }; const con = { ...base, manoI: toma }; rex.posar(viva(secuencia(rex, t, con, [[F + 0.12, 0.34, { ...con, manoI: quieta }]]), t, { ojos: [F + 0.50], cuanto: 0.4 * deja })); sujetar(rex, 'D', boli, 'boli');
      camara([0.02, 2.02, 3.45], [0.02, 1.98, -0.9], 32, { sube: 225 });
    } },
    { tipo: 'PD', en: 'servilleta', montar(e, camara, t) {
      const { rex, blanca, firmada, boli, tapa, taza, plato } = e; entrar(e, 'club', [rex]); rex.cabeza.visible = true; blanca.visible = false; firmada.visible = true; firmada.position.set(0.04, Y, 0.10); firmada.rotation.y = Math.PI; plato.position.set(-0.78, Y, 0.05); taza.position.set(-0.78, Y + 0.012, 0.05); boli.visible = tapa.visible = true; tapa.position.set(0.40, Y + 0.016, 0.02); tapa.rotation.set(Math.PI / 2, 0, 0.5); boli.scale.setScalar(1); tapa.scale.setScalar(1);
      /* tercera línea, salto, firma con lazos, salto y raya final en «ficharlo» */ const k = (a, b) => lim((t - a) / (b - a)); const F = w('ficharlo'); const [l0, l1, f0, f1, r0, r1] = [2.62, 3.02, 3.14, 3.92, F - 0.02, F + 0.22]; firmada.escribe(k(l0, l1), k(f0, f1), k(r0, r1)); let P;
      if (t < l1) P = firmada.punta('linea', k(l0, l1)); else if (t < f0) P = firmada.entre(firmada.punta('linea', 1), firmada.punta('firma', 0), curva(k(l1, f0))); else if (t < f1) P = firmada.punta('firma', k(f0, f1)); else if (t < r0) P = firmada.entre(firmada.punta('firma', 1), firmada.punta('raya', 0), curva(k(f1, r0))); else P = firmada.punta('raya', k(r0, r1));
      const quita = curva((t - F - 0.46) / 0.36); P = [P[0] - 0.13 * quita, P[1] + 0.10 * quita, P[2] - 0.05 * quita];
      rex.posar(viva(sentado(rex, { inclina: 0.26, cabeza: [0.34, 0, 0], manoD: escribeEn(rex, 'D', P, [0.55, -0.30, 0.72], [0.50, -0.80, -0.30], [-1, 0, -0.2]), manoI: { ...apoyada(1, 0.34, -0.12, 0.62), pose: 'relajada' } }), t, { cuanto: 0.2 })); sujetar(rex, 'D', boli, 'boli');
      camara([0.10, Y + 1.30, 1.32], [0.02, Y + 0.03, 0.0], 32, { sube: 60 });
    } },
    { tipo: 'PM', en: 'Después', montar(e, camara, t) {
      const { mama, est, abierto, doblada, fajos } = e; entrar(e, 'cocina', [mama]); const my = e.sets.cocina.mesaY; est.visible = abierto.visible = true; const D = w('Después'); const H = w('hizo'); const C = w('cargo');
      /* la nota baja con la mano y entra; luego el sobre, junto al botiquín, se va llenando: un fajo por golpe de voz */ const baja = curva((t - D + 0.04) / 0.40); const mete = curva((t - H + 0.12) / 0.34); const llena = [C, w('de', 2), w('todo')].map((x) => gesto(t, x - 0.06, 0.24, 0.8)); const bota = llena.reduce((m, _, i) => m + pulso(t, [C, w('de', 2), w('todo')][i] - 0.04, 0.22), 0);
      const g = 0.10; const x = -0.16; const S = [-0.02, my + 0.36 - 0.016 * bota, -0.50]; const inc = -0.12; abierto.position.set(...S); abierto.rotation.set(inc, g, 0, 'YXZ');
      fajos.forEach((f, i) => { f.visible = llena[i] > 0; f.rotation.set(Math.PI / 2, [0.13, -0.11, 0.02][i] + Math.PI / 2, 0, 'ZXY'); f.scale.set(mez(0.52, 0.74, lim(llena[i])), 0.05, 0.80); /* nacen metidos en el bolsillo */ f.position.set([-0.060, 0.062, 0.0][i], mez(-0.026, [0.060, 0.056, 0.082][i], llena[i]), 0.004 + i * 0.0035); });
      const hoy = mez(mez(0.42, 0.135, baja), 0.066, mete); doblada.scale.set(1, 1, 0.45); doblada.rotation.set(0, 0, mez(mez(-0.25, 0.03, baja), 0.05, mete)); doblada.position.set(mez(mez(0.16, 0.02, baja), 0.012, mete), hoy, mez(0.0235, 0.0165, mete)); abierto.updateMatrixWorld(true);
      const [manoD, manoI] = porLados(mama, S, g, { x: inc, medio: 0.225, baja: -0.045 }); doblada.updateMatrixWorld(true); const Pn = doblada.localToWorld(new THREE.Vector3(0.056, 0.077, 0)).toArray(); const pinza = manoCon(mama, 'I', 'esquina', Pn, [-0.70, -0.67, -0.24], [-0.17, -0.17, 0.97], [0.9, -0.8, -0.2]); const lleno = sube(t, C - 0.06, 0.34);
      const q = { pos: [x, mama.alto, -1.08], giro: g, inclina: 0.05, cabeza: [0.24, 0.06, 0], cara: mezCara(mama, cara('sereno', { mira: [0.02, -0.26], ceja: 0.15 }), cara('carino', { mira: [0.02, -0.26] }), lleno), manoD, manoI: pinza }; mama.posar(viva(secuencia(mama, t, q, [[H + 0.24, 0.36, { ...q, manoI }]]), t, { ojos: [5.55, 6.75], cuanto: 0.4 }));
      camara([0.02, 2.42, 4.5], [0.02, 2.08, -0.2], 34, { sube: 105 });
    } },
    { tipo: 'PP', en: 'tratamiento', montar(e, camara, t) {
      const { mama } = e; entrar(e, 'cocina', [mama]); e.abierto.visible = false; /* fuera de cuadro: lo bajó */ const T = w('tratamiento') - 0.06; const toma = 1 - sube(t, T + 0.18, 0.75); /* toma aire, cierra los ojos y lo suelta: bajan los hombros y ladea la cabeza */ const k = sube(t, T + 0.02, 0.26); const s = sube(t, T + 0.30, 0.55);
      const antes = cara('sereno', { mira: [0, -0.10], pena: 0.55, boca: 0.05 }); const fin = cara('carino', { abre: 0.05, abajo: 0.1, pena: 0.35, boca: mez(0.25, 0.40, s) }); mama.posar({ pos: [-0.20, mama.alto + 0.030 * toma, -0.62], giro: 0.12, inclina: 0.02 - 0.045 * toma, cabeza: [mez(0.05, -0.08, k) + 0.05 * s, 0.02, 0.05 + 0.04 * s], cara: mezCara(mama, antes, fin, k) });
      camara([0.02, 2.78, 2.0], [-0.17, 2.62, -0.6], 32, { sube: 135 });
    } },
  ],
});
