// Beat 05 — Sin historial crediticio (aguja atascada + silueta punteada, sin titular).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearSiluetaInvisible } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_05;
const SFX = sfxEn(ANCLAS, 5);
const T_EXISTES = tiempoPalabra(ANCLAS, 5, 'existes').t0;
const T_GLITCH = (SFX.glitch_error && SFX.glitch_error[0]) || T_EXISTES;

function construir(esc) {
  const { heroe } = esc.capas;
  const silueta = crearSiluetaInvisible(heroe);
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'INVISIBLE AL BANCO',
    fondo: PALETA_V2.rojoAlerta,
    color: C.blanco,
    fs: 48,
    y: 210,
    rotFinal: -3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { silueta, bomba, subtitulos };
}

export const beat05 = {
  id: 'beat_05',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(5, PALETA_V2.acto1[4], construir, progreso);
    const { silueta, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.out);
    silueta.actualizar({
      temblor: tLocal,
      x: 360,
      y: 560,
      s: mezcla(0.88, 1.0, qEnt),
      r: 0,
      op: 1,
    });

    bomba.poner(tLocal, Math.max(0.9, T_EXISTES - 0.06), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      pan: [[-10, 0], [10, -8]],
      punch: [{ t: Math.max(0.9, T_GLITCH - 0.04), amp: 0.06 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: '#1E293B' },
      sale: { tipo: 'X1', color: PALETA_V2.acto2[0], dir: 'der' },
    });
  },
};
