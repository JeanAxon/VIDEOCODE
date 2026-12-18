import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 08 — Si fuerzan la puerta, el imán se aleja, las láminas se despegan y suena la sirena
export const beat08 = {
  id: 'beat_08',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.sensorMag.grupo.visible = true;

    const abrir = progresoTramo(progreso, 0.22, 0.62, easing.easeOutCubic);
    o.sensorMag.fijarSeparacion(abrir);

    moverCamara(ctx, [59.8, 0.15, 4.3], [60.2, 0.35, 5.1], [59.85, 0.0, 0.0], [60.0, 0.05, 0.0], progreso);

    const alerta = progreso > 0.5;
    ctx.hud.mostrarTitularPop(
      alerta ? 'EL SENSOR MAGNÉTICO' : 'SE CORTA EL CIRCUITO',
      alerta ? 'rojo' : 'negro',
      tLocal,
      0.12
    );
    etiquetaSegura(
      ctx,
      new THREE.Vector3(59.48, 0.85, 0.25),
      alerta ? '¡SIRENA ACTIVA!' : 'CIRCUITO CERRADO',
      ventanaOpacidad(progreso, 0.3, 0.94),
      -85,
      -52
    );
  },
};
