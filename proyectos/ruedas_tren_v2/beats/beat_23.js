import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 23 — 3/4 picada cercano opuesto (-X): los dos conos de acero rodando en perfecta armonía
export const beat23 = {
  id: 'beat_23',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    const zAvance = mezclar(-1.8, 1.8, progreso);
    o.parConico.grupo.position.set(0, o.parConico.alturaCentroY, zAvance);
    o.parConico.girar(zAvance * 1.9);

    // Cámara 3/4 picada cercana en -X acompañando la rodadura limpia
    const pZoom = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [-4.2, 3.2, zAvance + 4.8],
      [0, o.parConico.alturaCentroY, zAvance],
      mezclar(1.32, 1.48, pZoom),
      0.4
    );

    ctx.hud.mostrarTitularPop('DOS CONOS DE ACERO', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, o.parConico.alturaCentroY + 0.3, zAvance),
      'GEOMETRÍA PURA',
      ventanaOpacidad(progreso, 0.22, 0.88),
      0,
      -115
    );
  },
};
