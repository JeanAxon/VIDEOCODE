// beat_20 — «¿QUÉ PARCHE FALTA?» [CIERRE RITUAL + TARJETA GUARDABLE + LOOP]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearColchaCompleta } from '../utileria/ilustraciones.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: '¿QUÉ PARCHE FALTA?', palabraAcento: 'FALTA', colorAcento: C.dorado },
  bomba: { texto: 'OBRA', fondo: C.dorado, color: C.tinta, fs: 72 },
  transicion: TRANSICIONES[19],
  camara: (t, { tBomba }) => ({
    pullBack: true,
    zoom: [1.00, 1.03],
    punch: [{ t: tBomba, amp: 0.06 }],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 20);
    const multitud = crearMultitud(capas.medio, { cantidad: 8, semilla: 20, yBase: 832, escalaBase: 0.56 });
    const heroe = crearColchaCompleta(capas.heroe);
    const polvo = crearPolvoPapel(capas.frente, 20, 10);
    return { colcha, multitud, heroe, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso, duracion } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    o.colcha.actualizar(t, { tBomba });
    o.multitud.actualizar(t, { intensidad: 0.85, op: 0.82 });
    o.heroe.actualizar(t, { tBomba });
    o.polvo.actualizar(t, { intensidad: 0.65 });
    const pBomba = tBomba / Math.max(0.1, duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.07, color: C.dorado });
  },
});
