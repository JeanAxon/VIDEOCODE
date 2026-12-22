// Beat 08 — Zoom macro anatómico al esfínter esofágico inferior (compuerta muscular).
import { componerBeatPapel2D, tramo, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, crearMacroEsfinter, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(7, { semilla: 8 }),
  camara: { zoom: [0.95, 1.2], pan: [0, 8], orig: [360, 595] },
  titular: {
    texto: 'LA COMPUERTA SE RELAJA',
    palabraAcento: 'COMPUERTA',
    colorAcento: PALETA_SALUD.acido,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'ANILLO MUSCULAR (EEI)',
    fondo: PALETA_SALUD.acido,
    color: '#FFFFFF',
    fs: 40,
  },
  construir({ capas, ctx }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 8 });
    const esfinter = crearMacroEsfinter(capas.heroe, { x: 360, y: 595, escala: 1.02 });
    const fx = crearFXPantalla(null, { ctx });
    return { bg, esfinter, fx };
  },
  render(o, t, { tBomba }) {
    o.bg.actualizar(t);
    const apertura = 0.05 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.1), 1.3);
    o.esfinter.actualizar({
      tSeg: t,
      px: 360,
      py: 595,
      esc: 1.0 + 0.03 * respirarSutil(t, 2.4, 1),
      apertura,
      opacidad: 1,
    });
    o.fx.vigneta(0.14 + 0.06 * tramo(t, tBomba - 0.1, tBomba + 0.2));
  },
});
