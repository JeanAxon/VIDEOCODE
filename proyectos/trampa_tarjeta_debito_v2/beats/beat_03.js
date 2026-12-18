// Beat 03 — Pantalla dividida DÉBITO vs CRÉDITO (primer riser en revelación).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearPantallaDividida } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_03;
const SFX = sfxEn(ANCLAS, 3);
const T_DISPUTA = tiempoPalabra(ANCLAS, 3, 'disputa').t0;
const T_BANCO = tiempoPalabra(ANCLAS, 3, 'banco').t0;
const T_BOMBA = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) || T_BANCO;

function construir(esc) {
  const { heroe } = esc.capas;
  const comparativa = crearPantallaDividida(heroe);
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'DÉBITO VS CRÉDITO',
    palabraAcento: 'CRÉDITO',
    colorAcento: PALETA_V2.verdeEscudo,
    relleno: C.blanco,
    trazoColor: '#090D16',
    t0: 0.05,
    y: 126,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'DINERO DEL BANCO',
    fondo: PALETA_V2.verdeEscudo,
    color: C.tinta,
    fs: 52,
    y: 268,
    rotFinal: -2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { comparativa, titular, bomba, subtitulos };
}

export const beat03 = {
  id: 'beat_03',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(3, PALETA_V2.acto1[2], construir, progreso);
    const { comparativa, titular, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.out);
    const qSello = tramo(tLocal, Math.max(0.6, T_DISPUTA - 0.06), Math.max(0.9, T_DISPUTA + 0.24), ease.back);
    const qBoveda = tramo(tLocal, Math.max(1.2, T_BANCO - 0.06), Math.max(1.5, T_BANCO + 0.35), ease.out);

    comparativa.actualizar({
      qSello,
      qBoveda,
      x: 360,
      y: 575,
      s: mezcla(0.9, 1.0, qEnt),
      r: 0,
      op: 1,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(1.2, T_BOMBA - 0.05), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      pullBack: true,
      punch: [{ t: Math.max(1.2, T_BOMBA - 0.04), amp: 0.08 }],
      sacudidas: [[Math.max(1.2, T_BOMBA - 0.02), 0.24, 9]],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: '#1E293B' },
      sale: { tipo: 'X2', color: '#0F172A' },
    });
  },
};
