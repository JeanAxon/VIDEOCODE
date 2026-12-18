import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  ESTACIONES,
  prepararFrameVivo,
  reboteAmortiguado,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(2);

// BEAT 02 — Travelling continuo al auto en carretera: frenado real con compresión de suspensión e inercia
export const beat02 = {
  id: 'beat_02',
  duracion: 5.8,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    // La cámara llega primero (0..0.14) y el auto acelera/frena cuando ya está perfectamente encuadrado (0.14..0.58)
    const pAvance = progresoTramo(progreso, 0.14, 0.56, easing.easeOutCubic);
    const xRel = mezclar(-2.2, 0.65, pAvance);
    const tFreno = Math.max(0, (progreso - 0.54) * 2.4);
    const rebote = reboteAmortiguado(tFreno, 18, 4.5);
    const pGolpe = progresoTramo(progreso, 0.52, 0.64, easing.easeOutCubic);
    const cabeceo = -0.13 * pGolpe * (1 - progresoTramo(progreso, 0.70, 0.96)) + rebote * 0.04;
    const compresion = Math.max(0, 0.07 * pGolpe * (1 - progresoTramo(progreso, 0.72, 0.96)));

    // Sin seguro (solo resorte suave): al frenar, los maniquíes salen lanzados y vuela la gorra del conductor!
    const pLanzamiento = progresoTramo(progreso, 0.52, 0.68, easing.easeOutCubic);
    const pGorra = progresoTramo(progreso, 0.54, 0.86, easing.easeOutCubic);
    o.auto.fijarEstado({
      xAuto: xRel,
      cabeceoAuto: cabeceo,
      compresionSuspension: compresion,
      anguloPendulo: -0.65 * pGolpe + rebote * 0.12,
      mostrarIndicador: true,
      inclinacionManiquies: 0.60 * pLanzamiento + rebote * 0.10,
      latigazoCabeza: 0.38 * pLanzamiento + rebote * 0.14,
      elevacionBrazos: 0.45 * pLanzamiento,
      cinturonTenso: false,
      gorraVolando: pGorra,
    });

    // Cámara lidera: llega en 0..0.14 y luego acompaña el frenado
    const pCam = progresoTramo(progreso, 0, 0.14, easing.easeOutCubic) * 0.92 +
      progresoTramo(progreso, 0.14, 1.0, easing.easeOutCubic) * 0.08;
    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, pCam, easing.lineal);

    // Flecha roja flotando limpiamente delante del parabrisas (z = +1.45, cero penetración al auto)
    const xMundo = ESTACIONES.AUTO_X + xRel;
    const escF = progresoTramo(progreso, 0.52, 0.62, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.96, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(xMundo + 0.55, 2.05, 1.45),
      new THREE.Vector3(xMundo + 2.05, 2.05, 1.45),
      escF
    );

    ctx.hud.mostrarTitularPop('PERO EL RESORTE NO TE SALVA', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(xMundo + 0.75, 1.35, 0.8),
      'INERCIA AL FRENAR',
      ventanaOpacidad(progreso, 0.46, 0.90),
      -70,
      110
    );
  },
};
