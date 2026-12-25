// 10 · El mismo hombre cambia de disfraz: falso abogado, falso policía. Los tenis no cambian.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { sujetarTarjeta } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { disfraces } from '../utileria/disfraces.js';
import { posarEl, habla, boca, ABAJO_I, PARTIDO } from '../utileria/llamada.js';
import { LADO, CAM_PARTIDA } from './beat_09.js';
import { cosasBolso } from './beat_08.js';

const w = palabras('beat_10'); const PONE = 0.30; const QUITA = w('o') - 0.02; const GORRA = w('un', 2) - 0.02; const HABLA = w('Habla'); const PAGA = w('pagues'); const PREG = w('preguntas');
const cuarto = (e) => { e.lado('gris'); e.sueter.poner(); e.hilo.visible = e.mesa.visible = e.monitor.visible = false; e.lGris.pantalla.intensity = 0; };
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const O = e.otro;
  const casa = (t, pose, o = {}) => { e.lado('dia', { madre: true, celular: true }); const B = cosasBolso(e); B.tar.visible = true; e.pantalla.reloj(48 + t); posarConTelefono(M, t, { pos: LADO, ...pose }, { oreja: e.celular, ...o }); brillo(M); return B; };
  /** La tarjeta en su mano izquierda, a la vista. */
  const conTarjeta = (c, giro = -0.12) => () => { const T = e.bolso.tar; T.visible = true; T.position.set(...c); T.rotation.set(-0.10, giro, 0.08); T.updateMatrixWorld(true); return { manoI: sujetarTarjeta(M, 1, T, { codo: [0.8, -1, -0.1] }) }; };
  return armarBeat({
    id: 'beat_10', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'FALSO ABOGADO', de: PONE + 0.52, a: QUITA + 0.08, y: 140, px: 68, ...COLORES.rojo }, { texto: 'FALSO POLICÍA', de: GORRA + 0.24, a: PAGA - 0.10, y: 140, px: 68, ...COLORES.rojo }],
    planos: [
      { ...plano({ tipo: 'PM', en: 'Entonces' }, (camara, t) => {
        const V = ventana(e); const z = sube(t, 0, 0.42); const pone = gesto(t, PONE, 0.50, 0.55); const quita = sube(t, QUITA, 0.34); const cae = gesto(t, GORRA, 0.40, 0.7); const nudo = gesto(t, w('abogado') - 0.22, 0.34, 0.5) * (1 - sube(t, QUITA - 0.10, 0.28)); const jala = Math.sin(lim((t - w('abogado') - 0.06) / 0.36) * Math.PI * 2) * 0.014; const mando = gesto(t, w('policía') + 0.05, 0.40, 0.6); const mete = sube(t, PONE + 0.12, 0.22) * (1 - sube(t, PONE + 0.42, 0.30));
        const el = (cam2) => {
          cuarto(e); const D = disfraces(e); D.saco(t < QUITA ? pone : 1 - quita); D.gorra(cae); const golpe = 0.05 * Math.sin(lim((t - GORRA - 0.30) / 0.30) * Math.PI);
          posarEl(e, t, { pos: [0, 0], giro: mez(-0.10, 0.06, lim(mando)), inclina: 0.05 * mete - 0.03 * mando, cabeza: [0.03 + golpe + 0.05 * nudo, 0.04, 0.04 * nudo], cara: { boca: mez(0.35, -0.35, lim(cae)), ancho: 0.060 }, manoI: ABAJO_I }, { respira: 0.5, manos: () => {
            const T = (v) => O.torso.localToWorld(V3(...v)).toArray(); const base = { en: T([0.40, 0.02, 0.10]), dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] }; const manga = { en: T([0.62, 0.62, 0.36]), dedos: [0.7, 0.45, 0.5], palma: [0.1, -1, 0.3], pose: 'abierta', codo: [0.8, -0.8, -0.2] }; const n = D.nudo(); const enNudo = { en: [n.x + 0.105, n.y - 0.165 + jala, n.z + 0.085], dedos: [-0.55, 0.80, -0.10], palma: [-0.35, -0.1, -0.95], pose: 'lapiz', codo: [0.8, -0.9, 0.1] }; const cintura = { en: T([0.42, 0.16, 0.16]), dedos: [-0.75, -0.45, 0.25], palma: [-0.55, 0.1, -0.7], pose: 'puño', codo: [1, 0.1, -0.35] };
            return { manoI: mezclar(mezclar(mezclar(base, manga, mete), enNudo, lim(nudo)), cintura, mando) }; } });
          return cam2(...viaje(t, [[0, [0.05, 1.95, 5.6], [0.05, 1.56, 0], 34], [0.82, [0.03, 1.95, 5.3], [0.03, 1.60, 0], 34], [1.24, [0.05, 0.95, 3.0], [0.02, 0.62, 0.1], 34], [w('falso') - 0.02, [0.05, 1.00, 2.9], [0.02, 0.66, 0.1], 34], [w('abogado') + 0.02, [0.03, 2.44, 3.60], [0.02, 2.46, 0.1], 34], [QUITA, [0.03, 2.45, 3.50], [0.02, 2.48, 0.1], 34], [GORRA + 0.26, [0.02, 2.55, 4.5], [0.02, 2.76, 0], 34], [w('policía') + 0.22, [0.02, 2.55, 4.4], [0.02, 2.76, 0], 34], [w('policía') + 0.76, [0.05, 0.92, 3.1], [0.02, 0.50, 0.1], 34], [HABLA, [0.05, 0.90, 2.9], [0.02, 0.48, 0.1], 34]]));
        };
        if (z >= 1) { el(camara); return; } V.pintar(el, 0.20); casa(t, { giro: 0.30, cabeza: [0.05, 0.14, 0.05], cara: { ...CARAS.duda, mira: [0.42, 0] } }, { manos: conTarjeta([LADO[0] + 0.24, 1.72, LADO[1] + 0.40]) });
        const c = camara(...CAM_PARTIDA); c.updateMatrixWorld(true); V.poner(c, { x: mez(PARTIDO.x, 360, z), y: mez(PARTIDO.y, 640, z), alto: mez(PARTIDO.alto, LLENA, z), giro: -0.10 * (1 - z) });
      }), ambiente: (t) => (t < 0.42 ? 0.34 : 0.20) },
      plano({ tipo: 'PG', en: 'Habla' }, (camara, t) => {
        const V = ventana(e); const crece = sube(t, HABLA - 0.02, 0.95); const senala = gesto(t, w('muy') - 0.05, 0.40, 0.6); const enc = sube(t, HABLA + 0.05, 0.8);
        V.pintar((cam2) => { cuarto(e); disfraces(e).gorra(1); posarEl(e, t, { pos: [0, 0.15], giro: -0.10, inclina: 0.10 + 0.13 * crece, cabeza: [0.10 + 0.05 * Math.sin(t * 5.1), -0.05, 0.02], cara: boca(habla(t, HABLA, PAGA + 0.1, 0.052), { boca: -0.6, ancho: 0.066 }) }, { respira: 0.5, manos: () => { const T = (v) => O.torso.localToWorld(V3(...v)).toArray(); const cintura = { en: T([0.42, 0.16, 0.16]), dedos: [-0.75, -0.45, 0.25], palma: [-0.55, 0.1, -0.7], pose: 'puño', codo: [1, 0.1, -0.35] }; const dedo = { en: T([0.34, 0.60, 0.50]), dedos: [-0.42, 0.10, 0.90], palma: [-0.7, -0.6, -0.2], pose: 'uno', codo: [0.8, -1, -0.1] }; return { manoI: mezclar(cintura, dedo, senala) }; } });
          cam2(...viaje(t, [[HABLA, [-0.05, 1.45, 4.5], [0.0, 1.98, 0], 34], [PAGA, [-0.08, 1.55, 3.0], [0.0, 2.28, 0.1], 34]])); }, 0.20);
        casa(t, { giro: mez(0.30, 0.12, enc), inclina: 0.16 * enc, cabeza: [mez(0.0, 0.16, enc), 0.06, 0.06 + 0.06 * enc], cara: { ...CARAS.susto, abreBoca: 0, linea: 1, boca: -0.6, pena: 1.15, abre: 1.06, mira: [0.36, 0.20] } }, { manos: conTarjeta([LADO[0] + 0.20, mez(1.74, 1.68, enc), LADO[1] + 0.42]), parpadea: [4.95] });
        const c = camara(...viaje(t, [[HABLA, [0.0, 1.35, 4.1], [0.0, 1.62, -1.9], 34], [PAGA, [0.14, 1.20, 4.5], [0.14, 1.62, -1.9], 34]])); V.poner(c, { x: mez(494, 470, crece), y: mez(722, 740, crece), alto: mez(880, 960, crece), giro: -0.10, ladeo: 0.02 * crece });
      }),
      plano({ tipo: 'PP', en: 'pagues' }, (camara, t) => {
        const ab = sube(t, w('más') - 0.10, 0.22) * (1 - sube(t, PREG + 0.20, 0.14)); const corta = gesto(t, PREG + 0.18, 0.26, 0.8); const s = lim(corta); const al = sube(t, w('hacer') - 0.12, 0.38);
        casa(t, { pos: [-0.35, -1.9], giro: 0.10, inclina: 0.03 - 0.06 * s, cabeza: [mez(0.20, 0.02, al) - 0.03 * s, mez(0.20, 0.0, al), 0.04 + 0.05 * s], cara: { ceja: mez(0.4, 0.9, al), cejaI: 0.3 * (1 - al), pena: mez(0.6, 0.9, Math.max(al * 0.4, s)), abre: mez(1.0, 1.12, al) + 0.06 * s, boca: mez(-0.2, -0.6, s), ancho: mez(0.056, 0.046, s), ...boca(0.040 * ab, { dientes: 0.6 }), mira: [mez(0.42, 0.06, al), mez(-0.40, 0.03, al)], luz: 0.3 } }, { manos: conTarjeta([-0.06, mez(1.93, 1.86, al), -1.50]), parpadea: [PREG + 0.42] }); brillo(M, { reflejo: 1.4 });
        camara(...viaje(t, [[PAGA, [0.0, 2.28, 0.95], [-0.20, 2.13, -1.8], 34], [PREG, [-0.08, 2.28, 0.72], [-0.24, 2.16, -1.8], 34], [w.fin, [-0.10, 2.28, 0.62], [-0.25, 2.16, -1.8], 34]]));
      }),
    ],
  });
}
void PECHO;
