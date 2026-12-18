// Beat 06 — Acto 3 · Analogía: Muñequito 1 cruza el pasillo rojo con paquete de datos + cronómetro NANOSEGUNDOS.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgPlanoDosSalas, svgCronometroArco } from '../utileria/planoHabitaciones.js';
import { svgPersonajeNucleo } from '../utileria/personajeNucleo.js';

const A = ANCLAS.beat_06;
const SFX = tiempoSfx(ANCLAS, 6);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const plano = objeto(medio, svgPlanoDosSalas({ pasilloRojo: true }), 610, 390, { sombra: 10 });
  const m1 = objeto(heroe, svgPersonajeNucleo({ numero: 1, color: NARANJA_3300X, conPaquete: true }), 76, 85, { sombra: 5 });
  const m2 = objeto(heroe, svgPersonajeNucleo({ numero: 2, color: C.amarillo }), 76, 85, { sombra: 5 });
  const m3 = objeto(heroe, svgPersonajeNucleo({ numero: 3, color: AZUL_3700X }), 76, 85, { sombra: 5 });
  const m4 = objeto(heroe, svgPersonajeNucleo({ numero: 4, color: C.verde }), 76, 85, { sombra: 5 });
  const reloj = objeto(frente, svgCronometroArco({ texto: 'NANOSEGUNDOS', color: C.rojo }), 260, 86, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'PASILLO',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'EL PASILLO', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { plano, m1, m2, m3, m4, reloj, titular, bomba, subtitulos };
}

export const beat06 = {
  id: 'beat_06',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(6, ACTOS.dosSalas, construir, progreso);
    const { plano, m1, m2, m3, m4, reloj, titular, bomba, subtitulos } = esc.api;

    plano.poner({ x: 355, y: 565, s: 1, op: 1 });

    // Carrera por el pasillo
    const ciclo = (tLocal * 0.58) % 1;
    const ida = ciclo < 0.65 ? ease.inOut(ciclo / 0.65) : 1 - ease.inOut((ciclo - 0.65) / 0.35);
    const x1 = mezcla(178, 480, ida);
    const y1 = 565 + Math.sin(tLocal * 22) * 5;

    m1.poner({ x: x1, y: y1, s: 1.05, r: ciclo < 0.65 ? 9 : -9, op: 1 });
    m2.poner({ x: 178, y: 655 + Math.sin(tLocal * 3) * 3, s: 1, op: 1 });
    m3.poner({ x: 532, y: 520 + Math.cos(tLocal * 3) * 3, s: 1, op: 1 });
    m4.poner({ x: 532, y: 655 + Math.sin(tLocal * 3.2) * 3, s: 1, op: 1 });

    const qRel = tramo(tLocal, SFX(2, A.duracion * 0.45) - 0.1, SFX(2, A.duracion * 0.45) + 0.25, ease.back);
    reloj.poner({ x: 355, y: 798, s: mezcla(0.7, 1, qRel), r: -2, op: qRel });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(3, A.duracion * 0.65), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      whip: { t: SFX(1, A.duracion * 0.3), dir: 1, amp: 140, dur: 0.22 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5', color: C.violeta },
      sale: { tipo: 'X1', color: C.rojo, dir: 'izq' },
    });
  },
};
