// Beat 09 — Acto 3 · Analogía: UN SOLO CCX + estante CACHÉ L3 COMPARTIDA al centro rodeado por los 4 muñequitos.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgPlanoUnaSala } from '../utileria/planoHabitaciones.js';
import { svgPersonajeNucleo } from '../utileria/personajeNucleo.js';

const A = ANCLAS.beat_09;
const SFX = tiempoSfx(ANCLAS, 9);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const plano = objeto(medio, svgPlanoUnaSala({ conEstante: true }), 610, 390, { sombra: 10 });
  const m1 = objeto(heroe, svgPersonajeNucleo({ numero: 1, color: NARANJA_3300X }), 76, 85, { sombra: 5 });
  const m2 = objeto(heroe, svgPersonajeNucleo({ numero: 2, color: C.amarillo }), 76, 85, { sombra: 5 });
  const m3 = objeto(heroe, svgPersonajeNucleo({ numero: 3, color: AZUL_3700X }), 76, 85, { sombra: 5 });
  const m4 = objeto(heroe, svgPersonajeNucleo({ numero: 4, color: C.verde }), 76, 85, { sombra: 5 });
  const peg = crearPegatina(frente, { fs: 24, relleno: '8px 20px', radio: 14, borde: 5 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'CCX',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'UN SOLO CCX', fondo: C.verde, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { plano, m1, m2, m3, m4, peg, titular, bomba, subtitulos };
}

export const beat09 = {
  id: 'beat_09',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(9, ACTOS.unaSala, construir, progreso);
    const { plano, m1, m2, m3, m4, peg, titular, bomba, subtitulos } = esc.api;

    plano.poner({ x: 355, y: 565, s: 1, op: 1 });
    const bob = Math.sin(tLocal * 5) * 4;
    m1.poner({ x: 192, y: 515 + bob, s: 1, op: 1 });
    m2.poner({ x: 192, y: 645 - bob, s: 1, op: 1 });
    m3.poner({ x: 518, y: 515 - bob, s: 1, op: 1 });
    m4.poner({ x: 518, y: 645 + bob, s: 1, op: 1 });

    const qPeg = tramo(tLocal, SFX(2, A.duracion * 0.5) - 0.05, SFX(2, A.duracion * 0.5) + 0.3, ease.back);
    peg.poner({ texto: 'CACHÉ L3 COMPARTIDA · 16 MB', fondo: '#FFFFFF', color: C.tinta, x: 355, y: 794, s: mezcla(0.75, 1, qPeg), r: -1.5, op: qPeg });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.2), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      closeup: { tIni: 0.4, tFin: A.duracion, orig: [355, 565], zoom: 1.12 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: ACTOS.unaSala },
      sale: { tipo: 'X3', color: C.verde },
    });
  },
};
