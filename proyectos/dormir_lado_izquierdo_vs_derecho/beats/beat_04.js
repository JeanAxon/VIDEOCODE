// Beat 04 — Persona acostada sobre su lado DERECHO en la cama + rayos X: puerta sumergida y reflujo a la garganta.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearEscenaDormirRayosX } from '../utileria/rayosXEstudio.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: '#450A0A',
  velos: false,
  transicion: secuenciaTransiciones(3, { semilla: 4 }),
  camara: { zoom: [1.14, 1.24], pan: [0, -18], orig: [360, 560] },
  titular: {
    texto: 'LADO DERECHO SUMERGE LA PUERTA',
    palabraAcento: 'SUMERGE',
    colorAcento: '#FCA5A5',
    relleno: '#FFFFFF',
    trazoColor: '#450A0A',
    fs: 46,
  },
  bomba: {
    texto: 'SUBE EL ARDOR',
    fondo: '#FDE047',
    color: '#450A0A',
    fs: 46,
  },
  construir({ capas, ctx }) {
    const bg = poblarFondoSalud(capas, { modo: 'noche', semilla: 4 });
    // Capa de tinte rojo suave para alertar el reflujo en close-up
    const tinte = document.createElement('div');
    tinte.style.cssText = 'position:absolute;inset:0;background:radial-gradient(circle at 50% 48%, rgba(220,38,38,0.38), rgba(69,10,10,0.62));pointer-events:none;';
    capas.fondo.appendChild(tinte);
    const xray = crearEscenaDormirRayosX(capas.heroe, { x: 360, y: 585, escala: 1.05 });
    const fx = crearFXPantalla(null, { ctx });
    return { bg, xray, fx };
  },
  render(o, t, { tBomba }) {
    o.bg.actualizar(t);
    const giro = 28 + 60 * tramo(t, 0.1, 1.0, ease.inOut);
    const reflujo = tramo(t, 0.7, tBomba + 0.4, ease.inOut);
    o.xray.actualizar({
      px: 340,
      py: 585 + 4 * respirarSutil(t, 2.2, 1),
      esc: 1.12,
      anguloDeg: giro,
      nivelY: 2,
      reflujo: 0.25 + 0.75 * reflujo,
      mostrarCama: true,
      etiqueta: 'DERECHO: PUERTA SUMERGIDA',
      colorBordeTag: '#F87171',
      tSeg: t,
    });
    o.fx.flash(tramo(t, tBomba - 0.04, tBomba + 0.12), { inicio: 0.1, duracion: 0.6, opacidadMax: 0.1 });
  },
});
