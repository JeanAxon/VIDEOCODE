import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 18 — El clic mecánico al oscurecer y el salto a imagen limpia en blanco y negro
export const beat18 = {
  id: 'beat_18',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'noche');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'noche');
    o.entorno.grupo.visible = false;

    if (progreso < 0.48) {
      // Corte óptico haciendo clic rápido
      o.corteOptico.grupo.visible = true;
      const clic = progresoTramo(progreso, 0.26, 0.42, easing.easeOutBack);
      o.corteOptico.fijarEstado({
        ledsActivos: clic > 0.4,
        filtroBloqueando: 1 - clic,
        mostrarRayos: true,
        modoNoche: true,
      });
      moverCamara(ctx, [90.0, 0.7, 8.4], [89.9, 0.55, 7.6], [90.0, 0.35, 0.0], [90.0, 0.35, 0.0], progreso / 0.48);
    } else {
      // Monitor en blanco y negro nítido
      o.rack.grupo.visible = true;
      o.rack.nvr.scale.setScalar(1);
      o.rack.ups.scale.setScalar(1);
      o.rack.fijarComponentes({ mostrarNvr: true, mostrarUps: true, mostrarAlarma: true, energiaActiva: true, cargaUps: 4 }, tLocal);
      o.rack.dibujarPantalla('noche_ir', (progreso - 0.48) / 0.52);
      moverCamara(ctx, [30.0, 2.25, 7.0], [30.0, 2.15, 6.2], [30.0, 2.0, -0.05], [30.0, 2.0, -0.05], (progreso - 0.48) / 0.52);
    }

    ctx.hud.mostrarTitularPop(
      progreso < 0.48 ? '¡CLIC! FILTRO IR-CUT' : 'VISIÓN BLANCO Y NEGRO',
      'blanco',
      tLocal,
      0.12
    );
    if (progreso >= 0.48) {
      etiquetaSegura(ctx, new THREE.Vector3(30.0, 2.0, 0.12), 'COMO DE DÍA EN B/N', ventanaOpacidad(progreso, 0.54, 0.94), 65, 68);
    }
  },
};
