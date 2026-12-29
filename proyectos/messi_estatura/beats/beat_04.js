// Beat 04 · «Su médico le hacía una broma durante el tratamiento. No sé si serás mejor que Maradona pero vas a ser más alto.»
// ESTADO: animado. Maradona es solo una silueta de rizos, sin cara ni número, y la cinta de esta consulta no lleva cifras.
import { armarBeat } from '../utileria/montaje.js';
import * as THREE from 'three';
import { palabras, curva, sube, gesto, pulso } from '../utileria/animar.js';
import { consulta, banco } from '../utileria/lugares.js';
import { flexometro, pelota, R_PELOTA } from '../utileria/objetos.js';
import { persona, entrar, pies, mano, cara, marcasDe, sombraPlana } from '../utileria/escena.js';
import { manoCon, sujetar, V3, lim, mez } from '../utileria/base3d.js';
import { secuencia, viva, mezCara } from '../utileria/mover.js';

const w = palabras('beat_04'); const X = 1.36; const Z = 0.95; const META = [-0.12, 1.20]; // dónde se detiene la pelota
const sentado = (p, giro = -0.75) => ({ pos: [X, 1.06, Z], giro, pies: pies(p, [X - 0.72, Z + 0.34, giro - 0.1], [X - 0.36, Z + 0.72, giro + 0.2]), rodillas: [[-0.9, 0.5, 0.5], [-0.5, 0.5, 0.9]] });
const de_pie = (p, x, z, giro = 0, sep = 0.12, alza = 0, punta = 0) => ({ pos: [x, p.alto + alza, z], giro, pies: pies(p, [x - sep * Math.cos(giro), z + sep * Math.sin(giro), giro - 0.18, alza, punta], [x + sep * Math.cos(giro), z - sep * Math.sin(giro), giro + 0.18, alza, punta]) });

/** La pelota rueda sin patinar: giro = distancia / radio. k: 0 en los pies del médico, 1 junto al niño. */
function rueda(bola, k) { const A = [0.46, 1.86]; const d = Math.hypot(META[0] - A[0], META[1] - A[1]); bola.position.set(mez(A[0], META[0], k), R_PELOTA, mez(A[1], META[1], k)); bola.quaternion.setFromAxisAngle(V3((META[1] - A[1]) / d, 0, -(META[0] - A[0]) / d), (k * d) / R_PELOTA).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0.3, 0.7))); }

/** Manos del médico en el plano de la broma. Los dos brazos se abren en el plano de la pantalla: se leen hombro, codo, antebrazo y mano. Hacia la cámara, el antebrazo desaparecía detrás de la mano. */
const MUSLO_D = mano([0.94, 1.25, 1.24], [-0.72, -0.30, 0.62], [-0.20, -0.95, -0.20], 'relajada', [-1, -0.25, -0.35]);
const MUSLO_I = mano([1.42, 1.25, 1.26], [-0.45, -0.30, 0.84], [-0.10, -0.95, -0.25], 'relajada', [1, -0.25, -0.35]);
const ABRE_D = (y = 0) => mano([0.76, 1.66 + y, 1.12], [-0.86, 0.34, 0.38], [0.30, 0.94, 0.15], 'ofrecer', [-0.25, -1, 0]);
const ABRE_I = (y = 0) => mano([1.83, 1.72 + y, 1.26], [0.66, 0.58, 0.48], [-0.48, 0.85, 0.20], 'ofrecer', [0.55, -1, 0]);

export const beat04 = armarBeat({
  id: 'beat_04', ambiente: 0.36, rotulos: [],
  construir(ctx, { grupo }) {
    const sets = { consulta: consulta() }; grupo.add(sets.consulta); const [messi, medico] = ['messi_11', 'medico'].map((q) => persona(q)); const rollo = flexometro(0.30); const bola = pelota(); const riz = persona('rizos'); riz.posar({ ...de_pie(riz, 0.62, 0.11), piso: null }); sombraPlana(riz); const bn = banco(); bn.position.set(X - 0.05, 0, Z + 0.03); sets.consulta.add(bn);
    return { sets, messi, medico, rollo, bola, riz, bn, actores: [messi, medico, rollo, bola, riz], marcas: marcasDe([messi, medico]) };
  },
  planos: [
    { tipo: 'PM', en: 'Su', montar(e, camara, t) {
      const { messi, medico, rollo } = e; entrar(e, 'consulta', [messi, medico, rollo]).cinta.hasta(1.75);
      /* tira de la cinta y mide: la caja sube y la lengüeta se alarga */
      const saca = curva((t - 0.05) / 0.80); rollo.sacar(mez(0.10, 0.62, saca)); const caja = manoCon(medico, 'D', 'flexo', [0.42, mez(1.80, 2.12, saca), 1.30], [-0.97, 0, 0.22], [0.22, 0, 0.97], [-0.3, -1, 0.2]);
      medico.posar(viva({ ...sentado(medico), inclina: 0.10, manoD: caja, cabeza: [0.04, -0.30, 0], cara: cara('sereno', { mira: [-0.12, 0] }) }, t, { fase: 2, ojos: [0.75] })); sujetar(medico, 'D', rollo, 'flexo');
      const n0 = { ...de_pie(messi, -0.42, 0.50, 0.45), cabeza: [-0.02, 0.20, 0], cara: cara('sereno', { mira: [0.16, 0.10] }) }; messi.posar(viva(secuencia(messi, t, n0, [[0.40, 0.45, { ...n0, cabeza: [-0.10, 0.42, 0], cara: cara('sereno', { mira: [0.2, 0.12] }) }]]), t));
      camara([0.56, 1.80, 9.6], [0.56, 1.80, 0], 34, { sube: 284 });
    } },
    { tipo: 'PP', en: 'broma', montar(e, camara, t) {
      /* la broma se cuenta de cerca: aguanta la risa, levanta el dedo y se inclina hacia el niño como quien dice un secreto */
      const { medico } = e; entrar(e, 'consulta', [medico]).cinta.hasta(1.75); const t0 = w('broma') - 0.04; const D = w('durante'); const son = sube(t, w('tratamiento') + 0.20, 0.3) * (1 - sube(t, 3.05, 0.25)); const tic = son * Math.sin(t * 24); const dedo = Math.sin((t - D) * 13) * pulso(t, D - 0.05, 0.95);
      const s0 = sentado(medico, -0.45); medico.posar({ ...s0, inclina: 0.10, cabeza: [0.04, -0.20, 0] }); const c = medico.punto([0, 0, 0]);
      const a = { ...s0, inclina: 0.08, cabeza: [0.04, -0.20, 0], cara: cara('sereno', { mira: [-0.12, 0] }) }; const alza = { ...a, inclina: 0.12, cabeza: [0.04 + 0.035 * tic, -0.20, 0.08], cara: cara('contiene_risa', { mira: [-0.16, 0] }), manoI: mano([c.x + 0.36 + 0.03 * dedo, c.y - 0.46 + 0.012 * tic, c.z + 0.34], [-0.06 + 0.20 * dedo, 0.99, 0.05], [-0.45, 0.05, 0.88], 'uno', [0.8, -0.9, 0.1]) }; const cerca = { ...alza, inclina: 0.16, cabeza: [0.02 + 0.035 * tic, -0.32, 0.12] };
      const m = viva(secuencia(medico, t, a, [[t0 - 0.10, 0.36, alza, { arco: 0.08 }], [D + 0.10, 0.45, cerca]]), t, { fase: 2, ojos: [2.95] }); m.pos[1] += 0.010 * tic; medico.posar(m);
      camara([c.x - 0.22, c.y - 0.08, c.z + 3.0], [c.x + 0.05, c.y - 0.25, c.z], 32);
    } },
    { tipo: 'PG', en: 'sé', montar(e, camara, t) {
      const { messi, medico, bola, riz } = e; const t0 = w('sé') - 0.06; const MR = w('Maradona') - 0.06; const mar = t >= MR; const VA = w('vas') - 0.06; entrar(e, 'consulta', mar ? [messi, medico, bola, riz] : [messi, medico, bola]).cinta.hasta(mez(mez(1.75, 1.40, sube(t, MR - 0.12, 0.30)), 1.88, gesto(t, VA + 0.02, 0.32, 0.5)));
      rueda(bola, 1 - (1 - lim((t - t0) / 1.15)) ** 2.2);
      const s0 = sentado(medico, -0.45); const p0 = s0.pies.map((q) => [...q]); const pata = pulso(t, t0 - 0.12, 0.42); p0[0][0] -= 0.05 * pata; p0[0][2] += 0.08 * pata; p0[0][1] += 0.035 * pata; const base = { ...s0, pies: p0 };
      const antes = { ...base, inclina: 0.06, cabeza: [0.16, -0.25, 0], cara: cara('burla_amable', { mira: [-0.2, -0.15] }), manoD: MUSLO_D, manoI: MUSLO_I };
      const rebota = 0.030 * pulso(t, w('mejor') - 0.02, 0.34); const hombros = { ...base, inclina: -0.02, cabeza: [0.02, -0.25, 0.14], cara: cara('burla_amable', { ceja: 0.8, mira: [-0.2, -0.05] }), manoD: ABRE_D(rebota), manoI: ABRE_I(rebota) };
      const mira = { ...hombros, cabeza: [-0.10, -0.62, 0.06], cara: cara('burla_amable', { ceja: 0.6, mira: [-0.28, 0.12] }), manoD: MUSLO_D }; /* la mano del lado de la silueta baja al muslo antes de que crezca, para no taparla; la otra sigue abierta sobre la pared vacía, y es la que luego señala hacia arriba */ const arriba = { ...base, cabeza: [-0.16, -0.40, 0], cara: cara('burla_amable', { boca: 0.9, mira: [-0.20, 0.15] }), manoD: MUSLO_D, manoI: mano([1.82, 2.00, 1.26], [0.06, 0.99, 0.05], [-0.35, 0.05, 0.93], 'uno', [0.10, -1, 0]) };
      medico.posar(viva(secuencia(medico, t, antes, [[t0 + 0.06, 0.38, hombros], [MR - 0.10, 0.34, mira], [VA + 0.02, 0.32, arriba]]), t, { fase: 2, ojos: [4.0] }));
      const n0 = { ...de_pie(messi, -0.72, 0.55, 0.40), cabeza: [0.10, 0.35, 0], cara: cara('extrano', { mira: [0.2, -0.05] }) }; const n1 = { ...n0, cabeza: [0.30, 0.18, 0], cara: cara('sereno', { boca: 0.35, mira: [0.12, -0.28] }) }; const n2 = { ...n0, inclina: -0.03, cabeza: [-0.24, 0.46, 0], cara: cara('asombro', { mira: [0.18, 0.22], abreBoca: 0.030 }) }; /* un pie entero en el piso y el otro alza el talón: con los dos de puntillas parecía colgado */ const n3 = { ...n0, giro: 0.70, pies: pies(messi, [-0.83, 0.60, 0.45], [-0.63, 0.50, 0.85, messi.tobillo * 0.68, 0.40]), inclina: -0.03, cabeza: [-0.22, -0.10, 0], cara: cara('risa', { mira: [0.15, 0.2] }), manoI: mano([-0.44, 2.60, 0.46], [0.12, 1, 0], [0.9, 0, 0.3], 'abierta', [0.6, 0.2, 0.6]) };
      messi.posar(viva(secuencia(messi, t, n0, [[t0 + 0.22, 0.36, n1], [MR + 0.08, 0.34, n2], [VA + 0.03, 0.34, n3, { arco: 0.16 }]]), t, { ojos: [t0 + 0.24, MR + 0.12] }));
      if (mar) { riz.posar({ ...de_pie(riz, 0.62, 0.11), piso: null }); sombraPlana(riz, 0.19, mez(0.12, 1, gesto(t, MR, 0.42, 0.45))); }
      camara([0.50, 1.85, 9.8], [0.50, 1.85, 0], 36, { sube: 286 });
    } },
    { tipo: 'PP', en: 'alto', montar(e, camara, t) {
      const { messi } = e; entrar(e, 'consulta', [messi]).cinta.hasta(1.88); const t0 = w('alto') - 0.06; const base = de_pie(messi, -0.42, 0.50, 0.12, 0.12, 0.13, 0.62); messi.posar({ ...base, cabeza: [-0.12, 0.06, 0.05] }); const c = messi.punto([0, 0, 0]); camara([c.x + 0.30, c.y - 0.05, c.z + 2.6], [c.x + 0.10, c.y - 0.16, c.z], 32);
      const k = sube(t, t0 + 0.02, 0.22); const ja = Math.sin((t - t0) * 21) * sube(t, t0 + 0.16, 0.12) * (1 - 0.6 * sube(t, t0 + 0.50, 0.25)); const q = { ...base, pos: [base.pos[0], base.pos[1] + 0.012 * ja, base.pos[2]], inclina: -0.03 * k, cabeza: [mez(0.04, -0.14, k) + 0.025 * ja, 0.06, mez(0, 0.06, k)], cara: mezCara(messi, cara('sereno', { boca: 0.7, mira: [0.12, 0.10] }), cara('risa', { abreBoca: 0.034 + 0.007 * ja, mira: [0.05, 0.02] }), k) }; messi.posar(viva(q, t, { cuanto: 0.3, ojos: [t0 + 0.42] }));
    } },
  ],
});
