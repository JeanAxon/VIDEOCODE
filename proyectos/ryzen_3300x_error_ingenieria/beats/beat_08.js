// Beat 08 — Acto 3 · Analogía: Pared del pasillo se rasga -> 4 muñequitos corren a UNA SOLA SALA VERDE (match cut con X2).
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgPlanoUnaSala } from '../utileria/planoHabitaciones.js';
import { svgPersonajeNucleo } from '../utileria/personajeNucleo.js';

const A = ANCLAS.beat_08;
const SFX = tiempoSfx(ANCLAS, 8);

function construir(esc) {
  const { medio, heroe } = esc.capas;
  const plano = objeto(medio, svgPlanoUnaSala({ conEstante: false }), 610, 390, { sombra: 10 });
  const m1 = objeto(heroe, svgPersonajeNucleo({ numero: 1, color: NARANJA_3300X }), 76, 85, { sombra: 5 });
  const m2 = objeto(heroe, svgPersonajeNucleo({ numero: 2, color: C.amarillo }), 76, 85, { sombra: 5 });
  const m3 = objeto(heroe, svgPersonajeNucleo({ numero: 3, color: AZUL_3700X }), 76, 85, { sombra: 5 });
  const m4 = objeto(heroe, svgPersonajeNucleo({ numero: 4, color: C.verde }), 76, 85, { sombra: 5 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'SOLA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: '¡RARÍSIMO!', fondo: C.verde, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { plano, m1, m2, m3, m4, titular, bomba, subtitulos };
}

export const beat08 = {
  id: 'beat_08',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(8, ACTOS.unaSala, construir, progreso);
    const { plano, m1, m2, m3, m4, titular, bomba, subtitulos } = esc.api;

    plano.poner({ x: 355, y: 575, s: 1, op: 1 });

    const qJunta = tramo(tLocal, SFX(1, A.duracion * 0.25), SFX(2, A.duracion * 0.58), ease.back);
    const bob = Math.sin(tLocal * 7) * 5;
    m1.poner({ x: mezcla(155, 255, qJunta), y: 525 + bob, s: 1, op: 1 });
    m2.poner({ x: mezcla(155, 255, qJunta), y: 655 - bob, s: 1, op: 1 });
    m3.poner({ x: mezcla(555, 455, qJunta), y: 525 - bob, s: 1, op: 1 });
    m4.poner({ x: mezcla(555, 455, qJunta), y: 655 + bob, s: 1, op: 1 });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.3), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      closeup: { tIni: 0.45, tFin: A.duracion, orig: [355, 575], zoom: 1.1 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#FFFFFF' },
      sale: { tipo: 'X4', color: ACTOS.unaSala },
    });
  },
};
