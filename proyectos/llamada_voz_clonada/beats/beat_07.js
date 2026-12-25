// 07 · Ella misma le da el nombre: su mano sale por la pantalla y escribe CARLITOS en el gafete en blanco.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar } from '../utileria/animar.js';
import { posarConTelefono, enPie, PECHO } from '../utileria/elenco.js';
import { escribirCon } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { otraTarde } from '../utileria/otra_tarde.js';
import { crearPlumon } from '../utileria/gafete.js';
import { posarEl, habla, boca, auricularEnMano, manoEnCara, ABAJO_I } from '../utileria/llamada.js';
import { JUNTO, gafeteDe, cuartoSinCopia } from './beat_06.js';

const w = palabras('beat_07'); const ESCRIBE = w('Carlitos') - 0.10; const LEE = w('Desde');
export function crear(e) {
  const plano = planoCon(e); const plumon = () => e.plumon || (e.plumon = e.extra(crearPlumon(), e.gris));
  /** Ella en su casa, con el auricular. */
  const ella = (t, pose, manos = () => ({}), pos = JUNTO, o = {}) => { const T = otraTarde(e); const M = T.madre; e.lado('dia'); T.casa(); posarConTelefono(M, t, { pos, ...pose }, { manos: () => ({ manoD: auricularEnMano(M, e.fijo, 1), ...manos(M) }), ...o }); e.fijo.unir(0.22, 0.16); brillo(M, { reflejo: 1.4 }); return M; };
  return armarBeat({
    id: 'beat_07', construir: construirCon(e), ambiente: 0.30,
    rotulos: [{ texto: 'EL NOMBRE|SE LO DISTE TÚ', de: LEE + 0.04, a: w('llama') + 0.22, y: 128, px: 60, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PP', en: 'Entonces' }, (camara, t) => {
        const b1 = sube(t, 0.18, 0.22); const b2 = sube(t, 0.62, 0.24); const b3 = sube(t, 1.02, 0.22); const s = gesto(t, w('susto') - 0.12, 0.40, 0.7); const di = habla(t, w('preguntas') + 0.1, w('Carlitos') - 0.05, 0.036); const mx = mez(mez(mez(0.05, -0.55, b1), 0.55, b2), -0.35, b3); const my = mez(mez(mez(0.05, 0.22, b1), 0.18, b2), -0.10, b3);
        ella(t, { giro: mez(0.06, -0.10, s), inclina: 0.10 * s, cabeza: [0.02 + 0.08 * s, 0.05 - 0.10 * b1 + 0.18 * b2 - 0.12 * b3, 0.03 + 0.07 * s], cara: { ceja: mez(0.55, 0.95, lim(s)), pena: mez(0.55, 1.1, lim(s)), abre: mez(1.0, 1.16, lim(s)), boca: -0.25, ancho: 0.052, linea: s < 0.05 ? 1 : 0, abreBoca: Math.max(di, 0.030 * lim(s) * (t < w('preguntas') ? 1 : 0.4)), dientes: 0.5, mira: [mx, my], luz: 0.3 }, manoI: PECHO },
          (M) => (s > 0 ? { manoI: ((a, b) => mezclar(a, b, lim(s)))({ ...manoEnCara(M, [0.16, -0.92, 0.36], { dedos: [-0.8, 0.5, 0], palma: [0, 0, -1] }) }, manoEnCara(M, [0.19, -0.45, 0.50], { dedos: [-0.40, 0.90, -0.12], palma: [-0.25, -0.10, -1] })) } : {}), JUNTO, { parpadea: [1.9] });
        camara(...viaje(t, [[0, [-0.14, 2.42, -1.42], [-0.40, 2.33, -3.58], 34], [w('susto'), [-0.16, 2.42, -1.60], [-0.40, 2.31, -3.58], 34], [w('Carlitos'), [-0.18, 2.40, -1.72], [-0.41, 2.27, -3.5], 34]]));
      }),
      plano({ tipo: 'PD', en: 'Carlitos' }, (camara, t) => {
        const V = ventana(e); const T = otraTarde(e); const M = T.madre; const k = lim((t - ESCRIBE) / (LEE - 0.14 - ESCRIBE)); const sale = sube(t, ESCRIBE - 0.06, 0.20);
        V.pintar((cam2) => { ella(t, { giro: 0.30, inclina: 0.06, cabeza: [0.10, 0.20, 0.04], cara: { ceja: 0.8, pena: 1, abre: 1.08, boca: -0.1, ancho: 0.058, abreBoca: habla(t, w('Carlitos'), w('Carlitos') + 0.7, 0.040), dientes: 0.7, mira: [0.35, -0.25] } }); for (const q of ['carne', 'manga', 'mano', 'puño']) M.brazos[1][q].visible = false; /* ese brazo es el que sale */ cam2([-0.40, 2.05, -1.0], [-0.40, 1.72, -3.58]); }, 0.30);
        cuartoSinCopia(e); const G = gafeteDe(e); G.escribir(k); posarEl(e, t, { pos: [0.22, 0], giro: -0.10, cabeza: [0.24, -0.05, 0.02], cara: { boca: 0.6, ancho: 0.074 } }, { respira: 0 });
        T.soloBrazo(1); const punta = G.punta(k); const p = [-0.38, 0.65]; /* su hombro cae justo donde la pantalla muestra el hombro */ const P = plumon(); posarConTelefono(M, t, { pos: p, giro: 0 }, { respira: 0, manos: () => ({ manoI: escribirCon(M, 1, P, punta, { dedos: [0.62, 0.02, -0.78], palma: [0.10, -0.75, -0.62], codo: [-0.3, 1, 0.5] /* codo arriba: abajo, el antebrazo tapaba CARLITOS */ }) }) }); void sale;
        const c = camara(...viaje(t, [[ESCRIBE, [0.02, 2.02, 2.72], [0.04, 1.86, 0.3], 34], [LEE, [0.08, 1.98, 2.45], [0.10, 1.85, 0.3], 34]])); V.poner(c, { x: -30, y: 660, alto: 1130, d: 1.95, giro: 0.42 });
      }),
      plano({ tipo: 'PG', en: 'Desde' }, (camara, t) => {
        const V = ventana(e); const leyo = gesto(t, w('ese') + 0.05, 0.5, 0.7); const toca = gesto(t, w('llama') - 0.18, 0.42, 0.5); const z = sube(t, w('llama') - 0.02, 0.62); const s = lim(leyo);
        const el = (cam2) => { cuartoSinCopia(e); gafeteDe(e).escribir(1); posarEl(e, t, { pos: [0.0, 0], giro: 0.02, inclina: mez(0.13, -0.03, leyo), cabeza: [mez(0.34, -0.06, leyo), 0.0, 0.02 + 0.05 * toca], cara: { boca: mez(0.1, 1.0, Math.max(0.65 * s, lim(toca))), ancho: mez(0.058, 0.094, Math.max(0.6 * s, lim(toca))), ...boca(0.022 * lim(toca), { dientes: 1 }) }, manoI: mezclar(ABAJO_I, { loc: true, en: [0.40, 0.235, 0.42], dedos: [-0.80, 0.52, -0.22], palma: [-0.15, 0.05, -1], pose: 'apoyada', codo: [0.8, -0.9, 0] }, toca) }); return cam2(...viaje(t, [[LEE, [0.0, 2.05, 4.9], [0.0, 1.78, 0], 34], [w('llama'), [0.0, 2.05, 4.5], [0.0, 1.82, 0], 34], [w.fin, [0.02, 2.06, 3.05], [0.02, 1.98, 0.2], 34]])); };
        if (z >= 1) { el(camara); return; } V.pintar(el, 0.20); const cae = sube(t, w('desconocido') - 0.1, 0.5);
        ella(t, { giro: 0.22, inclina: 0.02, cabeza: [0.05, 0.12, 0.06], cara: { boca: mez(0.55, -0.15, cae), ancho: mez(0.070, 0.054, cae), linea: 1, abre: 1.02, ceja: 0.55, pena: mez(0.3, 0.9, cae), mira: [0.40, -0.05] }, manoI: PECHO }, () => ({}), [-0.80, -3.45], { parpadea: [4.7] });
        const c = camara([-0.30, 2.05, 3.55], [-0.30, 1.62, -3.6], 34); V.poner(c, { x: mez(520, 360, z), y: mez(730, 640, z), alto: mez(790, LLENA, z), giro: -0.12 * (1 - z) });
      }, { antes: 0.02 }),
    ],
  });
}
void V3; void enPie;
