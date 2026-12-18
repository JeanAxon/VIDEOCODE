// Beat 13 — Acto 4 · La Pelea: Chip azul RYZEN 7 3700X · 8N/16H con aura + avatar sorprendido.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_13;
const SFX = tiempoSfx(ANCLAS, 13);

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const chip = objeto(heroe, svgChipProcesador({ nombre: 'RYZEN 7 3700X', sub: '8N / 16H', nucleos: 8, color: AZUL_3700X, tam: 310, aura: true }), 310, 310, { sombra: 10 });
  const etiq = crearPegatina(frente, { fs: 24, relleno: '8px 20px', radio: 14, borde: 5 });
  const avatar = objeto(frente, svgAvatarChip({ estado: 'sorpresa', color: NARANJA_3300X, tam: 155 }), 155, 155, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'MAYOR',
    colorAcento: AZUL_3700X,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'HERMANO MAYOR', fondo: AZUL_3700X, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { chip, etiq, avatar, titular, bomba, subtitulos };
}

export const beat13 = {
  id: 'beat_13',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(13, ACTOS.pelea, construir, progreso);
    const { chip, etiq, avatar, titular, bomba, subtitulos } = esc.api;

    const qC = tramo(tLocal, 0.08, 0.55, ease.back);
    chip.poner({ x: 375, y: 540 + Math.sin(tLocal * 3) * 5, s: mezcla(0.65, 1.06, qC), op: qC });

    const qEt = tramo(tLocal, 0.4, 0.8, ease.back);
    etiq.poner({ texto: 'RYZEN 7 3700X · 8N / 16H', fondo: AZUL_3700X, color: '#FFFFFF', x: 375, y: 745, s: qEt, r: -1.5, op: qEt });

    const qAv = tramo(tLocal, 0.35, 0.8, ease.back);
    avatar.poner({ x: 112, y: 750, s: qAv, r: -6, op: qAv });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(2, A.duracion * 0.4), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.05], pullBack: true });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#FFFFFF' },
      sale: { tipo: 'X4', color: ACTOS.pelea },
    });
  },
};
