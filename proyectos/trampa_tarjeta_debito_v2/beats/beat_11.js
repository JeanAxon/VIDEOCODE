// Beat 11 — Cierre con pregunta genuina, compartir y empate exacto en loop con fotograma 0 de B01.
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearBomba, crearPegatina, crearSubtitulos, volarEnArco, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_V2, crearBurbujaEjemplo, crearAvionPapelV2, crearCelularPOV,
} from '../utileria/componentesV2.js';

const A = ANCLAS.beat_11;
const SFX = sfxEn(ANCLAS, 11);
const T_ENVIA = tiempoPalabra(ANCLAS, 11, 'enviaselo').t0;
const T_BOMBA = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) || T_ENVIA;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const burbuja1 = crearBurbujaEjemplo(heroe, { texto: '«Me congelaron el depósito 7 días»', fondo: '#1E293B' });
  const burbuja2 = crearBurbujaEjemplo(heroe, { texto: '«Un cobro raro me dejó sin saldo»', fondo: '#1E293B' });
  const pegAmigo = crearPegatina(heroe, { fs: 34, relleno: '10px 22px' });
  const avion = crearAvionPapelV2(frente);
  // Mismo celular POV del fotograma 0 de B01 para cerrar el loop sin costura
  const celularLoop = crearCelularPOV(frente);
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '¿TE PASÓ ESTO?',
    fondo: PALETA_V2.amarillo,
    color: C.tinta,
    fs: 54,
    y: 196,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { burbuja1, burbuja2, pegAmigo, avion, celularLoop, bomba, subtitulos };
}

export const beat11 = {
  id: 'beat_11',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(11, PALETA_V2.cierre, construir, progreso);
    const { burbuja1, burbuja2, pegAmigo, avion, celularLoop, bomba, subtitulos } = esc.api;

    // En los últimos 0.55 s emerge exactamente la composición del fotograma 0 de B01 (loop).
    const tLoopIni = Math.max(A.duracion - 0.55, A.duracion * 0.86);
    const qLoop = tramo(tLocal, tLoopIni, A.duracion - 0.04, ease.inOut);
    const opContenido = 1 - qLoop;

    const qB1 = tramo(tLocal, 0.15, 0.5, ease.back);
    const qB2 = tramo(tLocal, 0.65, 1.0, ease.back);
    burbuja1.poner({ x: 350, y: 380, s: mezcla(0.6, 1.0, qB1), r: -1.5, op: qB1 * opContenido });
    burbuja2.poner({ x: 370, y: 520, s: mezcla(0.6, 1.0, qB2), r: 1.5, op: qB2 * opContenido });

    const qAmigo = tramo(tLocal, Math.max(1.8, T_ENVIA - 0.25), Math.max(2.1, T_ENVIA + 0.1), ease.back);
    pegAmigo.poner({
      texto: '👤 AMIGO CON DÉBITO',
      fondo: PALETA_V2.verdeEscudo,
      color: C.tinta,
      x: 470,
      y: 700,
      s: mezcla(0.5, 0.96, qAmigo),
      r: 2,
      op: qAmigo * opContenido,
    });

    const qVuelo = tramo(tLocal, Math.max(1.9, T_ENVIA - 0.1), Math.max(2.6, T_ENVIA + 0.75), ease.inOut);
    if (opContenido > 0.05) {
      volarEnArco(avion, qVuelo, { x: 140, y: 740 }, { x: 470, y: 690 }, { arco: 110, giro: 20, s0: 0.9, s1: 0.75 });
    } else {
      avion.poner({ op: 0 });
    }

    // Celular de B01 fotograma 0 empatado exactamente en (360, 590) con $1.850
    celularLoop.actualizar({
      saldo: 1850,
      progresoVacio: 0,
      pulsoBanner: 0,
      x: 360,
      y: 590,
      s: mezcla(0.88, 0.92, qLoop),
      r: -1.2,
      op: qLoop,
    });

    bomba.poner(tLocal, Math.max(0.25, T_BOMBA - 0.05), { durBeat: A.duracion, opExtra: opContenido });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.0],
      punch: [{ t: Math.max(1.5, T_BOMBA - 0.04), amp: 0.06 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', color: PALETA_V2.cierre, foco: [360, 560] },
    });
  },
};
