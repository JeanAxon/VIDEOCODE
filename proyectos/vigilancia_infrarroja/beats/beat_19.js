import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 19 — El error clásico: poner la cámara detrás de un vidrio rebota el IR y la deslumbra
export const beat19 = {
  id: 'beat_19',
  duracion: 7.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'noche');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'noche');
    o.entorno.grupo.visible = false;

    if (progreso < 0.34) {
      // Primero mostramos la mancha blanca cegadora en el monitor
      o.rack.grupo.visible = true;
      o.rack.nvr.scale.setScalar(1);
      o.rack.ups.scale.setScalar(1);
      o.rack.fijarComponentes({ mostrarNvr: true, mostrarUps: true, mostrarAlarma: true, energiaActiva: true, cargaUps: 4 }, tLocal);
      o.rack.dibujarPantalla('deslumbramiento', progreso);
      moverCamara(ctx, [30.0, 2.2, 6.9], [30.0, 2.15, 6.2], [30.0, 2.0, -0.05], [30.0, 2.0, -0.05], progreso / 0.34);
    } else {
      // Luego el diagrama 3D del rebote en el vidrio y la cámara moviéndose AFUERA
      o.demoVidrio.grupo.visible = true;
      o.demoVidrio.camVidrio.fijarLedsIR(true, 0.22);

      const saleAfuera = progresoTramo(progreso, 0.72, 0.92, easing.easeInOutCubic);
      o.demoVidrio.camVidrio.grupo.position.x = -1.35 + saleAfuera * 1.95;
      const hayRebote = saleAfuera < 0.45;
      o.demoVidrio.manchaGlare.visible = hayRebote;
      o.demoVidrio.rayoIda.visible = hayRebote;
      o.demoVidrio.rayoRebote.visible = hayRebote;

      moverCamara(ctx, [120.0, 1.35, 8.2], [120.2, 1.15, 7.4], [120.0, 0.25, 0.0], [120.1, 0.25, 0.0], (progreso - 0.34) / 0.66);
    }

    const afuera = progreso > 0.74;
    ctx.hud.mostrarTitularPop(
      afuera ? 'MÓNTALA AFUERA' : 'JAMÁS DETRÁS DEL VIDRIO',
      afuera ? 'blanco' : 'rojo',
      tLocal,
      0.12
    );
    if (progreso >= 0.34) {
      etiquetaSegura(
        ctx,
        new THREE.Vector3(120.35, 0.65, 0.2),
        afuera ? 'LIBRE DE REFLEJOS' : 'EL IR REBOTA AQUÍ',
        ventanaOpacidad(progreso, 0.38, 0.94),
        -95,
        -52
      );
    }
  },
};
