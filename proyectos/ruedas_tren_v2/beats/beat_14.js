import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 14 — 3/4 frontal entrada curva: la inercia empuja el eje hacia el riel exterior
export const beat14 = {
  id: 'beat_14',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaCurva.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Avanza en la curva mientras la fuerza centrífuga desplaza el eje hacia afuera (+radial)
    const u = mezclar(0.16, 0.54, progreso);
    const desfase = mezclar(0.0, 0.17, progresoTramo(progreso, 0.22, 0.72, easing.easeInOutCubic));
    const pt = o.viaCurva.puntoEnCurva(u, desfase);

    o.parConico.grupo.position.set(pt.x, o.parConico.alturaCentroY, pt.z);
    o.parConico.grupo.rotation.y = pt.anguloY;
    o.parConico.girar(progreso * 8.0);

    // Cámara 3/4 frontal siguiendo la entrada a la curva
    fijarCamara(
      ctx,
      [pt.x + 4.8, 3.9, pt.z + 5.6],
      [pt.x, 0.9, pt.z],
      1.18,
      0.4
    );

    // Flecha azul mostrando el empuje de la inercia hacia el riel exterior
    const esc = progresoTramo(progreso, 0.22, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(pt.x - 0.35, 1.55, pt.z),
      new THREE.Vector3(pt.x + 0.85, 1.55, pt.z),
      esc
    );

    ctx.hud.mostrarTitularPop('INERCIA EN LA CURVA', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pt.x + 0.5, 1.55, pt.z),
      'EMPUJE CENTRÍFUGO',
      ventanaOpacidad(progreso, 0.24, 0.88),
      -35,
      -110
    );
  },
};
