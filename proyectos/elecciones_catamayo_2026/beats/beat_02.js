import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras } from '../utileria/estadoEscena.js';

/**
 * Beat 02 (0:04–0:08 · 4.0 s): Entran Armando Figueroa, Rommel Durán y Juan Altamirano
 * sobre 3 columnas casi empatadas en el Parque Central con ??% ocultando al #1.
 */
export const beat02 = {
  id: 'beat_02',
  duracion: 4.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parque', cintillo: true });

    const pSubida = progresoTramo(progreso, 0.05, 0.48, easing.easeOutBack);
    const pulso = Math.sin(tLocal * 4.2) * 0.04;

    montarTop3EnBarras(ctx, {
      altFig: mezclar(0.12, 1.28 + pulso, pSubida),
      altDur: mezclar(0.12, 1.32 - pulso, pSubida),
      altAlt: mezclar(0.12, 1.38 + pulso * 0.7, pSubida),
      placaFig: '??%',
      placaDur: '??%',
      placaAlt: '??%',
      estiloFig: { colorFondo: '#161616', colorTexto: '#FACC15' },
      estiloDur: { colorFondo: '#161616', colorTexto: '#FACC15' },
      estiloAlt: { colorFondo: '#161616', colorTexto: '#FACC15' },
      estadoFig: 'saludo',
      estadoDur: 'saludo',
      estadoAlt: 'saludo',
      tLocal,
      escalaPersonaje: 0.96,
      zBase: 0.05,
    });

    // Cámara continua desde beat_01 -> beat_03
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.65, -0.55, pCam), 3.15, mezclar(10.6, 10.0, pCam));
    ctx.camaraRig.objetivo.set(0, mezclar(1.75, 1.85, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.05, 1.12, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('TRIPLE EMPATE A MENOS DE 2 PUNTOS', 'negro', tLocal, 0.12);
    // Los nombres y ??% viven integrados en cada pilar para mantener la pantalla limpia
  },
};
