// 06 · Otra tarde, sin copiar ninguna voz: un hombre de gris con un gafete en blanco llama al teléfono fijo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO } from '../utileria/elenco.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { otraTarde, CONSOLA } from '../utileria/otra_tarde.js';
import { crearGafete, prender } from '../utileria/gafete.js';
import { posarEl, habla, boca, auricularEnMano, PARTIDO } from '../utileria/llamada.js';

const w = palabras('beat_06'); const TOMA = 0.66; const CORTE = w('ninguna'); const ACERCA = w('Un') - 0.10;
/** Sitio de ella junto a la consola y del teléfono fijo, en 06 y 07. */
export const JUNTO = [-0.40, -3.58];
export const gafeteDe = (e) => { if (!e.gafete) { e.gafete = crearGafete(); prender(e.gafete, e.otro); e.extras.push(e.gafete, { set visible(v) { if (!v) e.otro.cordones.visible = true; } }); e.gafete.visible = false; } return e.gafete; };
/** El cuarto gris de 06 y 07: él, sin el suéter rojo, que cuelga detrás sin usar. */
export const cuartoSinCopia = (e) => { e.lado('gris'); e.sueter.poner(); e.hilo.visible = e.mesa.visible = e.monitor.visible = false; e.lGris.pantalla.intensity = 0; const T = otraTarde(e); T.perchero.visible = true; T.perchero.position.set(0.42, 0, -0.55); gafeteDe(e).visible = true; e.otro.cordones.visible = false; /* guardados: se confundían con la cinta del gafete */ };
/** Él del 06 al 07: pecho y boca, con el gafete a la vista. */
export const CERCA = [[0.02, 2.02, 2.62], [0.0, 1.90, 0.3], 34];
export const LEJOS = [[0.24, 2.0, 6.3], [0.24, 1.52, 0], 34];

export function crear(e) {
  const plano = planoCon(e);
  return armarBeat({
    id: 'beat_06', construir: construirCon(e), ambiente: 0.30,
    rotulos: [{ texto: 'TAMBIÉN SIN COPIA', de: 0, a: w('Un') - 0.05, y: 140, px: 60, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PD', en: 'El' }, (camara, t) => {
        const T = otraTarde(e); const M = T.madre; e.lado('dia'); T.casa(); const k = sube(t, TOMA + 0.16, 0.78); const va = sube(t, 0.10, 0.52); const gira = sube(t, TOMA + 0.25, 0.8); const suena = t < 0.52 ? 1 : 0;
        posarConTelefono(M, t, { pos: JUNTO, giro: mez(-0.85, 0.10, gira), inclina: mez(0.16, 0.0, gira), cabeza: [mez(0.25, 0.02, gira), mez(-0.10, 0.05, gira), 0.03], cara: { boca: 0.45, ancho: 0.066, linea: 1, abre: 0.95, ceja: 0.25, mira: [mez(-0.2, 0.05, gira), mez(-0.3, 0, gira)], ...(t > 1.35 ? boca(habla(t, 1.42, 1.95, 0.030), { boca: 0.5, ancho: 0.062 }) : {}) } }, { parpadea: [1.25], respira: 0.4,
          manos: () => { const m = auricularEnMano(M, e.fijo, k); if (va < 1) { const d = V3(0.34, 0.16, 0.20).multiplyScalar(1 - va); m.en = V3(...m.en).add(d).toArray(); } return { manoD: m }; } });
        if (suena) { const j = Math.sin(t * 95) * lim((0.50 - t) / 0.08); e.fijo.auricular.position.y += 0.007 * Math.abs(j); e.fijo.auricular.rotateX(0.030 * j); e.fijo.rotation.z = 0.006 * j; } else e.fijo.rotation.z = 0;
        e.fijo.unir(mez(0.02, 0.22, k), 0.16 * k); brillo(M);
        camara(...viaje(t, [[0, [-1.36, 1.78, -2.45], [-0.95, 1.60, -4.17], 34], [TOMA + 0.05, [-1.30, 1.80, -2.35], [-0.92, 1.64, -4.17], 34], [1.06, [-0.82, 2.16, -0.75], [-0.68, 2.24, -3.8], 34], [1.55, [0.10, 2.32, -0.25], [-0.42, 2.14, -3.6], 34], [CORTE, [0.10, 2.32, -0.40], [-0.42, 2.15, -3.6], 34]]));
      }),
      plano({ tipo: 'PG', en: 'ninguna' }, (camara, t) => {
        const T = otraTarde(e); const M = T.madre; const V = ventana(e); const z = sube(t, ACERCA, 0.62); const entra = gesto(t, CORTE - 0.06, 0.42, 0.5); const ab = habla(t, w('dice') + 0.1, w('y') - 0.05, 0.042); const son = sube(t, w('desconocido') - 0.1, 0.4);
        const el = (cam2) => { cuartoSinCopia(e); gafeteDe(e).escribir(0); posarEl(e, t, { pos: [-0.16 + 0.16 * z, 0], giro: mez(0.18, 0.02, z), cabeza: [0.02, mez(0.10, 0.0, z), 0.03 + 0.05 * son], cara: boca(ab, { boca: 0.55 + 0.25 * son, ancho: 0.070 + 0.008 * son }) }); return cam2(...viaje(t, [[CORTE, ...LEJOS], [ACERCA, [0.20, 2.0, 5.9], [0.20, 1.54, 0], 34], [ACERCA + 0.75, ...CERCA], [w('abuela'), [0.02, 2.01, 2.42], [0.0, 1.885, 0.3], 34]])); };
        if (z >= 1) { el(camara); return; } V.pintar(el, 0.20); e.lado('dia'); T.casa();
        posarConTelefono(M, t, { pos: JUNTO, giro: 0.16, cabeza: [0.03, 0.10, 0.05], cara: { boca: 0.35, ancho: 0.064, linea: 1, abre: 0.96, ceja: 0.35, mira: [0.35, 0.0] }, manoI: { ...PECHO, en: [0.06, 0.24, 0.31], dedos: [-1, 0.10, 0.10] } }, { manos: () => ({ manoD: auricularEnMano(M, e.fijo, 1) }), parpadea: [2.7] }); e.fijo.unir(0.22, 0.16); brillo(M);
        const c = camara([0.24, 2.0, 2.45], [0.24, 1.70, -3.58], 34); V.poner(c, { x: mez(mez(980, PARTIDO.x, entra), 360, z), y: mez(PARTIDO.y, 640, z), alto: mez(PARTIDO.alto, LLENA, z), giro: mez(-0.75, -0.10, entra) * (1 - z) });
      }),
      plano({ tipo: 'PP', en: 'abuela' }, (camara, t) => {
        const T = otraTarde(e); const M = T.madre; e.lado('dia'); T.casa(); const luz = gesto(t, w('abuela') + 0.04, 0.42, 0.9); const re = sube(t, w('sabes') - 0.06, 0.55); const du = sube(t, w('pregunta'), 0.3) * (1 - re); const s = lim(luz);
        posarConTelefono(M, t, { pos: JUNTO, giro: mez(0.10, -0.42, re), inclina: 0.03 * luz + 0.03 * re, cabeza: [mez(0.02, 0.16, re) - 0.05 * luz * (1 - re), mez(0.05, -0.34, re), 0.03 + 0.10 * luz], cara: { boca: mez(0.35, 0.95, s), ancho: mez(0.062, 0.088, s), abreBoca: 0.034 * s * (1 - 0.75 * re), linea: 0, dientes: 1, arriba: 0.3, abre: mez(0.96, 1.08, s) - 0.10 * re, abajo: 0.25 * s, ceja: mez(0.3, 0.75, s), pena: 0.2 * re, cejaI: 0.3 * du, mira: [mez(0.10, -0.42, re), mez(0.06, -0.28, re)], luz: 0.35 }, manoI: mezclar({ ...PECHO, en: [0.06, 0.24, 0.31], dedos: [-1, 0.10, 0.10] }, PECHO, s) }, { manos: () => ({ manoD: auricularEnMano(M, e.fijo, 1) }), parpadea: [5.6] }); e.fijo.unir(0.22, 0.16); brillo(M, { reflejo: 1.1 + 0.4 * s });
        const R = T.retrato.position; camara(...viaje(t, [[w('abuela'), [-0.05, 2.42, -0.95], [-0.40, 2.30, -3.58], 34], [w('sabes'), [-0.08, 2.42, -1.12], [-0.40, 2.31, -3.58], 34], [w('quién') + 0.30, [-1.12, 1.92, -2.15], [R.x + 0.10, R.y + 0.30, R.z + 0.1], 34], [w.fin, [-1.16, 1.90, -2.35], [R.x + 0.07, R.y + 0.29, R.z + 0.1], 34]]));
      }),
    ],
  });
}
void CONSOLA;
