// Beat 20 — Acto 6 · Monstruo: Vuelve la saturación (Lila) -> disfraz de cartón GAMA BAJA se rasga y aparece monstruito con músculos.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_20;
const SFX = tiempoSfx(ANCLAS, 20);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const disfraz = objeto(heroe, svgChipProcesador({ color: NARANJA_3300X, tam: 300, disfraz: true }), 300, 300, { sombra: 10 });
  const monstruo = objeto(frente, svgChipProcesador({ nombre: 'RYZEN 3 3300X', sub: '¡MONSTRUO!', nucleos: 4, color: NARANJA_3300X, tam: 320, aura: true, monstruo: true }), 320, 320, { sombra: 12 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'MONSTRUO',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'MONSTRUO', fondo: C.naranja, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { disfraz, monstruo, titular, bomba, subtitulos };
}

export const beat20 = {
  id: 'beat_20',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(20, ACTOS.monstruo, construir, progreso);
    const { disfraz, monstruo, titular, bomba, subtitulos } = esc.api;

    const tRasga = SFX(2, A.duracion * 0.5);
    const qRasga = tramo(tLocal, tRasga, tRasga + 0.35, ease.back);
    disfraz.poner({ x: 355, y: 585 - qRasga * 60, s: mezcla(1, 1.25, qRasga), r: qRasga * 16, op: 1 - qRasga });
    monstruo.poner({ x: 355, y: 585 + Math.sin(tLocal * 5) * 6, s: mezcla(0.55, 1.06, qRasga), r: Math.sin(tLocal * 3) * 3, op: qRasga });

    titular.poner(tLocal);
    bomba.poner(tLocal, tRasga + 0.05, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: tRasga, amp: 0.08 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: ACTOS.monstruo },
      sale: { tipo: 'X1', color: ACTOS.nostalgia, dir: 'der' },
    });
  },
};
