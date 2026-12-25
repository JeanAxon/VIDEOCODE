// 01 · Pánico y desconcierto: su hijo llora al teléfono y, detrás de ella, la puerta se abre.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, caminar, pulso } from '../utileria/animar.js';
import { posarConTelefono, enPie, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { mez } from '../utileria/malla.js';
import { planoCon, construirCon, hijoConPan, puerta, brillo, COLORES, ELLA, X, Z } from '../utileria/actores.js';

const w = palabras('beat_01'); const ABRE = 3.36; const ENTRA = w('entrar');
/** Entrada del hijo; el 05 la recorre al revés. s: segundos desde que echa a andar. */
export const DURA_PASO = 2.35;
export const entraHijo = (e, s) => caminar(s, { de: [X + 0.02, Z - 1.35], a: [X - 0.03, Z + 1.45], t0: 0, t1: DURA_PASO, alto: enPie(e.hijo), giro: -0.05, F: e.hijo.ficha });
export const SONRISA = { boca: 0.85, ancho: 0.085, abre: 0.9, ceja: 0.35, abajo: 0.3, mira: [-0.15, 0], abreBoca: 0.03, dientes: 1, arriba: 0.3 };

export function crear(e) {
  const plano = planoCon(e); const M = e.madre;
  return armarBeat({
    id: 'beat_01', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'TU HIJO LLORA|AL TELÉFONO', de: 0, a: ENTRA - 0.10, y: 128, px: 62, ...COLORES.azul }, { texto: '¿Y ESTE QUIÉN ES?', de: ENTRA, y: 128, px: 58, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PP', en: 'Tu' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(7 + t); const k = gesto(t, w('llorando') - 0.28, 0.42, 0.7); const a = sube(t, 0.05, 0.35);
        const manoI = { ...PECHO, en: [mez(0.42, 0.10, k), mez(0.10, 0.50, k), mez(0.14, 0.275, k) + 0.16 * 4 * k * (1 - Math.min(1, k))], dedos: [mez(0, -0.85, k), mez(-1, 0.42, k), 0.35 * (1 - k) + 0.10], palma: [mez(-1, 0.05, k), 0.05, mez(0.1, -1, k)] };
        posarConTelefono(M, t, { pos: ELLA, giro: 0.12, inclina: 0.05 * k, cabeza: [0.02 + 0.07 * k, 0.04, 0.03 + 0.09 * k], cara: { ...CARAS.susto, abre: mez(0.98, 1.14, a), abreBoca: mez(0.034, 0.052, k), pena: mez(0.75, 1.1, k), ceja: mez(0.6, 0.9, a) }, manoI }, { oreja: e.celular, parpadea: [0.95] });
        brillo(M, { reflejo: 1.1 + 0.5 * k }); camara(...viaje(t, [[0, [-0.02, 2.22, 3.25], [-0.20, 2.03, -1.3], 34], [w('chocó'), [-0.06, 2.24, 2.65], [-0.22, 2.06, -1.3], 34]]));
      }),
      plano({ tipo: 'PM', en: 'chocó' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true }); const k = sube(t, ABRE, 0.72); puerta(e, k); e.casa.manija(sube(t, w('dinero') - 0.12, 0.26) * (1 - sube(t, ABRE + 0.35, 0.3))); e.pantalla.reloj(7 + t);
        if (t > ABRE + 0.3) hijoConPan(e, t, { giro: -0.05, cabeza: [0.02, -0.18, 0.03], cara: SONRISA }, { paso: entraHijo(e, t - ABRE - 0.35) }); else { e.hijo.grupo.visible = false; e.bolsa.visible = false; }
        const baja = gesto(t, w('chocó') - 0.12, 0.40, 0.6); const nec = sube(t, w('necesita') - 0.05, 0.35); const luz = sube(t, ABRE + 0.35, 0.4); const tiembla = 0.006 * Math.sin(t * 41) * (0.4 + 0.6 * pulso(t, 1.5, 1.6));
        posarConTelefono(M, t, { pos: ELLA, giro: -0.42, inclina: 0.03 + 0.03 * nec, cabeza: [0.10 - 0.05 * luz, -0.10 + 0.10 * nec - 0.06 * luz, 0.05 + 0.05 * nec], cara: { ...CARAS.susto, pena: 1.1, ceja: 0.85, abre: mez(1.10, 1.02, nec), abreBoca: mez(0.045, 0.020, nec) + 0.035 * luz, mira: [mez(-0.12, -0.20, nec) + 0.42 * luz, -0.16 + 0.14 * luz] }, manoI: PECHO }, { parpadea: [2.05, 3.15],
          manos: () => ({ manoD: sostener(M, -1, e.celular, { centro: [mez(-0.80, -0.66, baja) + tiembla, mez(2.10, 1.80, baja) + tiembla * 0.6, mez(-1.05, -0.62, baja)], mira: [0.42, 0.10, 1], arriba: [0.10, 1, -0.06], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.7, -1, 0.1] }) }) });
        brillo(M, { reflejo: 1.5 }); camara(...viaje(t, [[w('chocó'), [-0.52, 2.20, 2.55], [-0.40, 2.12, -1.3], 34], [ABRE, [-0.46, 2.20, 2.70], [-0.34, 2.10, -1.3], 34], [ENTRA, [-0.30, 2.22, 3.10], [-0.14, 2.04, -1.3], 34]]));
      }),
      plano({ tipo: 'PG', en: 'entrar' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true, hijo: true }); puerta(e, 1); e.pantalla.reloj(7 + t); const k = gesto(t, ENTRA + 0.12, 0.55, 0.5); const pan = gesto(t, w('pan') - 0.22, 0.40, 1.1);
        hijoConPan(e, t, { giro: -0.05, cabeza: [0.02 - 0.05 * pan, -0.30, 0.03 + 0.07 * pan], cara: { ...SONRISA, ceja: 0.35 + 0.4 * pan, mira: [-0.30, 0], abreBoca: 0.03 + 0.015 * pan } }, { paso: entraHijo(e, t - ABRE - 0.35), alza: pan, parpadea: [5.35] });
        posarConTelefono(M, t, { pos: ELLA, giro: mez(-0.05, 0.72, k), inclina: -0.05 * k, cabeza: [0.03, mez(0.0, 0.50, k), 0.04], cara: { ...CARAS.susto, abre: mez(1.05, 1.20, k), ceja: mez(0.75, 1.05, k), pena: mez(0.95, 0.5, k), abreBoca: mez(0.02, 0.062, k), mira: [0.16 * k, 0.02] }, manoI: PECHO }, { oreja: e.celular, parpadea: [4.85] });
        brillo(M); camara(...viaje(t, [[ENTRA, [0.08, 2.35, 4.60], [0.15, 1.72, -2.2], 34], [w.fin, [0.10, 2.32, 4.15], [0.17, 1.76, -2.2], 34]]));
      }),
    ],
  });
}
