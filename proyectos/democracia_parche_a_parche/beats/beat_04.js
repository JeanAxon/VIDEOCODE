// beat_04 — «LA PLAZA YA NO CABE» [CICLO 2 · PROBLEMA]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloPERO, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearPlazaDesbordada } from '../utileria/ilustraciones.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'LA PLAZA YA NO CABE', palabraAcento: 'NO CABE', colorAcento: C.hiloRojo },
  bomba: { texto: 'IMPOSIBLE', fondo: C.hiloRojo, color: C.blanco, fs: 52 },
  transicion: TRANSICIONES[3],
  camara: (t, { tBomba }) => ({
    zoom: [1.00, 1.05],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 4);
    const multitud = crearMultitud(capas.medio, { cantidad: 10, semilla: 4, yBase: 825, escalaBase: 0.56 });
    const heroe = crearPlazaDesbordada(capas.heroe);
    const sello = crearSelloPERO(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 4, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('pero')?.t0 ?? 0.25;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 1.2, op: 0.72 });
    o.heroe.actualizar(t, { tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.8 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloRojo });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.11, color: C.hiloRojo });
  },
});
