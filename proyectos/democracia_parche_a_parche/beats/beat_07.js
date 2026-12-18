// beat_07 — «EL CARGO TIENE FECHA» [CICLO 3 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearUrnaCalendario } from '../utileria/ilustraciones.js';

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'EL CARGO TIENE FECHA', palabraAcento: 'FECHA', colorAcento: C.hiloVerde },
  bomba: { texto: 'ELECCIONES', fondo: C.hiloVerde, color: C.blanco, fs: 56 },
  transicion: TRANSICIONES[6],
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.00],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 7);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 7, yBase: 825, escalaBase: 0.56 });
    const heroe = crearUrnaCalendario(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 7, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('entonces')?.t0 ?? 0.25;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 0.9, op: 0.72 });
    o.heroe.actualizar(t, { tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.75 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloVerde });
    o.fx.insigniaLateral('PARCHE 3/9', progreso);
  },
});
