// Beat 18 — Dirección escénica en 4 fases (Cierre viral: comentarios + compartir):
// 1) 0.0–1.8s: Burbuja 1 entra desde la izquierda ("Me cobraron doble en un viaje 😤")
// 2) 1.8–3.6s: Burbuja 2 entra desde la derecha ("Tardaron 30 días en devolverme")
// 3) 3.6–5.4s: Burbuja 3 entra desde la izquierda + golpe COMENTA 👇
// 4) 5.4–8.1s: Avión de papel cruza en arco + botón grande ENVÍASELO A TU FAMILIA + confeti final
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearPegatina, crearParticulas, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearBurbujaComentario, crearAvionPapel } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_18;
const SFX = sfxEn(ANCLAS, 18);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'PASÓ',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'COMENTA 👇',
    fondo: C.naranja,
    color: C.tinta,
    y: 288,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.naranja, fg: C.tinta } });

  const b1 = crearBurbujaComentario(medio, { autor: '@carlos_m', texto: 'Me cobraron doble en un viaje 😤', color: '#FFFFFF' });
  const b2 = crearBurbujaComentario(heroe, { autor: '@laura_v', texto: 'Tardaron 30 días en devolverme', color: C.amarillo });
  const b3 = crearBurbujaComentario(heroe, { autor: '@diego_r', texto: '¡Qué buen dato, ya lo compartí!', color: C.verde });
  const avion = crearAvionPapel(frente, { color: C.amarillo });
  const pillShare = crearPegatina(frente, { fs: 30, relleno: '10px 24px', radio: 18 });
  const confeti = crearParticulas(frente, 18, 'papel', { colores: [C.violeta, C.amarillo, C.verde, C.naranja] });

  return { titular, bomba, subtitulos, b1, b2, b3, avion, pillShare, confeti };
}

export const beat18 = {
  id: 'beat_18',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(18, C.rosa, construir, progreso);
    const api = esc.api;

    const tCom = tiempoPalabra(ANCLAS, 18, 'comentarios').t0;
    const tDoble = tiempoPalabra(ANCLAS, 18, 'doble').t0;
    const tMand = tiempoPalabra(ANCLAS, 18, 'mandale').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tCom;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const q1 = tramo(tLocal, 0.2, 0.62, ease.back);
    const q2 = tramo(tLocal, Math.max(1.8, tDoble - 0.15), Math.max(2.25, tDoble + 0.3), ease.back);
    const q3 = tramo(tLocal, Math.max(3.6, tMand - 0.6), Math.max(4.05, tMand - 0.15), ease.back);
    const qShare = tramo(tLocal, Math.max(4.2, tMand - 0.1), Math.max(4.65, tMand + 0.35), ease.back);

    api.b1.poner({ x: mezcla(-320, 345, q1), y: 442, s: 0.92, r: -2.2, op: q1 });
    api.b2.poner({ x: mezcla(1040, 375, q2), y: 575, s: 0.92, r: 2.0, op: q2 });
    api.b3.poner({ x: mezcla(-320, 345, q3), y: 705, s: 0.9, r: -1.5, op: q3 });

    // Avión de papel cruza en arco justo al decir "mándale este video"
    const qAvion = tramo(tLocal, Math.max(4.1, tMand - 0.15), Math.max(5.5, tMand + 1.25), ease.lineal);
    volarEnArco(api.avion, qAvion, { x: -80, y: 760 }, { x: 820, y: 380 }, { arco: 140, giro: -28, s0: 0.9, s1: 1.05, fase: 0 });

    api.pillShare.poner({
      texto: '✈️ ENVÍASELO A TU FAMILIA',
      fondo: C.violeta,
      color: '#FFFFFF',
      x: 360,
      y: 812,
      s: mezcla(0.4, 0.96, qShare),
      r: 1.5,
      op: qShare,
    });

    api.confeti.poner(tLocal, Math.max(4.2, tMand), { origen: { x: 360, y: 520 }, vel: [180, 440], vida: 0.78, semilla: 188 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      punch: [{ t: tBomba, amp: 0.05 }, { t: tMand, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.rosa },
      sale: null,
    });
  },
};
