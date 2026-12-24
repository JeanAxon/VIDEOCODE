// La misma idea en el hospital: la linterna llega y las dos pupilas se cierran a la vez.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, gesto, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, banqueta, luces } from '../utileria/lugares.js';
import { crearLinterna } from '../utileria/objetos_policoria.js';
import { sujetarLapiz } from '../utileria/agarres.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { ninoCamilla, MANOS_MUSLOS, enfocar } from '../utileria/poses.js';

const w = palabras('beat_07'); const ALUM = w('alumbraron'); const OJO = w('ojo'); const LAS = w('Las'); const DOS = w('dos'); const RAR = w('rareza'); const POLI = w('policoria');
const X = -0.20; const LLEGA = LAS + 0.05;
const actua = (e, t) => {
  const { nino, medico, papa, lin, haz } = e; e.sala.suero.visible = t < RAR - 0.3; medico.grupo.visible = lin.visible = e.asiento.visible = true; const baja = sube(t, w('es') - 0.1, 0.7); const cierra = sube(t, DOS, 0.7);
  actuar(nino, t, [
    { ...ninoCamilla(X), ...MANOS_MUSLOS(), cabeza: [-0.04, 0.10, 0.02], cara: { ceja: 0.5, boca: -0.1, ancho: 0.045, abre: 0.95, mira: [0.16, -0.04] } },
    { t: ALUM - 0.1, d: 0.45, cabeza: [-0.06, 0.05, 0.03], cara: { ceja: 0.75, boca: 0, ancho: 0.032, abreBoca: 0.035, abre: 1, mira: [0.08, 0] } },
    { t: LAS - 0.5, d: 0.4, cabeza: [-0.03, 0.02, 0], cara: { ceja: 0.6, mira: [0, 0] } },
    { t: w('eso'), d: 0.35, cara: { ceja: 0.9, abreBoca: 0.02, ancho: 0.04 } },
    { t: RAR + 0.1, d: 0.4, cabeza: [-0.04, 0.28, 0.02], cara: { mira: [0.28, 0.08], boca: 0.1 } },
    { t: POLI + 0.25, d: 0.45, cabeza: [-0.04, -0.30, -0.04], cara: { mira: [-0.30, 0.10], abreBoca: 0.0, boca: 0.35, ancho: 0.055 } },
    { t: w('verdadera') + 0.35, d: 0.45, cabeza: [-0.06, 0.03, 0.05], cara: { mira: [0, 0], boca: 0.9, ancho: 0.072, ceja: 0.7 } },
  ], { parpadea: [0.55, 6.70] });
  nino.expresar({ ...nino.expresion, luz: mezclar(0.02, 1, cierra) }); const ojo = nino.punto('ojoI'); const enOjo = sube(t, LLEGA - 0.25, 0.4);
  nino.brilloOjos({ luz: 1.0 + 0.3 * enOjo, ventana: [-0.8, 1.1, 0.7], lampInt: enOjo * (1 - baja), lampara: [0.62, 0.5, 1], dirLuz: mezclar([-0.5, 0.6], [0.5, 0.6], enOjo) }); nino.ojoI.globo.u.uCoral.value = sube(t, DOS - 0.05, 0.35) * (1 - sube(t, w('es') + 0.3, 0.4));
  // la luz recorre la cara de abajo hacia arriba y se queda en el ojo
  const cruza = sube(t, OJO - 0.1, LLEGA - OJO + 0.1); const mejilla = nino.punto([-0.16, -0.30, 0.36]); const meta = mejilla.lerp(ojo, cruza);
  const bajaMano = t >= RAR - 0.262 ? sube(t, w('es') - 0.55, 0.55) : baja; // en el último plano la mano ya viene abajo: no roza el subtítulo
  const k = gesto(t, 0.05, 0.8, 0.5); const en = mezclar(mezclar([0.86, 1.02, 0.98], [0.52 - 0.27 * sube(t, OJO - 0.1, 0.3), 1.42 - 0.10 * sube(t, OJO - 0.1, 0.3) + 0.09 * cruza, 0.92], k), [0.80, 0.98, 0.92], bajaMano); const hacia = mezclar(meta.toArray(), [0.2, 0.9, 0.2], bajaMano);
  const m = sujetarLapiz(lin, { en, hacia, dedos: [-0.55, 0.62, -0.56], palma: [-0.55, -0.15, -0.82] });
  medico.posar({ pos: [0.66, 0.70, 1.42], giro: Math.PI + 0.28, inclina: 0.10 - 0.08 * baja, cabeza: [0.14 - 0.06 * baja, 0.04, -0.04 + 0.06 * baja], cara: {}, manoD: { ...m, codo: [0.9, -0.8, 0.35], estira: 1.12 }, manoI: { loc: true, en: [0.2, 0.2, 0.45], dedos: [-0.1, 0, 1], palma: [0, -1, 0] }, pies: [[0.86, 0.09, 1.0, 3.2], [0.42, 0.09, 1.0, 3.4]] });
  haz.position.copy(lin.position); haz.target.position.copy(meta); haz.target.updateMatrixWorld(); haz.intensity = 4.2 * sube(t, ALUM, 0.35) * (1 - baja); lin.foco.visible = t > ALUM && baja < 0.5; e.l.sol.intensity = 1.9;
  const pa = sube(t, w('es') - 0.1, 0.8); papa.grupo.visible = pa > 0.01;
  actuar(papa, 0, [{ pos: [-1.94 + 0.92 * pa, 1.20, -0.80], pies: [[-2.09 + 0.92 * pa, 0.09, -0.77, 0.3], [-1.77 + 0.92 * pa, 0.09, -0.82, 0.3]], giro: 0.30, inclina: 0.24, cabeza: [0.04, 0.10, -0.10], cara: { ceja: 0.9, abre: 1, boca: 0, ancho: 0.034, abreBoca: 0.035, mira: [0.16, -0.12], luz: 0.3 }, manoI: { loc: true, en: [0.30, 0.30, -0.24], dedos: [-0.6, -0.7, -0.2], palma: [0, 0, -1], pose: 'relajada', codo: [1, -0.2, -0.6] } }]); papa.brilloOjos({ luz: 1.7 });
};
const deOjo = (nino, d) => { const o = nino.punto('ojoI'); const f = nino.direccion([0, 0, 1]); return [[o.x + f.x * d + 0.005, o.y + f.y * d * 0.9 + 0.012, o.z + f.z * d], [o.x + 0.004, o.y - 0.012, o.z], 34]; };
export const beat07 = armarBeat({
  id: 'beat_07',
  construir(ctx, { grupo }) {
    const sala = consultorio(); grupo.add(sala); const l = luces(grupo, {}); const nino = crearPersona('nino'); const medico = crearPersona('medico'); const papa = crearPersona('papa').tono([1.47, 1.38, 1.28]); const lin = crearLinterna(); const asiento = banqueta(0.62); asiento.position.set(0.66, 0, 1.42); grupo.add(nino.grupo, medico.grupo, papa.grupo, lin, asiento); const haz = new THREE.SpotLight('#ffedc4', 0, 3, 0.17, 0.8, 1.0); grupo.add(haz, haz.target);
    return { sala, nino, medico, papa, lin, l, haz, asiento, marcas: { rostros: [nino, papa], apoyos: [apoyoDe('banqueta', asiento, 0)], superficies: [mesaMarca('piso', 0, 0, 2.5, 9, 9)] } };
  },
  rotulos: [{ texto: 'POLICORIA|VERDADERA', de: POLI + 0.05 }],
  planos: [
    { tipo: 'OTS', en: 'Los', cuadros: [['07a', 'Llega la linterna', 1.3]], ambiente: 0.27, montar(e, camara, t) { actua(e, t); enfocar(camara, viaje(t, [[0, [0.12, 2.06, 4.5], [0.12, 1.46, 0.3], 32], [OJO, [-0.02, 2.00, 4.2], [0.06, 1.46, 0.3], 32]])); } },
    { tipo: 'PP', en: 'ojo', cuadros: [['07b', 'La luz cruza su cara', 2.7]], montar(e, camara, t) { actua(e, t); e.medico.grupo.visible = true; e.medico.cabeza.visible = false; e.medico.torso.visible = false; const c = e.nino.punto([0, 0, 0]); enfocar(camara, viaje(t, [[OJO - 0.06, [c.x - 0.12, c.y + 0.02, 2.75], [c.x + 0.06, c.y - 0.08, 0], 34], [LAS, [c.x - 0.02, c.y + 0.02, 2.05], [c.x + 0.10, c.y - 0.04, 0], 34]])); } },
    { tipo: 'PD', en: 'Las', cuadros: [['07c', 'Antes de la luz', 3.85], ['07d', 'Las dos responden', 5.2]], montar(e, camara, t) { actua(e, t); e.medico.grupo.visible = e.lin.visible = e.asiento.visible = false; enfocar(camara, viaje(t, [[LAS - 0.06, ...deOjo(e.nino, 0.80)], [DOS + 0.7, ...deOjo(e.nino, 0.66)], [6, ...deOjo(e.nino, 0.64)]])); } },
    { tipo: 'PR', en: 'rareza', antes: 0.26, cuadros: [['07e', 'Policoria verdadera', 8.0]], montar(e, camara, t) { e.medico.cabeza.visible = e.medico.torso.visible = true; actua(e, t); /* el papá se asoma al lado del niño, no detrás */ enfocar(camara, viaje(t, [[RAR - 0.3, [-0.30, 2.06, 4.7], [-0.32, 1.86, 0], 34], [POLI + 0.1, [-0.35, 2.10, 5.5], [-0.37, 1.93, 0], 34], [w.fin, [-0.38, 2.08, 5.0], [-0.42, 1.90, 0], 34]])); } },
  ],
});
