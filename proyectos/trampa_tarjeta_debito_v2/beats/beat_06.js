// Beat 06 — Giro: el crédito no es el enemigo (pattern interrupt a paleta crema).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearPegatina, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearTarjetaEditorialV2 } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_06;
const SFX = sfxEn(ANCLAS, 6);
const T_NO = tiempoPalabra(ANCLAS, 6, 'no').t0;
const T_SELLO = (SFX.sello_goma && SFX.sello_goma[0]) || T_NO;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const tarjeta = crearTarjetaEditorialV2(heroe, {
    etiqueta: 'CRÉDITO',
    numero: '•••• 4821',
    fondo: PALETA_V2.azulMarino,
    acento: PALETA_V2.verdeEscudo,
  });
  const pegExtra = crearPegatina(frente, { fs: 46, relleno: '8px 24px 10px' });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'NO ES DINERO EXTRA',
    fondo: PALETA_V2.rojoAlerta,
    color: C.blanco,
    fs: 46,
    y: 266,
    rotFinal: -3,
  });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '¿EL ENEMIGO?',
    palabraAcento: 'ENEMIGO',
    colorAcento: PALETA_V2.rojoAlerta,
    relleno: C.tinta,
    trazoColor: C.blanco,
    t0: 0.04,
    y: 126,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { tarjeta, pegExtra, bomba, titular, subtitulos };
}

export const beat06 = {
  id: 'beat_06',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(6, PALETA_V2.acto2[0], construir, progreso);
    const { tarjeta, pegExtra, bomba, titular, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.back);
    tarjeta.poner({
      x: 360,
      y: 540,
      s: mezcla(0.84, 1.02, qEnt),
      r: mezcla(-5, 1.5, progreso),
      op: 1,
    });

    const qNo = tramo(tLocal, Math.max(0.8, T_SELLO - 0.06), Math.max(1.1, T_SELLO + 0.22), ease.back);
    pegExtra.poner({
      texto: '✕ DINERO EXTRA',
      fondo: PALETA_V2.amarillo,
      color: C.tinta,
      x: 360,
      y: 725,
      s: mezcla(1.4, 0.96, qNo),
      r: 3,
      op: qNo,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(0.8, T_SELLO - 0.04), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      pullBack: true,
      punch: [{ t: Math.max(0.8, T_SELLO - 0.03), amp: 0.07 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: PALETA_V2.acto2[0], dir: 'der' },
      sale: { tipo: 'X5', color: PALETA_V2.azulMarino },
    });
  },
};
