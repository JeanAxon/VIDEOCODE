import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 13 — La torre UPS / No-Break mantiene vivo todo durante el apagón
export const beat13 = {
  id: 'beat_13',
  duracion: 7.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'noche');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'noche');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;
    o.rack.nvr.scale.setScalar(1);

    const entraUps = progresoTramo(progreso, 0.1, 0.36, easing.easeOutBack);
    const activo = progreso > 0.34;
    o.rack.fijarComponentes({
      mostrarNvr: true,
      mostrarUps: progreso > 0.08,
      mostrarAlarma: true,
      energiaActiva: activo,
      cargaUps: activo ? 4 : 2,
    }, tLocal);
    o.rack.ups.scale.setScalar(0.01 + entraUps * 0.99);
    o.rack.dibujarPantalla(activo ? 'cuadricula' : 'apagado', progreso);

    moverCamara(ctx, [30.6, 1.75, 7.4], [30.2, 1.55, 6.7], [30.1, 1.35, -0.05], [30.15, 1.25, -0.05], progreso);

    ctx.hud.mostrarTitularPop('EL RESPALDO UPS', 'blanco', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(30.78, 0.55, 0.35), 'BATERÍA ACTIVA', ventanaOpacidad(progreso, 0.34, 0.94), -95, -45);
  },
};
