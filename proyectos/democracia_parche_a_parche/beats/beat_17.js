// beat_17 — «LUZ SOBRE EL PODER» [CICLO 8 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearCortinaLuz } from '../utileria/ilustraciones.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'LUZ SOBRE EL PODER', palabraAcento: 'LUZ', colorAcento: C.hiloVerde },
  bomba: { texto: 'TRANSPARENCIA', fondo: C.hiloVerde, color: C.blanco, fs: 46 },
  transicion: TRANSICIONES[16],
  camara: (t, { tBomba }) => ({
    zoom: [0.99, 1.05],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 17);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 17, yBase: 825, escalaBase: 0.56 });
    const heroe = crearCortinaLuz(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 17, 12);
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
    o.polvo.actualizar(t, { intensidad: 0.85 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.hiloVerde });
    o.fx.insigniaLateral('PARCHE 8/9', progreso);
  },
});
