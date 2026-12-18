// Beat 22 — Acto 6 · Nostalgia: Estante de tienda vaciándose (volarEnArco) + sello AGOTADO + unicornio dorado con chispas.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearPegatina, volarEnArco, crearParticulas,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, NARANJA_3300X, DORADO } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgEstanteTienda, svgUnicornioDorado } from '../utileria/iconos.js';
import { svgChipProcesador } from '../utileria/chipProcesador.js';

const A = ANCLAS.beat_22;
const SFX = tiempoSfx(ANCLAS, 22);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const estantes = Array.from({ length: 7 }, (_, k) => objeto(medio, svgEstanteTienda({ restantes: k }), 516, 288, { sombra: 8 }));
  const voladores = Array.from({ length: 4 }, () =>
    objeto(heroe, svgChipProcesador({ nombre: '3300X', sub: '$120', nucleos: 4, color: NARANJA_3300X, tam: 120 }), 120, 120, { sombra: 4 })
  );
  const sello = crearPegatina(frente, { fs: 42, relleno: '8px 26px', radio: 14, borde: 6 });
  const unicornio = objeto(heroe, svgUnicornioDorado(), 260, 260, { sombra: 8 });
  const chispas = crearParticulas(frente, 16, 'chispa', { colores: [DORADO, '#FFFFFF', NARANJA_3300X] });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'UNICORNIO',
    colorAcento: C.violeta,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'AGOTADO', fondo: C.rojo, color: '#FFFFFF', y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { estantes, voladores, sello, unicornio, chispas, titular, bomba, subtitulos };
}

export const beat22 = {
  id: 'beat_22',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(22, ACTOS.nostalgia, construir, progreso);
    const { estantes, voladores, sello, unicornio, chispas, titular, bomba, subtitulos } = esc.api;

    const tSello = SFX(2, A.duracion * 0.45);
    const tUni = SFX(3, A.duracion * 0.62);
    const qVacia = tramo(tLocal, 0.15, tSello, ease.lineal);
    const rest = Math.max(0, Math.min(6, Math.round(mezcla(6, 0, qVacia))));
    const qFaseUni = tramo(tLocal, tUni - 0.15, tUni + 0.3, ease.inOut);

    for (let k = 0; k <= 6; k += 1) {
      estantes[k].poner({ x: 355, y: 555, s: mezcla(1, 0.85, qFaseUni), op: k === rest ? (1 - qFaseUni) : 0 });
    }
    for (let i = 0; i < voladores.length; i += 1) {
      const qv = tramo(tLocal, 0.2 + i * 0.35, 0.85 + i * 0.35, ease.lineal);
      volarEnArco(voladores[i], qv, { x: 260 + i * 60, y: 520 }, { x: i % 2 ? 760 : -60, y: 310 }, { arco: 110, giro: 210, s0: 0.8, s1: 0.4 });
    }

    const qSel = tramo(tLocal, tSello - 0.05, tSello + 0.25, ease.back);
    sello.poner({ texto: 'AGOTADO', fondo: C.rojo, color: '#FFFFFF', x: 355, y: 555, s: mezcla(1.7, 1, qSel), r: -8, op: qSel * (1 - qFaseUni) });

    unicornio.poner({ x: 355, y: 575 + Math.sin(tLocal * 3) * 6, s: mezcla(0.65, 1.08, qFaseUni), op: qFaseUni });
    chispas.poner(tLocal, { t0: tUni, x: 355, y: 575, dur: 1.4, radio: 170 });

    titular.poner(tLocal);
    bomba.poner(tLocal, tSello, { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.04], pullBack: true });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#FFFFFF' },
      sale: { tipo: 'X3', color: ACTOS.aviso },
    });
  },
};
