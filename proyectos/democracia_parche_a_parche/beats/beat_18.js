// beat_18 — «LA CONFIANZA SE ROMPE» [CICLO 9 · PROBLEMA · ACTUALIDAD]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloPERO, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearPantallasFalsas } from '../utileria/ilustraciones.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'LA CONFIANZA SE ROMPE', palabraAcento: 'ROMPE', colorAcento: C.hiloRojo },
  bomba: { texto: 'DESCONFIANZA', fondo: C.hiloRojo, color: C.blanco, fs: 48 },
  transicion: TRANSICIONES[17],
  camara: (t, { tBomba }) => ({
    zoom: [1.00, 1.06],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 18);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 18, yBase: 825, escalaBase: 0.55 });
    const heroe = crearPantallasFalsas(capas.heroe);
    const sello = crearSelloPERO(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 18, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('pero')?.t0 ?? 0.25;
    const tVacio = palabra('vacia')?.t0 ?? duracion * 0.78;
    const opMult = t > duracion - 1.5 ? Math.max(0.15, 0.72 * (1 - (t - (duracion - 1.5)) / 1.5)) : 0.72;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 0.8, op: opMult });
    o.heroe.actualizar(t, { tBomba, tVacio });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: t > duracion - 1.2 ? 0.3 : 0.75 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloRojo });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.11, color: C.hiloRojo });
  },
});
