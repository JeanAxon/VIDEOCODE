// Beat 02 — Acto 1 · Gancho: Chip 3300X naranja grande + ZEN 2 · 2020 · USD 120 + 3 chips caros ($$$) encogiéndose detrás.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, GRIS_CHIP } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_02;
const SFX = tiempoSfx(ANCLAS, 2);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const caro1 = objeto(medio, svgChipProcesador({ nombre: '$$$', sub: 'GAMA ALTA', nucleos: 6, color: '#9D85FF', tam: 180 }), 180, 180, { sombra: 6 });
  const caro2 = objeto(medio, svgChipProcesador({ nombre: '$$$$', sub: 'GAMA ALTA', nucleos: 8, color: '#9D85FF', tam: 180 }), 180, 180, { sombra: 6 });
  const caro3 = objeto(medio, svgChipProcesador({ nombre: '$$$', sub: 'GAMA MEDIA', nucleos: 6, color: GRIS_CHIP, tam: 170 }), 170, 170, { sombra: 6 });

  const chip = objeto(heroe, svgChipProcesador({ nombre: 'RYZEN 3 3300X', sub: '4N / 8H', nucleos: 4, color: NARANJA_3300X, tam: 300, aura: true }), 300, 300, { sombra: 10 });
  const etiq = crearPegatina(frente, { fs: 24, relleno: '8px 18px', radio: 14, borde: 5 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: '3300X',
    colorAcento: NARANJA_3300X,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'NO DEBIÓ EXISTIR', fondo: C.naranja, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { caro1, caro2, caro3, chip, etiq, titular, bomba, subtitulos };
}

export const beat02 = {
  id: 'beat_02',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(2, ACTOS.gancho, construir, progreso);
    const { caro1, caro2, caro3, chip, etiq, titular, bomba, subtitulos } = esc.api;

    const tBomba = SFX(1, A.duracion * 0.42);
    const qEncoge = tramo(tLocal, tBomba, tBomba + 0.9, ease.inOut);
    const sCaro = mezcla(1.0, 0.56, qEncoge);
    caro1.poner({ x: 140, y: 490 + qEncoge * 65, s: sCaro, r: -10, op: mezcla(0.95, 0.65, qEncoge) });
    caro2.poner({ x: 565, y: 490 + qEncoge * 65, s: sCaro, r: 10, op: mezcla(0.95, 0.65, qEncoge) });
    caro3.poner({ x: 355, y: 430 + qEncoge * 30, s: sCaro * 0.9, r: 0, op: mezcla(0.85, 0.4, qEncoge) });

    const qChip = tramo(tLocal, 0.08, 0.55, ease.back);
    chip.poner({ x: 355, y: 545 + Math.sin(tLocal * 3) * 5, s: mezcla(0.6, 1.04, qChip), r: Math.sin(tLocal * 1.6) * 2, op: qChip });

    const qEt = tramo(tLocal, 0.45, 0.85, ease.back);
    etiq.poner({ texto: 'ZEN 2 · 2020 · USD 120', fondo: '#FFFFFF', color: C.tinta, x: 355, y: 760, s: qEt, r: -1.5, op: qEt });

    titular.poner(tLocal);
    bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      closeup: { tIni: 0.4, tFin: A.duracion, orig: [355, 545], zoom: 1.12 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.violeta, dir: 'der' },
      sale: { tipo: 'X2', color: '#FFFFFF' },
    });
  },
};
