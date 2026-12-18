import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 07 — Macro del sensor magnético: imán en la puerta + cápsula con láminas en el marco
export const beat07 = {
  id: 'beat_07',
  duracion: 7.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.sensorMag.grupo.visible = true;

    // Puerta cerrada: imán pegado manteniendo las dos láminas unidas
    const acerca = 1 - progresoTramo(progreso, 0.08, 0.36, easing.easeOutCubic);
    o.sensorMag.fijarSeparacion(acerca * 0.25);

    moverCamara(ctx, [60.2, 0.4, 5.2], [59.8, 0.1, 4.15], [59.85, 0.0, 0.0], [59.85, 0.0, 0.0], progreso);

    ctx.hud.mostrarTitularPop('IMÁN + DOS LÁMINAS', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(60.16, 0.25, 0.25), 'IMÁN EN PUERTA', ventanaOpacidad(progreso, 0.2, 0.88), 75, -52);
    etiquetaSegura(ctx, new THREE.Vector3(59.48, -0.15, 0.25), 'LÁMINAS METÁLICAS', ventanaOpacidad(progreso, 0.45, 0.92), -105, 62);
  },
};
