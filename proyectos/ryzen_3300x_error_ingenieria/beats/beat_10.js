// Beat 10 — Acto 3 · Analogía: Pase instantáneo estirando el brazo + cronómetro 0 + monitor FPS sube con destello verde.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgCronometroArco, svgMonitorFps } from '../utileria/planoHabitaciones.js';
import { svgPersonajeNucleo, svgPaqueteDatos } from '../utileria/personajeNucleo.js';

const A = ANCLAS.beat_10;
const SFX = tiempoSfx(ANCLAS, 10);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const m1 = objeto(heroe, svgPersonajeNucleo({ numero: 1, color: NARANJA_3300X }), 92, 103, { sombra: 6 });
  const m3 = objeto(heroe, svgPersonajeNucleo({ numero: 3, color: AZUL_3700X }), 92, 103, { sombra: 6 });
  const paq = objeto(frente, svgPaqueteDatos({ color: C.verde, tam: 44 }), 44, 44, { sombra: 5 });
  const reloj0 = objeto(medio, svgCronometroArco({ texto: '0 ns ✓', color: C.verde, cero: true }), 260, 86, { sombra: 8 });
  const monSube = objeto(medio, svgMonitorFps({ fps: 156, color: C.verde, flecha: '▲', ilustrativo: true }), 320, 214, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'RETARDO',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'INSTANTÁNEO', fondo: C.verde, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { m1, m3, paq, reloj0, monSube, titular, bomba, subtitulos };
}

export const beat10 = {
  id: 'beat_10',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(10, ACTOS.unaSala, construir, progreso);
    const { m1, m3, paq, reloj0, monSube, titular, bomba, subtitulos } = esc.api;

    // Muñequito 1 y 3 lado a lado pasándose el paquete instantáneamente
    m1.poner({ x: 240, y: 455 + Math.sin(tLocal * 5) * 4, s: 1, op: 1 });
    m3.poner({ x: 470, y: 455 - Math.sin(tLocal * 5) * 4, s: 1, op: 1 });
    const osc = Math.sin(tLocal * 9) * 0.5 + 0.5;
    paq.poner({ x: mezcla(295, 415, osc), y: 445 - Math.sin(osc * Math.PI) * 18, s: 1.05, r: osc * 12, op: 1 });

    const tPop = SFX(2, A.duracion * 0.5);
    const qRel = tramo(tLocal, tPop - 0.1, tPop + 0.25, ease.back);
    reloj0.poner({ x: 210, y: 695, s: mezcla(0.7, 0.92, qRel), r: -3, op: qRel });

    const qMon = tramo(tLocal, tPop + 0.1, tPop + 0.45, ease.back);
    monSube.poner({ x: 495, y: 695, s: mezcla(0.7, 0.92, qMon), r: 2, op: qMon });

    titular.poner(tLocal);
    bomba.poner(tLocal, tPop, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.05] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.verde },
      sale: { tipo: 'X5', color: C.rojo },
    });
  },
};
