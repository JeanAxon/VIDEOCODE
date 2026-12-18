import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 09 — El intruso ignora la puerta, rompe la ventana lateral y salta adentro
export const beat09 = {
  id: 'beat_09',
  duracion: 6.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');
    o.camFrente.grupo.visible = true;
    o.camDer.grupo.visible = true;
    o.camAtras.grupo.visible = true;
    o.camIzq.grupo.visible = true;

    // Intruso se acerca a la ventana derecha (X=3.5), la rompe en p=0.45 y entra
    const rotura = progresoTramo(progreso, 0.44, 0.88, easing.easeOutCubic);
    o.entorno.fijarRoturaVentana(rotura);

    o.intruso.grupo.visible = true;
    let xInt = 4.55;
    let yInt = 0.14;
    if (progreso < 0.45) {
      xInt = 5.2 - (progreso / 0.45) * 0.95;
    } else {
      const fSalto = progresoTramo(progreso, 0.48, 0.88, easing.easeInOutCubic);
      xInt = 4.25 - fSalto * 2.4;
      yInt = 0.14 + Math.sin(fSalto * Math.PI) * 1.15;
    }
    o.intruso.grupo.position.set(xInt, yInt, -0.3);
    o.intruso.grupo.rotation.y = -Math.PI / 2;
    o.intruso.animarPaso(progreso * 4);

    moverCamara(ctx, [7.6, 5.4, 4.4], [6.4, 4.8, 3.2], [3.2, 1.5, -0.3], [2.6, 1.4, -0.3], progreso);

    ctx.hud.mostrarTitularPop('¿Y SI ROMPE LA VENTANA?', 'rojo', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(3.5, 1.9, -0.3), 'PUERTA INTACTA', ventanaOpacidad(progreso, 0.44, 0.92), -95, -55);
  },
};
