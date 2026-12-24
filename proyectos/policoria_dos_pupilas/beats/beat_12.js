// El giro: con ese ojo ve menos y nadie lo sabía. Al papá le cae encima.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, luces } from '../utileria/lugares.js';
import { crearCartel } from '../utileria/objetos_policoria.js';
import { caja, cilindro, metal } from '../utileria/malla.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { ninoCamilla, enfocar } from '../utileria/poses.js';

const w = palabras('beat_12'); const MENOS = w('menos'); const PERO = w('Pero'); const QUE = w('quejado'); const NADIE = w('nadie'); const REV = w('revisar'); const MANOS = w('llevó');
const REPOSA = (s) => ({ loc: true, en: [s * 0.17, 0.13, 0.22], dedos: [-s * 0.12, -0.12, 1], palma: [0, -1, -0.1], pose: 'relajada', codo: [s, -0.2, -0.3] });
const BASE = { ...ninoCamilla(-0.30), giro: 0.30, cabeza: [-0.02, 0.18, 0.05] };
const TAPADA = { d: [[0.16, 0.24, 0.18, 0.10], [0.14, 0.24, 0.18, 0.02], [0.16, 0.24, 0.18, -0.07], [0.22, 0.3, 0.2, -0.17]], p: [[0.7, -0.3, 0.7], [0.45, -0.25, 0.85]] };
const seTapa = (e, t) => {
  e.papa.grupo.visible = false; e.atril.visible = true; const { nino } = e; nino.posar(BASE);
  // la palma cubre el ojo SANO (el derecho); la mano llega de lado y su tamaño es el del ojo que tapa
  const o = nino.punto('ojoD'); const f = nino.direccion([0, 0, 1]); const u = nino.direccion([0.62, 0.78, 0]); const en = o.clone().addScaledVector(f, 0.050).addScaledVector(u, -0.118).addScaledVector(nino.direccion([1, 0, 0]), -0.052);
  const r = { ...BASE, cara: { cejaI: 0.2, enojo: 0.35, boca: -0.35, ancho: 0.05, abreI: 0.88, abreD: 1, abajo: 0.2, mira: [0.10, 0.02], luz: 0.35 } }; const k = sube(t, 0.0, 0.55);
  actuar(nino, t, [{ ...r, cara: { ...r.cara, enojo: 0, boca: 0.1 }, manoD: { en: [-0.62, 1.18, 0.30], dedos: [0.35, 0.9, 0.1], palma: [0.3, 0, -1], pose: 'copa', codo: [-0.9, -0.8, 0.2] }, manoI: REPOSA(1) },
    { t: -0.05, d: 0.6, seco: true, cara: { enojo: 0.35, boca: -0.35, abreD: 0.2 }, manoD: { en: en.toArray(), dedos: u.toArray(), palma: f.clone().multiplyScalar(-1).toArray(), pose: TAPADA, estira: 1.36, codo: [-1, -0.5, 0.2] } },
    { t: 0.85, d: 0.4, cara: { enojo: 0.7, abreI: 0.68, boca: -0.55 } }], { respira: 0.2 }); nino.brazos[0].mano.scale.setScalar(1 + 0.22 * k); nino.brilloOjos({ luz: 1.2 });
};
const entiende = (e, t) => {
  e.papa.grupo.visible = true; e.atril.visible = false; const { nino, papa } = e; nino.brazos[0].mano.scale.setScalar(1); const toma = sube(t, MANOS - 0.35, 0.65); const AB = (s) => ({ loc: true, en: [s * 0.42, 0.55, 0.20], dedos: [s * 0.75, 0.45, 0.35], palma: [-s * 0.05, 0.9, 0.45], pose: 'abierta', codo: [s * 0.5, -1, -0.2] });
  const M = [0.02, 0.84, 0.33]; // donde se encuentran las dos manos
  const hombros = sube(t, PERO + 0.15, 0.3) * (1 - sube(t, w('nunca') + 0.35, 0.4));
  actuar(nino, t, [
    { ...ninoCamilla(-0.36), pos: [-0.36, 0.665, 0.12], giro: 0.10, cabeza: [0.02, 0.06, 0.0], cara: { boca: 0.1, ancho: 0.05, abre: 0.95, mira: [0.05, 0.02], luz: 0.35 }, manoD: REPOSA(-1), manoI: REPOSA(1) },
    { t: PERO + 0.05, d: 0.42, cabeza: [0.02, 0.06, -0.12], cara: { ceja: 0.7, pena: 0.3, boca: -0.15, ladeo: 0.5 }, manoD: AB(-1), manoI: AB(1) },
    { t: w('había'), d: 0.5, cabeza: [0.05, -0.04, -0.03], cara: { ceja: 0.2, boca: 0.05, ladeo: 0 }, manoD: REPOSA(-1), manoI: REPOSA(1) },
    { t: MANOS - 0.35, d: 0.5, cabeza: [0.02, 0.35, 0.10], cara: { boca: 0.6, ancho: 0.06, ceja: 0.3, mira: [0.2, 0.1] }, manoI: { en: M, dedos: [0.62, -0.12, 0.70], palma: [0.0, -1, -0.1], pose: 'copa', codo: [1, -0.2, -0.4] } },
  ], { parpadea: [3.9, 5.95], luego: (r) => { r.pos = [r.pos[0], r.pos[1] + 0.03 * hombros, r.pos[2]]; } }); nino.brilloOjos({ luz: 1.15 });
  const cerca = toma; const P0 = { pos: [0.44, 1.30, -0.82], giro: -0.22, inclina: 0.10 };
  actuar(papa, t, [
    { ...P0, cabeza: [0.06, -0.10, -0.03], cara: { boca: 0.75, ancho: 0.07, ceja: 0.2, abre: 0.92, mira: [-0.12, -0.15], luz: 0.35 } },
    { t: w('nunca'), d: 0.5, cara: { boca: 0.35, ceja: 0.5 } },
    { t: QUE - 0.1, d: 0.65, inclina: 0.13, cabeza: [0.06, -0.10, -0.07], cara: { pena: 0.9, ceja: 0.45, boca: -0.45, ancho: 0.05, abreBoca: 0.018, abre: 1, mira: [-0.10, -0.08] } },
    { t: NADIE - 0.1, d: 0.6, inclina: 0.18, cabeza: [0.20, -0.16, -0.12], cara: { pena: 1.2, ceja: 0.05, boca: -0.8, abreBoca: 0, abre: 0.62, mira: [-0.12, -0.30] } },
  ], { parpadea: [4.75] }); papa.brilloOjos({ luz: 1.8 });
  if (t > MANOS - 0.06) { // para el plano de las manos se sienta a su lado
    const m = [M[0] + 0.33 - 0.12 * cerca, M[1] + 0.145 - 0.070 * cerca, M[2] + 0.02 + 0.05 * cerca]; papa.posar({ pos: [0.62, 0.70, 0.0], giro: -0.15, inclina: 0.12, cabeza: [0.2, -0.4, 0], pies: [[0.46, 0.095, 0.70, -0.1], [0.82, 0.095, 0.70, 0.1]], rodillas: [[-0.1, 0.8, 1], [0.1, 0.8, 1]], cara: { pena: 0.8, boca: 0.2, abre: 0.7 }, manoD: { en: m, dedos: [-0.93, -0.12, 0.10], palma: [0.0, -1, 0.05], pose: mezclarMano(sube(t, REV - 0.1, 0.4)), codo: [-0.2, 0.2, -1] } });
  }
};
const A = [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.4, 0.26, -0.08]]; const mezclarMano = (k) => ({ d: mezclar(A, A.map((d) => [d[0] + 0.30, d[1] + 0.35, d[2] + 0.2, d[3]]), k), p: mezclar([[0.6, -0.3, 0.74], [0.4, -0.3, 0.86]], [[0.45, -0.6, 0.66], [0.1, -0.7, 0.7]], k) });
export const beat12 = armarBeat({
  id: 'beat_12',
  construir(ctx, { grupo }) {
    grupo.add(consultorio({ lado: 'ventana' })); luces(grupo, {}); const nino = crearPersona('nino').tono(1.1); const papa = crearPersona('papa').tono(1.24); const atril = new THREE.Group(); const me = metal(); const cartel = crearCartel(0, 0.62, 0.86); cartel.position.y = 1.72; const borroso = crearCartel(1, 0.62, 0.86).hoja; borroso.position.z = 0.0235; borroso.material.transparent = true; cartel.add(borroso);
    atril.add(cartel, caja(0.045, 1.9, 0.045, me, 0, 0.95, -0.05, 0.015), cilindro(0.24, 0.26, 0.04, me, 0, 0.02, -0.05)); atril.position.set(0.74, 0, 0.35); atril.rotation.y = -0.62; grupo.add(nino.grupo, papa.grupo, atril);
    return { nino, papa, atril, cartel, borroso, marcas: { rostros: [nino, papa], apoyos: [apoyoDe('atril', atril, 0)], superficies: [mesaMarca('piso', 0, 0, 2.5, 9, 9)] } };
  },
  planos: [
    { tipo: 'PM', en: 'Al', cuadros: [['12a', 'Se tapa el ojo sano', 1.1]], montar(e, camara, t) { e.borroso.material.opacity = 0; seTapa(e, t); e.nino.grupo.visible = true; enfocar(camara, viaje(t, [[0, [0.05, 1.66, 5.2], [0.12, 1.40, 0.1], 34], [MENOS, [0.10, 1.66, 5.05], [0.16, 1.42, 0.1], 34]])); } },
    { tipo: 'POV', en: 'menos', cuadros: [['12b', 'Lo que ve con ese ojo', 2.7]],
      montar(e, camara, t) { seTapa(e, t); e.nino.grupo.visible = false; e.borroso.material.opacity = 1; /* con ese ojo, lo pequeño ya se ve borroso desde «menos» */ const c = e.cartel; c.updateWorldMatrix(true, false); const q = (x, y, z) => c.localToWorld(new THREE.Vector3(x, y, z)).toArray(); enfocar(camara, viaje(t, [[MENOS - 0.06, q(-0.05, -0.03, 1.85), q(0, -0.075, 0), 34], [w('ese'), q(-0.03, -0.04, 1.77), q(0, -0.080, 0), 34], [PERO, q(0, -0.045, 1.68), q(0, -0.086, 0), 34]])); } },
    { tipo: 'PR', en: 'Pero', cuadros: [['12c', 'Se encoge de hombros', 3.65], ['12d', 'El papá entiende', 5.0]], ambiente: 0.28,
      montar(e, camara, t) { e.nino.grupo.visible = true; entiende(e, t); enfocar(camara, viaje(t, [[PERO - 0.06, [-0.04, 1.95, 4.75], [-0.03, 1.66, 0], 34], [w('había'), [-0.04, 1.98, 4.5], [0.0, 1.70, 0], 34], [NADIE, [0.34, 2.14, 2.6], [0.40, 2.17, -0.6], 34], [6, [0.36, 2.12, 2.35], [0.40, 2.13, -0.6], 34]])); } },
    { tipo: 'PD', en: 'llevó', cuadros: [['12e', 'Le toma la mano', 6.75]], ambiente: 0.28, montar(e, camara, t) { entiende(e, t); enfocar(camara, viaje(t, [[MANOS - 0.06, [0.15, 1.42, 2.0], [0.12, 0.77, 0.25], 34], [w.fin, [0.12, 1.36, 1.78], [0.10, 0.75, 0.28], 34]])); } },
  ],
});
