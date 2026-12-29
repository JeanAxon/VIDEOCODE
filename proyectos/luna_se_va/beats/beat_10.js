// Más lejos, la Luna ya no cubre al Sol y queda un anillo. Muy en el futuro, un último encaje exacto.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, paso, mez, parp, rebote, V, mzv } from '../utileria/tiempo.js';
import { crearPlaneta, crearEstrellas, crearLuces } from '../utileria/planeta.js';
import { crearBarrio } from '../utileria/casa.js';
import { crearSol, crearCorona, crearColina } from '../utileria/prop_b10.js';

const w = palabras('beat_10'), LEJOS = w('lejos'), CHICA = w('chica'), MENOS = w('menos'), FUTURO = w('En') - 0.08, ULTIMO = w('último'), TOTAL = w('total');
const CAM = V(0, 1.6, 15), OBJ = V(0, 2.95, 0), DISCO = V(0, 5.35, -6), RS = 2.3; // el Sol visto desde el suelo
const brilloCielo = (o, k) => { let n = o; while (n.parent) n = n.parent; n.backgroundIntensity = k; };
/** Coloca la Luna a una fracción f del camino al Sol: su tamaño aparente solo depende de esa distancia. */
const enLinea = (luna, f, corre = V()) => luna.grupo.position.copy(mzv(CAM, DISCO, f)).add(corre);
const RL = 1.3, justo = RL * 1.06 / RS, aparente = (k) => justo / k; // aparente(1) encaja exacto; aparente(0.8) deja anillo

function anillo({ sol, luna, barrio, l }, camara, t) {
  const seVa = paso(t, LEJOS - 0.05, CHICA + 0.3), asoma = rebote(t, MENOS - 0.12, 0.5, 1.4); l.sol.position.set(-3, 5, 7); l.sol.intensity = 2.2; l.contra.intensity = 2.4; l.ambiente.intensity = 0.9;
  enLinea(luna, aparente(mez(1.17, 0.8, seVa)), V(0, -0.72 * asoma, 0)); sol.grupo.position.copy(DISCO).add(V(0, 0.75 * asoma, 0)); sol.brillar(mez(0.75, 1, seVa)); barrio.position.set(-0.55, 0, 0); barrio.scale.setScalar(0.82);
  sol.actualizar({ mira: [0, mez(0, -0.42, asoma)], ladeo: 0.06 * asoma, gira: t * 0.1, gesto: { ojo: 1.05 * parp(t, 3.35), ceja: 0.9, cejaD: 0.3, rubor: 0.5, boca: { curva: 1, ancho: 0.18 } } });
  luna.actualizar({ mira: [0.05 * Math.sin(t * 2), mez(0, -0.38, asoma)], gesto: { ojo: mez(0.75, 1.15, seVa) * parp(t, 0.9, 2.2), ceja: mez(0.3, 1, seVa), pena: seVa, sudor: 0.9 * asoma, boca: { curva: mez(0.9, -0.6, seVa), ancho: mez(0.18, 0.12, seVa) } } });
  brilloCielo(sol.grupo, mez(0.42, 0.8, seVa)); camara(CAM, OBJ);
}
function ultimo({ sol, luna, corona, colina, l }, camara, t) {
  const llega = paso(t, FUTURO, ULTIMO + 0.12), noche = paso(t, ULTIMO - 0.55, ULTIMO + 0.25), luz = paso(t, ULTIMO + 0.12, TOTAL + 0.12), cierra = 1 - llega; l.sol.position.set(-3, 5, 7); l.sol.intensity = mez(2.2, 0.12, noche); l.contra.intensity = mez(2.4, 0.9, noche); l.ambiente.intensity = mez(0.9, 0.55, noche);
  enLinea(luna, aparente(1), V(2.9 * cierra, -1.1 * cierra, 0)); sol.grupo.position.copy(DISCO); sol.brillar(mez(1, 0.5, noche)); corona.position.copy(DISCO).add(V(0, 0, -0.4)); corona.brillar(luz * (0.94 + 0.06 * Math.sin(t * 6)), t * 0.04);
  sol.actualizar({ mira: [0.35 * cierra, 0.12 * cierra], gira: t * 0.1, gesto: { ojo: 0.95 * parp(t, 4.6), ceja: 0.7, pena: 0.7, rubor: 0.5, boca: { curva: 0.8, ancho: 0.17 } } });
  luna.actualizar({ mira: [-0.35 * cierra, -0.12 * cierra], ladeo: 0.06, gesto: { ojo: 0.9 * (1 - paso(t, TOTAL - 0.1, TOTAL + 0.1)) * parp(t, 5.2), ceja: 0.5, pena: 1, rubor: 0.35, llora: 0.7 * luz, boca: { curva: 0.9, ancho: 0.15 } } });
  brilloCielo(sol.grupo, mez(0.8, 0.05, noche)); const k = paso(t, FUTURO, w.fin); camara(mzv(CAM, V(0, 1.7, 14.2), k), OBJ);
}
export const beat10 = armarBeat({
  id: 'beat_10',
  construir(grupo) { const l = crearLuces(grupo, { desde: [-3, 5, 7] }); return { l, sol: crearSol(RS), luna: crearPlaneta('luna', RL, { halo: 0 }), barrio: crearBarrio(), corona: crearCorona(RS), colina: crearColina(), estrellas: crearEstrellas() }; },
  rotulos: [{ texto: 'EN UNOS 600|MILLONES DE AÑOS', de: w('seiscientos') - 0.05, a: ULTIMO + 0.25, y: 135, px: 60, color: '#ffd23f' }],
  globos: [{ texto: 'Te sobro.', de: MENOS + 0.1, a: FUTURO, x: 180, y: 108, px: 52, a_quien: (e) => e.sol.punto(-0.35, -0.55) }],
  planos: [
    { tipo: 'PM', en: 0, cielo: 0.7, ver: ['sol', 'luna', 'barrio'], montar: anillo },
    { tipo: 'PG', en: FUTURO, cielo: 0.8, ver: ['sol', 'luna', 'corona', 'colina', 'estrellas'], montar: ultimo },
  ],
});
