// Beat 01 — Acto 1 · Gancho: Avatar chip + sello CASO CLASIFICADO + zapato cómico ¡AUCH!.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';
import { svgZapatoAuch } from '../utileria/iconos.js';

const A = ANCLAS.beat_01;
const SFX = tiempoSfx(ANCLAS, 1);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const avatar = objeto(heroe, svgAvatarChip({ estado: 'normal', color: NARANJA_3300X, tam: 250 }), 250, 250, { sombra: 10 });
  const sello = crearPegatina(medio, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
  const zapato = objeto(frente, svgZapatoAuch(), 210, 150, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'PIE',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: '¡AUCH!', fondo: C.amarillo, color: C.rojo, y: 296 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { avatar, sello, zapato, titular, bomba, subtitulos };
}

export const beat01 = {
  id: 'beat_01',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(1, ACTOS.gancho, construir, progreso);
    const { avatar, sello, zapato, titular, bomba, subtitulos } = esc.api;

    const qAv = tramo(tLocal, 0.0, 0.45, ease.back);
    avatar.poner({ x: 355, y: 590 + Math.sin(tLocal * 3) * 5, s: mezcla(0.7, 1.02, qAv), r: Math.sin(tLocal * 1.8) * 2, op: 1 });

    const tSello = SFX(3, A.duracion * 0.48);
    const qSello = tramo(tLocal, tSello - 0.08, tSello + 0.22, ease.back);
    sello.poner({ texto: 'CASO CLASIFICADO', fondo: C.rojo, color: '#FFFFFF', x: 355, y: 416, s: mezcla(1.6, 1, qSello), r: -4, op: qSello });

    const tZap = SFX(2, A.duracion * 0.32);
    const qZap = tramo(tLocal, tZap, tZap + 0.35, ease.back);
    zapato.poner({ x: mezcla(620, 520, qZap), y: 725, s: qZap, r: mezcla(18, -6, qZap), op: qZap });

    titular.poner(tLocal);
    bomba.poner(tLocal, tSello, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.07], orig: [355, 540] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6_INICIAL', foco: [355, 540] },
      sale: { tipo: 'X1', color: C.violeta, dir: 'der' },
    });
  },
};
