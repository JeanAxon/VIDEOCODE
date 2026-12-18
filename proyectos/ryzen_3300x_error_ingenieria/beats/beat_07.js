// Beat 07 — Acto 3 · Analogía: Mini monitor con FPS bajando y destellando en rojo + rótulo EJEMPLO ILUSTRATIVO.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgMonitorFps } from '../utileria/planoHabitaciones.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_07;
const SFX = tiempoSfx(ANCLAS, 7);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const monAlto = objeto(heroe, svgMonitorFps({ fps: 144, color: C.verde, flecha: '●', ilustrativo: true }), 360, 240, { sombra: 10 });
  const monBajo = objeto(heroe, svgMonitorFps({ fps: 132, color: C.rojo, flecha: '▼', ilustrativo: true }), 360, 240, { sombra: 10 });
  const avatar = objeto(frente, svgAvatarChip({ estado: 'sorpresa', color: NARANJA_3300X, tam: 155 }), 155, 155, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'FPS',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: '−FPS', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { monAlto, monBajo, avatar, titular, bomba, subtitulos };
}

export const beat07 = {
  id: 'beat_07',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(7, ACTOS.dosSalas, construir, progreso);
    const { monAlto, monBajo, avatar, titular, bomba, subtitulos } = esc.api;

    const tCaida = SFX(2, A.duracion * 0.55);
    const qEnt = tramo(tLocal, 0.05, 0.45, ease.back);
    const cayo = tLocal >= tCaida;

    monAlto.poner({ x: 355, y: 545, s: mezcla(0.8, 1.15, qEnt), op: cayo ? 0 : qEnt });
    monBajo.poner({ x: 355 + (cayo && tLocal < tCaida + 0.25 ? Math.sin(tLocal * 70) * 6 : 0), y: 545, s: 1.18, op: cayo ? 1 : 0 });

    const qAv = tramo(tLocal, 0.3, 0.7, ease.back);
    avatar.poner({ x: 120, y: 760, s: qAv, r: -6, op: qAv });

    titular.poner(tLocal);
    bomba.poner(tLocal, tCaida, { durBeat: A.duracion, efectoExtra: { tipo: 'T7', amp: 3 } });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      punch: [{ t: tCaida, amp: 0.08 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.rojo, dir: 'izq' },
      sale: { tipo: 'X2', color: '#FFFFFF' },
    });
  },
};
