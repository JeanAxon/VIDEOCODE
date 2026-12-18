import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 25 (2:04–2:10 · 6.0 s): Fondo 3 — Diorama territorial de las 4 parroquias rurales.
 * Emergen El Tambo, San Pedro de la Bendita, Guayquichuma y Zambi rodeando la urna central.
 */
export const beat25 = {
  id: 'beat_25',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parroquias', cintillo: true });

    const { parroquias, urna } = ctx.objetos;

    // Urna en el centro cantonal
    urna.visible = true;
    urna.scale.setScalar(0.95);
    urna.position.set(0, 0.16, 0);
    urna.rotation.y = Math.sin(tLocal * 0.8) * 0.12;

    // Aparición escalonada de las 4 parroquias rurales
    const orden = [
      { id: 'el_tambo', delay: 0.08, nombre: 'EL TAMBO', dx: 20, dy: -55 },
      { id: 'san_pedro', delay: 0.26, nombre: 'SAN PEDRO BENDITA', dx: 45, dy: 65 },
      { id: 'guayquichuma', delay: 0.44, nombre: 'GUAYQUICHUMA', dx: -25, dy: -55 },
      { id: 'zambi', delay: 0.62, nombre: 'ZAMBI', dx: -35, dy: 65 },
    ];

    for (const item of orden) {
      const isla = parroquias.islas[item.id];
      const p = progresoTramo(progreso, item.delay, item.delay + 0.22, easing.easeOutBack);
      isla.grupo.visible = p > 0.01;
      isla.grupo.scale.setScalar(Math.max(0.05, p));
      isla.grupo.position.y = mezclar(-0.6, 0, p);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 2.2, pCam), mezclar(7.4, 6.6, pCam), 8.2);
    ctx.camaraRig.objetivo.set(0, 0.55, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('LOS 4 JUECES RURALES', 'negro', tLocal, 0.12);

    for (const item of orden) {
      const op = progresoTramo(progreso, item.delay + 0.08, item.delay + 0.24, easing.easeOutCubic);
      if (op > 0.01) {
        const def = parroquias.islas[item.id].def;
        ctx.hud.etiqueta3D(new THREE.Vector3(def.x, 0.78, def.z), item.nombre, ctx.camara, {
          desfaseX: item.dx,
          desfaseY: item.dy,
          opacidad: op,
        });
      }
    }
  },
};
