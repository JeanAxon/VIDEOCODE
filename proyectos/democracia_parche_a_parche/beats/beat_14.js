// beat_14 — «VOTO CON TRAMPA» [CICLO 7 · PROBLEMA]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloPERO, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearUrnaTrampa } from '../utileria/ilustraciones.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'VOTO CON TRAMPA', palabraAcento: 'TRAMPA', colorAcento: C.hiloRojo },
  bomba: { texto: 'TRAMPA', fondo: C.hiloRojo, color: C.blanco, fs: 68 },
  transicion: TRANSICIONES[13],
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 0.99],
    sacudidas: [[tBomba, 0.12, 8]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 14);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 14, yBase: 825, escalaBase: 0.55 });
    const heroe = crearUrnaTrampa(capas.heroe);
    const sello = crearSelloPERO(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 14, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('pero')?.t0 ?? 0.25;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 1.0, op: 0.72 });
    o.heroe.actualizar(t, { tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.8 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloRojo });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.11, color: C.hiloRojo });
  },
});
