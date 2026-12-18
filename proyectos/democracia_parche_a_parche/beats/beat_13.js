// beat_13 — «UNA PERSONA, UN VOTO» [CICLO 6 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearFilaUrna } from '../utileria/ilustraciones.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'UNA PERSONA, UN VOTO', palabraAcento: 'UN VOTO', colorAcento: C.hiloVerde },
  bomba: { texto: 'UN VOTO', fondo: C.hiloVerde, color: C.blanco, fs: 66 },
  transicion: TRANSICIONES[12],
  camara: (t, { tBomba }) => ({
    zoom: [1.00, 1.04],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 13);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 13, yBase: 825, escalaBase: 0.56 });
    const heroe = crearFilaUrna(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 13, 12);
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
    o.fx.insigniaLateral('PARCHE 6/9', progreso);
  },
});
