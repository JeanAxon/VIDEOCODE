// beat_16 — «EL PODER SE ESCONDE» [CICLO 8 · PROBLEMA]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloPERO, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearMaletinBajoMesa } from '../utileria/ilustraciones.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'EL PODER SE ESCONDE', palabraAcento: 'ESCONDE', colorAcento: C.hiloRojo },
  bomba: { texto: 'CORRUPCIÓN', fondo: C.hiloRojo, color: C.blanco, fs: 52 },
  transicion: TRANSICIONES[15],
  camara: (t, { tBomba }) => ({
    zoom: [1.03, 0.99],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 16);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 16, yBase: 825, escalaBase: 0.55 });
    const heroe = crearMaletinBajoMesa(capas.heroe);
    const sello = crearSelloPERO(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 16, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('pero')?.t0 ?? 0.25;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 0.85, op: 0.72 });
    o.heroe.actualizar(t, { tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.8 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloRojo });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.11, color: C.hiloRojo });
  },
});
