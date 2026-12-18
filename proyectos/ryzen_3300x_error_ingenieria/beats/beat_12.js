// Beat 12 — Acto 4 · La Pelea: Odómetro PassMark 12.600 (APROX.) + balanza igualando a 6 núcleos.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearOdometro, crearPegatina,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgBalanzaEmpate } from '../utileria/iconos.js';

const A = ANCLAS.beat_12;
const SFX = tiempoSfx(ANCLAS, 12);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const odo = crearOdometro(heroe, { valorFinal: 12600, prefijo: '', fs: 82, color: C.tinta });
  const etiq = crearPegatina(medio, { fs: 21, relleno: '6px 16px', radio: 12, borde: 4 });
  const balanza = objeto(frente, svgBalanzaEmpate(), 520, 220, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: '6',
    colorAcento: NARANJA_3300X,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'EMPATE', fondo: C.naranja, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { odo, etiq, balanza, titular, bomba, subtitulos };
}

export const beat12 = {
  id: 'beat_12',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(12, ACTOS.pelea, construir, progreso);
    const { odo, etiq, balanza, titular, bomba, subtitulos } = esc.api;

    const tOdo = SFX(1, A.duracion * 0.15);
    odo.poner(tLocal, { tIni: tOdo, tFin: tOdo + 1.4, x: 355, y: 432, s: 1, op: 1 });
    etiq.poner({ texto: 'PASSMARK CPU MARK (APROX.)', fondo: '#FFFFFF', color: C.tinta, x: 355, y: 506, s: 1, r: 0, op: 1 });

    const tBal = SFX(3, A.duracion * 0.65);
    const qBal = tramo(tLocal, tBal - 0.15, tBal + 0.35, ease.back);
    balanza.poner({ x: 355, y: 695, s: mezcla(0.7, 1, qBal), r: Math.sin(tLocal * 3) * 1.2, op: qBal });

    titular.poner(tLocal);
    bomba.poner(tLocal, tBal, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      foco: { tIni: tOdo, tFin: tBal, blur: 3 },
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.naranja, dir: 'izq' },
      sale: { tipo: 'X2', color: '#FFFFFF' },
    });
  },
};
