// beat_11 — «DERECHOS QUE NO SE VOTAN» [CICLO 5 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearLibroDerechos } from '../utileria/ilustraciones.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'DERECHOS QUE NO SE VOTAN', palabraAcento: 'DERECHOS', colorAcento: C.hiloVerde },
  bomba: { texto: 'CONSTITUCIÓN', fondo: C.hiloVerde, color: C.blanco, fs: 48 },
  transicion: TRANSICIONES[10],
  camara: (t, { tBomba }) => ({
    zoom: [1.03, 0.99],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 11);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 11, yBase: 825, escalaBase: 0.56 });
    const heroe = crearLibroDerechos(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 11, 10);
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
    o.fx.insigniaLateral('PARCHE 5/9', progreso);
  },
});
