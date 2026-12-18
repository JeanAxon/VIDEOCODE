import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 17 — Corte transversal óptico: el filtro IR-Cut motorizado detrás del lente
export const beat17 = {
  id: 'beat_17',
  duracion: 7.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.corteOptico.grupo.visible = true;

    // Primera mitad: de día (filtro abajo bloqueando IR). Segunda mitad: se aparta hacia arriba
    const aparta = progresoTramo(progreso, 0.54, 0.78, easing.easeInOutCubic);
    o.corteOptico.fijarEstado({
      ledsActivos: aparta > 0.5,
      filtroBloqueando: 1 - aparta,
      mostrarRayos: true,
      modoNoche: aparta > 0.5,
    });

    moverCamara(ctx, [90.2, 0.95, 9.2], [89.9, 0.65, 8.2], [90.0, 0.35, 0.0], [90.0, 0.35, 0.0], progreso);

    ctx.hud.mostrarTitularPop('EL FILTRO INFRARROJO', 'negro', tLocal, 0.12);
    etiquetaSegura(
      ctx,
      new THREE.Vector3(89.88, aparta * 0.96, 0.35),
      aparta > 0.5 ? 'NOCHE: SE APARTA' : 'DÍA: BLOQUEA IR',
      ventanaOpacidad(progreso, 0.2, 0.94),
      -95,
      -52
    );
  },
};
