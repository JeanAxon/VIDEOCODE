// Posturas del beat 14: ella lee la amenaza en el celular, se tapa la boca, marca en el fijo y se lleva su auricular a la oreja.
// Todo depende de cuánto va cada gesto (0 a 1): el tiempo lo pone `beats/beat_14.js`.
import { V3, aV3, mez } from './malla.js';
import { mezclar } from './animar.js';
import { posarConTelefono, CARAS } from './elenco.js';
import { sostener, MOSTRAR } from './telefono.js';
import { conIndice, escalaDe } from './agarres.js';
import { brillo, llevar } from './actores.js';

/** Igual que MOSTRAR, con anular y meñique más estirados: por el canto asoman los cuatro dedos. */
const CUATRO = { d: [[0.20, 0.42, 0.62, 0.06], [0.18, 0.42, 0.62, 0.0], [0.14, 0.36, 0.54, -0.04], [0.06, 0.26, 0.42, -0.08]], p: MOSTRAR.p };
/** Celular agarrado con la pantalla a la vista: los dedos por detrás y el pulgar en el canto. */
const agarra = (M, s, cel, centro, mira, o = {}) => sostener(M, s, cel, { centro, mira, arriba: [0.05 * s, 1, -0.10], angulo: 1.30, baja: 0.055, q: [0.010, -0.052, 0.098], pose: CUATRO, codo: [0.5 * s, -1, 0.1], ...o });
/** La mano izquierda tapa la boca. */
export const tapaBoca = (M) => ({ en: M.punto([0.175, -0.355, 0.49]).toArray(), dedos: M.direccion([-0.86, 0.48, -0.10]).toArray(), palma: M.direccion([-0.10, 0.04, -1]).toArray(), pose: 'copa', codo: [0.7, -1, 0.1] });
/** Índice de la mano izquierda en `punto`. */
export const indiceIzq = (p, punto, { dedos, palma, ...o }) => ({ en: conIndice(punto, dedos, palma, { escala: escalaDe(p), lado: -1 }).toArray(), dedos, palma, pose: 'uno', ...o });
/** Pasa una mano pedida en el cuerpo al mundo. */
const aMundo = (p, r, m) => { const L = llevar(r.pos, r.giro || 0); return { ...m, loc: false, en: L.p(aV3(m.en).multiplyScalar(p.grupo.scale.y).toArray()), dedos: L.d(m.dedos), palma: L.d(m.palma), codo: L.d(m.codo) }; };
const cuelga = (M) => ({ en: [M.ficha.hombro[0] + 0.12, M.ficha.hombro[1] - (M.ficha.brazo[0] + M.ficha.brazo[1]) * 0.93, 0.07], dedos: [0, -1, 0.12], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.55, -0.6, -0.55] });
const arco = (m, k, v) => { const q = 4 * k * (1 - k); return { ...m, en: m.en.map((x, i) => x + v[i] * q) }; };
const luzCel = (n) => { n.brillo.position.copy(n.celular.localToWorld(V3(0, 0.22, 0.42))); n.brillo.intensity = 0.30; }; // más cerca, blanqueaba la mano

export const SITIO = [-0.72, -2.75]; export const CONS = [-1.20, -3.48];
/** Mira el celular. alza: lo sube a la vista; susto: se echa atrás; tapa: la mano a la boca; decide: levanta los ojos hacia el fijo. */
export function lee(n, t, { alza = 1, susto = 0, tapa = 0, decide = 0, parpadea = [] }) {
  const M = n.madre; const tm = 0.003 * Math.sin(t * 43) * (0.4 + susto); const cara = mezclar(mezclar({ ...CARAS.duda, mira: [-0.30, -0.26] }, { ...CARAS.terror, mira: [-0.30, -0.26], abreBoca: 0.035 }, susto), { ...CARAS.valor, mira: [0.55, -0.12], abreBoca: 0 }, decide); cara.abreBoca *= 1 - tapa;
  posarConTelefono(M, t, { pos: SITIO, giro: 0.02, inclina: 0.05 - 0.07 * susto, cabeza: [mez(0.16, 0.08, susto), mez(-0.26, 0.10, decide), 0.03], cara }, { parpadea, manos: (r) => ({
    manoD: agarra(M, -1, n.celular, V3(SITIO[0] - 0.30 + tm, mez(1.52, 1.80, alza) + tm, SITIO[1] + 0.54), [0.12, mez(0.45, 0.16, alza), 1]), manoI: arco(mezclar(aMundo(M, r, cuelga(M)), tapaBoca(M), tapa), tapa, [0.10, 0, 0.16]) }) });
  brillo(M, { luz: 0.85, reflejo: 0.9 }); luzCel(n); n.alumbrar(SITIO[0] + 0.45, SITIO[1] + 1.45);
}
/** Auricular acostado en la consola, a la derecha del fijo: así se ve que ya descolgó antes de marcar. */
const MESA = { centro: V3(-0.78, 1.442, -4.16), mira: V3(0, -1, 0), arriba: V3(0.06, 0, -1) };
const AGARRE = { d: [[0.70, 0.80, 0.45, 0.05], [0.72, 0.84, 0.46, 0.0], [0.76, 0.88, 0.48, -0.04], [0.84, 0.92, 0.5, -0.09]], p: [[0.55, -0.72, 0.42], [-0.05, -0.62, 0.78]] };
/** k: 0 en la mesa, 1 en la oreja izquierda. Coloca el auricular y devuelve la mano que lo lleva. */
function auricular(M, fijo, k) {
  const q = 4 * k * (1 - k); return sostener(M, 1, fijo.auricular, { centro: MESA.centro.clone().lerp(M.punto([0.565, -0.15, 0.13]), k).add(V3(0.10 * q, 0.02 * q, 0.20 * q)), mira: MESA.mira.clone().lerp(M.direccion([-1, -0.06, -0.20]), k).toArray(), arriba: MESA.arriba.clone().lerp(M.direccion([-0.05, 0.95, -0.28]), k).toArray(), angulo: 0.95, pose: AGARRE, codo: [0.8, -1, 0.25] });
}
/** Con el celular abierto en la derecha, marca con la izquierda y luego levanta el auricular. */
export function enElFijo(e, n, t, { tecla = [1, 1], alza = 0.05, suelta = 0, sube = 0, foto = 0, habla = 0, baja = 0, parpadea = [] }) {
  const M = n.madre; const giro = 0.64; const pos = [mez(CONS[0] - 0.27, CONS[0], suelta), CONS[1]]; const L = llevar([pos[0], 0, pos[1]], giro); const cara = mezclar({ ...CARAS.valor, mira: [0.34, -0.36], abreBoca: 0 }, { ...CARAS.valor, mira: [0.62, 0.02], pena: 1.0 }, foto); cara.abreBoca = 0.034 * habla;
  posarConTelefono(M, t, { pos, giro, inclina: 0.06 * (1 - sube), cabeza: [mez(0.22, 0.03, sube), mez(0.16, 0.26, foto), -0.03 * sube], cara }, { parpadea, manos: () => {
    const lleva = auricular(M, e.fijo, sube); const D = { dedos: [-0.10, -0.66, -0.74], palma: [-0.15, -0.74, 0.62], codo: [0.7, -0.8, 0.2] };
    return { manoD: agarra(M, -1, n.celular, V3(...L.p([-0.36, 1.90 - 0.16 * baja, 0.44])), L.d([0.10, 0.12 + 0.2 * baja, 1])), manoI: suelta < 1 ? arco(mezclar(indiceIzq(M, n.tecla(...tecla, alza), D), lleva, suelta), suelta, [0, 0.07, 0.04]) : lleva }; } });
  e.fijo.unir(mez(0.02, 0.14, sube), mez(0.20, 0.22, sube)); brillo(M, { luz: 0.85, reflejo: 0.9 }); luzCel(n); n.alumbrar(pos[0] + 1.05, pos[1] + 1.15);
}
