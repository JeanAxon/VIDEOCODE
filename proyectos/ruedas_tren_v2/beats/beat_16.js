import * as THREE from 'three';
import { mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 16 — Cenital con estela sinusoidal: oscilación de caza en línea recta
export const beat16 = {
  id: 'beat_16',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;
    o.estelaCaza.visible = true;

    // El eje sigue la onda sinusoidal de caza a lo largo de Z
    const zPos = mezclar(-4.2, 4.2, progreso);
    const xPos = Math.sin(zPos * 1.35) * 0.28;
    const dxDz = Math.cos(zPos * 1.35) * 0.28 * 1.35;

    o.parConico.grupo.position.set(xPos, o.parConico.alturaCentroY, zPos);
    o.parConico.grupo.rotation.y = Math.atan(dxDz);
    o.parConico.girar(zPos * 1.8);

    // Cámara cenital ligeramente inclinada siguiendo el zig-zag
    fijarCamara(
      ctx,
      [0.0, 10.6, zPos + 2.2],
      [0.0, 0.5, zPos],
      1.06,
      0.25
    );

    ctx.hud.mostrarTitularPop('OSCILACIÓN DE CAZA', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(xPos, 1.0, zPos),
      'VAIVÉN SINUSOIDAL',
      ventanaOpacidad(progreso, 0.20, 0.88),
      -40,
      -105
    );
  },
};
