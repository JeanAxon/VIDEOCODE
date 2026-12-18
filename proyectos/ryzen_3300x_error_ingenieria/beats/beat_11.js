// Beat 11 — Acto 4 · La Pelea: Corte seco + punch + Shake #1 (1/2) + cartel VS + 3300X arriba vs 3700X abajo.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, NARANJA_3300X, AZUL_3700X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_11;
const SFX = tiempoSfx(ANCLAS, 11);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const chip3300 = objeto(heroe, svgChipProcesador({ nombre: 'RYZEN 3 3300X', sub: '4N / 8H', nucleos: 4, color: NARANJA_3300X, tam: 215, aura: true }), 215, 215, { sombra: 8 });
  const chip3700 = objeto(heroe, svgChipProcesador({ nombre: 'RYZEN 7 3700X', sub: '8N / 16H', nucleos: 8, color: AZUL_3700X, tam: 255 }), 255, 255, { sombra: 10 });
  const vs = objeto(
    frente,
    `<div style="width:116px;height:116px;border-radius:50%;background:${C.rojo};border:6px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-family:${F_SANS};font-size:48px;font-weight:900;color:#FFFFFF;font-style:italic">VS</div>`,
    116,
    116,
    { sombra: 8 }
  );

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'LOCURA',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'VS', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { chip3300, chip3700, vs, titular, bomba, subtitulos };
}

export const beat11 = {
  id: 'beat_11',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(11, ACTOS.pelea, construir, progreso);
    const { chip3300, chip3700, vs, titular, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.02, 0.4, ease.back);
    chip3300.poner({ x: 355, y: mezcla(320, 468, qEnt) + Math.sin(tLocal * 5) * 4, s: 0.96, r: -3, op: qEnt });
    chip3700.poner({ x: 355, y: mezcla(890, 738, qEnt) - Math.sin(tLocal * 4.5) * 4, s: 0.96, r: 3, op: qEnt });

    const qVs = tramo(tLocal, 0.14, 0.45, ease.back);
    vs.poner({ x: 355, y: 595, s: mezcla(2.1, 0.96, qVs) * (1 + 0.05 * Math.sin(tLocal * 7)), r: -8, op: qVs });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(0, 0.04), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    // Sacudida #1 (de máximo 2 en todo el video)
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.08, 1.02],
      punch: [{ t: 0.04, amp: 0.09 }],
      sacudidas: [[0.04, 0.3, 12]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      sale: { tipo: 'X1', color: C.naranja, dir: 'izq' },
    });
  },
};
