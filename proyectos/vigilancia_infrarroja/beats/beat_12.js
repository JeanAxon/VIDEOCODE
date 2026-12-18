import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 12 — Tormenta y apagón: se corta la electricidad y monitor + grabadora mueren
export const beat12 = {
  id: 'beat_12',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'tormenta');
  },
  actualizar(ctx, tLocal, progreso) {
    const esCorte = progreso > 0.48;
    const o = prepararEstadoBase(ctx, esCorte ? 'noche' : 'tormenta');

    if (progreso < 0.42) {
      // Primera mitad: lluvia cayendo sobre el local
      o.entorno.fijarLluvia(true, tLocal);
      o.camFrente.grupo.visible = true;
      o.camDer.grupo.visible = true;
      moverCamara(ctx, [7.8, 6.6, 8.2], [6.6, 5.8, 7.2], [0, 1.4, -0.3], [0, 1.4, -0.3], progreso / 0.42);
    } else {
      // Segunda mitad: el rack se queda sin luz
      o.entorno.grupo.visible = false;
      o.rack.grupo.visible = true;
      o.rack.nvr.scale.setScalar(1);
      o.rack.fijarComponentes({
        mostrarNvr: true,
        mostrarUps: false,
        mostrarAlarma: true,
        energiaActiva: !esCorte,
      }, tLocal);
      o.rack.dibujarPantalla(esCorte ? 'apagado' : 'cuadricula', progreso);
      moverCamara(ctx, [30.0, 1.95, 7.3], [30.0, 1.85, 6.6], [30.0, 1.55, -0.05], [30.0, 1.55, -0.05], (progreso - 0.42) / 0.58);
    }

    ctx.hud.mostrarTitularPop(
      esCorte ? 'SE VA LA LUZ: TODO MUERE' : 'HASTA QUE LLUEVE...',
      esCorte ? 'rojo' : 'blanco',
      tLocal,
      0.12
    );
    if (esCorte) {
      etiquetaSegura(ctx, new THREE.Vector3(29.38, 0.2, 0.35), 'NVR APAGADO', ventanaOpacidad(progreso, 0.52, 0.94), 80, -30);
    }
  },
};
