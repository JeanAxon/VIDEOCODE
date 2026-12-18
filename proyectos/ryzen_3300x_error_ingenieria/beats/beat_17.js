// Beat 17 — Acto 5 · Aviso Serio: Entra con X6 (iris a tinta), titular sobrio, avatar serio sin sonrisa, pausa dramática.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, GRIS_CHIP } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_17;
const SFX = tiempoSfx(ANCLAS, 17);

function construir(esc) {
  const { heroe } = esc.capas;
  const avatar = objeto(heroe, svgAvatarChip({ estado: 'serio', color: GRIS_CHIP, tam: 260 }), 260, 260, { sombra: 10 });

  const titular = crearTitular(esc.ui.titular, { texto: A.titular, sobrio: true });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'SOLO EN JUEGOS', fondo: '#E2E8F0', color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { avatar, titular, bomba, subtitulos };
}

export const beat17 = {
  id: 'beat_17',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(17, ACTOS.aviso, construir, progreso);
    const { avatar, titular, bomba, subtitulos } = esc.api;

    const qAv = tramo(tLocal, 0.12, 0.55, ease.out);
    avatar.poner({ x: 355, y: 585, s: mezcla(0.88, 1.05, qAv), op: qAv });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.45), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.03] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6', color: C.tinta, foco: [355, 560] },
      sale: { tipo: 'X4', color: ACTOS.aviso },
    });
  },
};
