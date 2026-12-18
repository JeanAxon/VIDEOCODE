// beat_02 — «UN SOLO JEFE» [CICLO 1 · PROBLEMA]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearPlazaJefe } from '../utileria/ilustraciones.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'UN SOLO JEFE', palabraAcento: 'JEFE', colorAcento: C.hiloRojo },
  bomba: { texto: 'JEFE', fondo: C.hiloRojo, color: C.blanco, fs: 72 },
  transicion: TRANSICIONES[1],
  camara: (t, { tBomba }) => ({
    zoom: [1.00, 1.05],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 2);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 2, yBase: 825, escalaBase: 0.55 });
    const heroe = crearPlazaJefe(capas.heroe);
    const polvo = crearPolvoPapel(capas.frente, 2, 10);
    return { colcha, multitud, heroe, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tFrenar = palabra('frenarlo')?.t0 ?? duracion * 0.6;
    const tLey = palabra('ley')?.t0 ?? duracion * 0.85;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: t > tBomba ? 1.3 : 0.7, op: 0.72 });
    o.heroe.actualizar(t, { tBomba, tFrenar, tLey });
    o.polvo.actualizar(t, { intensidad: 0.7 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloRojo });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.11, color: C.hiloRojo });
  },
});
