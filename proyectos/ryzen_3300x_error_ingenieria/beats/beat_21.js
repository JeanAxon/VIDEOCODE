// Beat 21 — Acto 6 · Nostalgia: Chip naranja sobre pedestal de museo con foco + sello MITO.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, DORADO } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';
import { svgPedestalMuseo } from '../utileria/iconos.js';

const A = ANCLAS.beat_21;
const SFX = tiempoSfx(ANCLAS, 21);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const pedestal = objeto(medio, svgPedestalMuseo(), 340, 170, { sombra: 8 });
  const chip = objeto(heroe, svgChipProcesador({ nombre: 'RYZEN 3 3300X', sub: 'LEYENDA', nucleos: 4, color: NARANJA_3300X, tam: 260, aura: true }), 260, 260, { sombra: 10 });
  const sello = crearPegatina(frente, { fs: 34, relleno: '8px 24px', radio: 16, borde: 5 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'MITO',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'UN MITO', fondo: DORADO, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { pedestal, chip, sello, titular, bomba, subtitulos };
}

export const beat21 = {
  id: 'beat_21',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(21, ACTOS.nostalgia, construir, progreso);
    const { pedestal, chip, sello, titular, bomba, subtitulos } = esc.api;

    pedestal.poner({ x: 355, y: 745, s: 1, op: 1 });
    const qC = tramo(tLocal, 0.08, 0.65, ease.out);
    chip.poner({ x: 355, y: 535 + Math.sin(tLocal * 2.4) * 6, s: mezcla(0.85, 1.04, qC), op: qC });

    const tSel = SFX(2, A.duracion * 0.55);
    const qS = tramo(tLocal, tSel - 0.05, tSel + 0.25, ease.back);
    sello.poner({ texto: '★ MITO ★', fondo: DORADO, color: C.tinta, x: 520, y: 425, s: mezcla(1.6, 1, qS), r: 10, op: qS });

    titular.poner(tLocal);
    bomba.poner(tLocal, tSel, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      foco: { tIni: 0.2, tFin: A.duracion, blur: 2.5 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: ACTOS.nostalgia, dir: 'der' },
      sale: { tipo: 'X2', color: '#FFFFFF' },
    });
  },
};
