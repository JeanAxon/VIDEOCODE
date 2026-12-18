// beat_01 — «DEMOCRACIA: PARCHE A PARCHE» [GANCHO + PORTADA]
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, TRANSICIONES, crearColchaFondo, crearPolvoPapel } from '../utileria/colcha.js';
import { crearMultitud } from '../utileria/ciudadanos.js';
import { crearColchaPortada } from '../utileria/ilustraciones.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: C.papelCrema,
  titular: { texto: 'DEMOCRACIA: PARCHE A PARCHE', palabraAcento: 'PARCHE', colorAcento: C.hiloVerde },
  bomba: { texto: 'NUEVO', fondo: C.dorado, color: C.tinta, fs: 68 },
  transicion: TRANSICIONES[0],
  camara: (t, { tBomba }) => ({
    zoom: [1.05, 1.00],
    rot: [0.4, -0.4],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 9]],
  }),
  construir({ capas }) {
    const colcha = crearColchaFondo(capas.fondo, 1);
    const multitud = crearMultitud(capas.medio, { cantidad: 6, semilla: 1, yBase: 830, escalaBase: 0.58 });
    const heroe = crearColchaPortada(capas.heroe);
    const polvo = crearPolvoPapel(capas.frente, 1, 10);
    return { colcha, multitud, heroe, polvo, fx: null };
  },
  render(o, t, ctxR) {
    const { ctx, tBomba, progreso } = ctxR;
    if (!o.fx) o.fx = crearFXPantalla(null, { ctx });
    o.colcha.actualizar(t, { tBomba, descoserDesde: tBomba - 0.12 });
    o.multitud.actualizar(t, { intensidad: t > tBomba ? 1.4 : 0.7, op: 0.85 });
    o.heroe.actualizar(t, { tBomba });
    o.polvo.actualizar(t, { intensidad: t > tBomba ? 1.0 : 0.45 });
    const pBomba = tBomba / Math.max(0.1, ctxR.duracion);
    o.fx.flash(progreso, { inicio: Math.max(0, pBomba - 0.02), duracion: 0.08, color: '#FFFFFF' });
    o.fx.lineasImpacto(progreso, { inicio: Math.max(0, pBomba - 0.01), duracion: 0.12, color: C.dorado });
  },
});
