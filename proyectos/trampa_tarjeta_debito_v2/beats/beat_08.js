// Beat 08 — Regla 1: separa cuentas (Acto 3 fintech_vivo).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearBilleterasSeparadas } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_08;
const SFX = sfxEn(ANCLAS, 8);
const T_CORTE = (SFX.llave_abrir && SFX.llave_abrir[0]) || tiempoPalabra(ANCLAS, 8, 'aparte').t0;

function construir(esc) {
  const { heroe } = esc.capas;
  const billeteras = crearBilleterasSeparadas(heroe);
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '1. SEPARA',
    palabraAcento: 'SEPARA',
    colorAcento: PALETA_V2.verdeOscuro,
    relleno: C.tinta,
    trazoColor: C.blanco,
    t0: 0.04,
    y: 126,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'AÍSLA TUS AHORROS',
    fondo: PALETA_V2.amarillo,
    color: C.tinta,
    fs: 46,
    y: 274,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { billeteras, titular, bomba, subtitulos };
}

export const beat08 = {
  id: 'beat_08',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(8, PALETA_V2.acto3[0], construir, progreso);
    const { billeteras, titular, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.out);
    const qCorte = tramo(tLocal, Math.max(0.7, T_CORTE - 0.08), Math.max(1.0, T_CORTE + 0.28), ease.back);

    billeteras.actualizar({
      qCorte,
      x: 360,
      y: 565,
      s: mezcla(0.88, 1.0, qEnt),
      r: 0,
      op: 1,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(1.0, T_CORTE + 0.35), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      pan: [[8, 0], [-8, 0]],
      punch: [{ t: Math.max(0.7, T_CORTE - 0.04), amp: 0.05 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: PALETA_V2.acto3[0] },
      sale: { tipo: 'X2', color: PALETA_V2.acto3[1] },
    });
  },
};
