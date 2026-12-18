// Beat 07 — Escudo y pago total (segundo riser + medio segundo de aire visual).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearEscudoV2 } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_07;
const SFX = sfxEn(ANCLAS, 7);
const T_ESCUDO = tiempoPalabra(ANCLAS, 7, 'escudo').t0;
const T_LIQUIDA = tiempoPalabra(ANCLAS, 7, 'liquida').t0;
const T_BOMBA = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) || T_LIQUIDA;

function construir(esc) {
  const { heroe } = esc.capas;
  const escudo = crearEscudoV2(heroe);
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'EL ESCUDO',
    palabraAcento: 'ESCUDO',
    colorAcento: PALETA_V2.verdeEscudo,
    relleno: C.tinta,
    trazoColor: C.blanco,
    t0: 0.04,
    y: 126,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'PAGO TOTAL CADA MES',
    fondo: PALETA_V2.verdeEscudo,
    color: C.tinta,
    fs: 46,
    y: 266,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { escudo, titular, bomba, subtitulos };
}

export const beat07 = {
  id: 'beat_07',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(7, PALETA_V2.acto2[1], construir, progreso);
    const { escudo, titular, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.38, ease.back);
    const qCheck = tramo(tLocal, Math.max(0.25, T_ESCUDO), Math.max(0.65, T_ESCUDO + 0.45), ease.out);
    const qPago = tramo(tLocal, Math.max(1.2, T_BOMBA - 0.06), Math.max(1.6, T_BOMBA + 0.35), ease.out);

    escudo.actualizar({
      qCheck,
      qPago,
      x: 360,
      y: 575,
      s: mezcla(0.86, 1.0, qEnt),
      r: 0,
      op: 1,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(1.2, T_BOMBA - 0.05), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      punch: [{ t: Math.max(1.2, T_BOMBA - 0.04), amp: 0.07 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5', color: PALETA_V2.azulMarino },
      sale: { tipo: 'X4', color: PALETA_V2.acto3[0] },
    });
  },
};
