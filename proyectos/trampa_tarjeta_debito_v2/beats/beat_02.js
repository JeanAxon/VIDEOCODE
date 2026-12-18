// Beat 02 — Investigación y dinero ausente (calendario tachado, sin titular, sin riser).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearPegatina, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearCalendarioTachado } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_02;
const SFX = sfxEn(ANCLAS, 2);
const T_INV = tiempoPalabra(ANCLAS, 2, 'investigacion').t0;
const T_SELLO = (SFX.sello_goma && SFX.sello_goma[0]) || T_INV;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const calendario = crearCalendarioTachado(heroe);
  const pegSemanas = crearPegatina(frente, { fs: 42, relleno: '8px 22px 10px' });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { calendario, pegSemanas, subtitulos };
}

export const beat02 = {
  id: 'beat_02',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(2, PALETA_V2.acto1[1], construir, progreso);
    const { calendario, pegSemanas, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.back);
    const dias = Math.round(mezcla(1, 21, tramo(tLocal, 0.25, A.duracion * 0.85, ease.lineal)));
    const barrido = tramo(tLocal, 0.3, A.duracion * 0.88, ease.sinInOut);

    calendario.actualizar({
      diasTachados: dias,
      barridoLupa: barrido,
      x: 360,
      y: 515,
      s: mezcla(0.86, 1.0, qEnt),
      r: mezcla(-2, 0.5, progreso),
      op: 1,
    });

    const qSem = tramo(tLocal, Math.max(0.5, T_SELLO - 0.05), Math.max(0.8, T_SELLO + 0.22), ease.back);
    pegSemanas.poner({
      texto: 'SEMANAS SIN SALDO',
      fondo: PALETA_V2.amarillo,
      color: C.tinta,
      x: 360,
      y: 222,
      s: mezcla(0.4, 0.92, qSem),
      r: -3,
      op: qSem,
    });

    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.08],
      pan: [[0, 10], [0, -14]],
      punch: [{ t: Math.max(0.6, T_SELLO - 0.04), amp: 0.05 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: PALETA_V2.rojoAlerta, dir: 'izq' },
      sale: { tipo: 'X4', color: '#1E293B' },
    });
  },
};
