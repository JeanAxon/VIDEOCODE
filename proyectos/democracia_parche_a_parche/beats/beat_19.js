// beat_19 — «EL PARCHE FINAL ERES TÚ» [CICLO 9 · SOLUCIÓN]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearSelloENTONCES, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearAgujaCiudadana } from '../utileria/ilustraciones.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'EL PARCHE FINAL ERES TÚ', palabraAcento: 'ERES TÚ', colorAcento: C.azulPueblo },
  bomba: { texto: 'PARTICIPACIÓN', fondo: C.azulPueblo, color: C.blanco, fs: 46 },
  transicion: TRANSICIONES[18],
  camara: (t, { tBomba }) => ({
    zoom: [1.04, 1.00],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 19);
    const multitud = crearMultitud(capas.medio, { cantidad: 10, semilla: 19, yBase: 825, escalaBase: 0.56 });
    const heroe = crearAgujaCiudadana(capas.heroe);
    const sello = crearSelloENTONCES(capas.frente);
    const polvo = crearPolvoPapel(capas.frente, 19, 12);
    return { colcha, multitud, heroe, sello, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion, palabra } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    const tSello = palabra('entonces')?.t0 ?? 0.25;
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 1.0, op: 0.82 });
    o.heroe.actualizar(t, { tBomba });
    o.sello.poner(t, tSello);
    o.polvo.actualizar(t, { intensidad: 0.85 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.08, color: C.azulPueblo });
    o.fx.insigniaLateral('PARCHE 9/9', progreso);
  },
});
