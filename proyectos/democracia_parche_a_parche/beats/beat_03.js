// beat_03 — «TODOS A LA PLAZA» [CICLO 1 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearAsamblea } from '../utileria/ilustraciones.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'TODOS A LA PLAZA', palabraAcento: 'PLAZA', colorAcento: C.hiloVerde },
  bomba: { texto: 'ASAMBLEA', fondo: C.hiloVerde, color: C.blanco, fs: 56 },
  transicion: TRANSICIONES[2],
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.00],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 3);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 3, yBase: 825, escalaBase: 0.56 });
    const heroe = crearAsamblea(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 3, 10);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('entonces')?.t0 ?? 0.25;
    const tMano = palabra('levantaba')?.t0 ?? duracion * 0.45;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 0.9, op: 0.72 });
    o.heroe.actualizar(t, { tMano, tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.75 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloVerde });
    o.fx.insigniaLateral('PARCHE 1/9', progreso);
  },
});
