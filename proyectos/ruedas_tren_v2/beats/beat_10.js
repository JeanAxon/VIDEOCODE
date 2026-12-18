import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 10 — Frontal rasante: el eje se desplaza lateralmente hacia la derecha
export const beat10 = {
  id: 'beat_10',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Desplazamiento lateral funcional del eje (+X hacia la derecha) mientras rueda
    const pDesp = progresoTramo(progreso, 0.22, 0.72, easing.easeInOutCubic);
    const xDesp = mezclar(0.0, 0.16, pDesp);
    const zAvance = mezclar(-0.8, 0.8, progreso);
    o.parConico.grupo.position.set(xDesp, o.parConico.alturaCentroY, zAvance);
    o.parConico.girar(zAvance * 1.5);

    // Cámara frontal rasante al par montado
    fijarCamara(
      ctx,
      [0.0, 1.65, zAvance + 6.4],
      [0.0, 0.88, zAvance],
      1.42,
      0.3
    );

    // Flecha técnica azul indicando el desplazamiento lateral hacia la derecha
    const esc = progresoTramo(progreso, 0.20, 0.34, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.90, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(-0.45, o.parConico.alturaCentroY + 0.55, zAvance),
      new THREE.Vector3(0.55, o.parConico.alturaCentroY + 0.55, zAvance),
      esc
    );

    ctx.hud.mostrarTitularPop('DESPLAZAMIENTO LATERAL', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.45, o.parConico.alturaCentroY + 0.55, zAvance),
      'SE CORRE A LA DERECHA',
      ventanaOpacidad(progreso, 0.26, 0.88),
      0,
      -105
    );
  },
};
