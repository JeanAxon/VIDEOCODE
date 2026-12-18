// beat_12 — «¿POR QUÉ CASI NADIE?» · Tanda 3 (Papel 2D Cinético)
import { ease, tramo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C, FONDO_BEAT, BOMBAS, transicionDeBeat,
  crearDecorFondo, crearEscenaMedio, crearCapaFrente,
} from '../utileria/etiqueta.js';
import { crearPuertaTrampa } from '../utileria/ilustraciones.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[12],
  titular: { texto: '¿POR QUÉ CASI NADIE?', palabraAcento: 'NADIE', colorAcento: C.rojo },
  bomba: BOMBAS[12],
  transicion: transicionDeBeat(12),
  camara: (t, dur, tBomba) => ({
    zoom: [1.05, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    return {
      deco: crearDecorFondo(capas.fondo, { color: C.tinta, semilla: 122 }),
      escena: crearEscenaMedio(capas.medio, { color: C.tinta, acento: C.rojo, semilla: 122 }),
      trampa: crearPuertaTrampa(capas.heroe),
      frente: crearCapaFrente(capas.frente, ctx, { color: C.rojo, semilla: 122 }),
    };
  },
  render(o, t, { duracion, tBomba }) {
    o.deco.actualizar(t);
    o.escena.actualizar(t);
    o.frente.actualizar(t, duracion, tBomba);
    const act = tramo(t, tBomba - 0.15, tBomba + 0.4, ease.out);
    o.trampa.actualizar({
      x: 360,
      y: 605,
      resorteAmp: act * (0.6 + 0.4 * Math.sin(t * 7)),
      parpadeo: t >= tBomba - 0.1 ? (Math.sin(t * 9) > -0.2 ? 1 : 0.28) : 0,
    });
  },
});
