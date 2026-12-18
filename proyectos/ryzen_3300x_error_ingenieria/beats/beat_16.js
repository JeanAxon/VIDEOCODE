// Beat 16 — Acto 4 · La Pelea: Barra casi pareja + sello +5% A +20% (SEGÚN EL JUEGO) + chip naranja persiguiendo al azul.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_16;
const SFX = tiempoSfx(ANCLAS, 16);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const panel = objeto(
    medio,
    `<div style="width:580px;padding:18px 22px;border-radius:20px;background:#FFFFFF;border:5px solid ${C.tinta}">
      <div style="display:flex;justify-content:space-between;font-family:${F_MONO};font-size:16px;font-weight:900;margin-bottom:10px">
        <span style="color:${C.tinta}">VIDEOJUEGOS</span>
        <span style="color:${NARANJA_3300X}">+5% A +20% · SEGÚN EL JUEGO</span>
      </div>
      <div style="height:26px;border-radius:8px;background:${AZUL_3700X};border:3px solid ${C.tinta};width:86%;margin-bottom:8px"></div>
      <div style="height:26px;border-radius:8px;background:${NARANJA_3300X};border:3px solid ${C.tinta};width:76%"></div>
    </div>`,
    580,
    126,
    { sombra: 8 }
  );

  const perseguidor = objeto(heroe, svgChipProcesador({ nombre: '3300X', sub: '¡EY!', nucleos: 4, color: NARANJA_3300X, tam: 185, ojos: true }), 185, 185, { sombra: 8 });
  const perseguido = objeto(heroe, svgChipProcesador({ nombre: '3700X', sub: '8N/16H', nucleos: 8, color: AZUL_3700X, tam: 205 }), 205, 205, { sombra: 8 });
  const aliento = crearPegatina(frente, { fs: 22, relleno: '6px 14px', radio: 14, borde: 4 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: '20%',
    colorAcento: NARANJA_3300X,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'EN LA NUCA', fondo: C.naranja, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { panel, perseguidor, perseguido, aliento, titular, bomba, subtitulos };
}

export const beat16 = {
  id: 'beat_16',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(16, ACTOS.pelea, construir, progreso);
    const { panel, perseguidor, perseguido, aliento, titular, bomba, subtitulos } = esc.api;

    panel.poner({ x: 355, y: 455, s: 1, op: 1 });

    const qPers = tramo(tLocal, 0.2, A.duracion - 0.3, ease.inOut);
    const xBase = mezcla(235, 420, qPers);
    perseguidor.poner({ x: xBase - 92, y: 695 + Math.sin(tLocal * 18) * 6, s: 1, r: 7, op: 1 });
    perseguido.poner({ x: xBase + 108, y: 690 + Math.cos(tLocal * 18) * 6, s: 1, r: 5, op: 1 });
    aliento.poner({ texto: '💨 ¡HUFF!', fondo: '#FFFFFF', color: C.tinta, x: xBase + 2, y: 615, s: 0.9, r: -6, op: tramo(tLocal, 0.6, 1.0, ease.out) });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(2, A.duracion * 0.45), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.05] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X5', color: C.naranja },
      sale: { tipo: 'X6', color: C.tinta, foco: [355, 560] },
    });
  },
};
