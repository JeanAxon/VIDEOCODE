// Beat 01 — Gancho: cuenta en cero (Acto 1 oscuro, fotograma 0 sin cubiertas).
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearCelularPOV } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_01;
const SFX = sfxEn(ANCLAS, 1);
const T_CERO = tiempoPalabra(ANCLAS, 1, 'cero').t0;
const T_GOLPE = (SFX.glitch_error && SFX.glitch_error[0]) || T_CERO;

function construir(esc) {
  const { heroe } = esc.capas;
  const celular = crearCelularPOV(heroe);
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '¿TU CUENTA EN CERO?',
    palabraAcento: 'CERO',
    colorAcento: PALETA_V2.rojoAlerta,
    relleno: C.blanco,
    trazoColor: '#090D16',
    t0: 0.0,
    y: 126,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '$0',
    fondo: PALETA_V2.rojoAlerta,
    color: C.blanco,
    fs: 68,
    y: 252,
    rotFinal: -4,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { celular, titular, bomba, subtitulos };
}

export const beat01 = {
  id: 'beat_01',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(1, PALETA_V2.acto1[0], construir, progreso);
    const { celular, titular, bomba, subtitulos } = esc.api;

    // Fotograma 0 ya visible con el celular y la alerta; el saldo cae a $0 al decir "cero".
    const qVacio = tramo(tLocal, 0.35, Math.max(1.1, T_CERO + 0.12), ease.inOut);
    const saldo = mezcla(1850, 0, qVacio);
    const pulsoBanner = Math.sin(tLocal * 9.0) * (tLocal < T_GOLPE + 0.6 ? 1 : 0.35);

    celular.actualizar({
      saldo,
      progresoVacio: qVacio,
      pulsoBanner,
      x: 360,
      y: 590,
      s: mezcla(0.92, 0.96, tramo(tLocal, T_GOLPE - 0.1, T_GOLPE + 0.3, ease.out)),
      r: mezcla(-1.2, 0.6, progreso),
      op: 1,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(0.9, T_GOLPE - 0.05), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      punch: [{ t: Math.max(0.8, T_GOLPE - 0.04), amp: 0.07 }],
      sacudidas: [[Math.max(0.8, T_GOLPE - 0.02), 0.28, 11]],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6_INICIAL', foco: [360, 560] },
      sale: { tipo: 'X1', color: PALETA_V2.rojoAlerta, dir: 'izq' },
    });
  },
};
