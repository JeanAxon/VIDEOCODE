// Beat 05 — Acto 3 · Analogía: Plano cenital con DOS salas (SALA A / SALA B) y 4 muñequitos (2+2).
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgPlanoDosSalas } from '../utileria/planoHabitaciones.js';
import { svgPersonajeNucleo } from '../utileria/personajeNucleo.js';

const A = ANCLAS.beat_05;
const SFX = tiempoSfx(ANCLAS, 5);

function construir(esc) {
  const { medio, heroe } = esc.capas;
  const plano = objeto(medio, svgPlanoDosSalas({ pasilloRojo: false }), 610, 390, { sombra: 10 });
  const m1 = objeto(heroe, svgPersonajeNucleo({ numero: 1, color: NARANJA_3300X, conPaquete: true }), 76, 85, { sombra: 5 });
  const m2 = objeto(heroe, svgPersonajeNucleo({ numero: 2, color: C.amarillo }), 76, 85, { sombra: 5 });
  const m3 = objeto(heroe, svgPersonajeNucleo({ numero: 3, color: AZUL_3700X }), 76, 85, { sombra: 5 });
  const m4 = objeto(heroe, svgPersonajeNucleo({ numero: 4, color: C.verde }), 76, 85, { sombra: 5 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'DOS',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: '2 + 2', fondo: C.violeta, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { plano, m1, m2, m3, m4, titular, bomba, subtitulos };
}

export const beat05 = {
  id: 'beat_05',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(5, ACTOS.dosSalas, construir, progreso);
    const { plano, m1, m2, m3, m4, titular, bomba, subtitulos } = esc.api;

    const qPl = tramo(tLocal, 0.05, 0.5, ease.out);
    plano.poner({ x: 355, y: 575, s: mezcla(0.88, 1, qPl), op: qPl });

    const q1 = tramo(tLocal, 0.3, 0.7, ease.back);
    const q2 = tramo(tLocal, 0.45, 0.85, ease.back);
    const q3 = tramo(tLocal, 0.6, 1.0, ease.back);
    const q4 = tramo(tLocal, 0.75, 1.15, ease.back);
    const qSep = tramo(tLocal, A.duracion * 0.42, A.duracion * 0.68, ease.inOut);
    const bob = Math.sin(tLocal * 5) * 4;

    m1.poner({ x: mezcla(270, 178, qSep), y: 525 + bob, s: q1, op: q1 });
    m2.poner({ x: mezcla(325, 178, qSep), y: 655 - bob, s: q2, op: q2 });
    m3.poner({ x: mezcla(385, 532, qSep), y: 525 - bob, s: q3, op: q3 });
    m4.poner({ x: mezcla(440, 532, qSep), y: 655 + bob, s: q4, op: q4 });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(2, A.duracion * 0.5), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.04], pullBack: true });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: ACTOS.dosSalas },
      sale: { tipo: 'X5', color: C.violeta },
    });
  },
};
