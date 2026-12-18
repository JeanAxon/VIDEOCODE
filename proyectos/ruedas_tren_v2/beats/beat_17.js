import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 17 — 3/4 opuesto rápido (-X): rueda perfil tren bala 1:40 a alta velocidad con líneas de viento
export const beat17 = {
  id: 'beat_17',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parBala.grupo.visible = true;
    o.grupoViento.visible = true;

    // Avance rápido y estable (cero oscilación de caza)
    const zPos = mezclar(-2.8, 2.8, progreso);
    o.parBala.grupo.position.set(0, o.parBala.alturaCentroY, zPos);
    o.parBala.girar(progreso * 22.0);

    // Líneas de viento aerodinámicas deterministas pasando hacia atrás (-Z)
    for (let i = 0; i < o.trazosViento.length; i++) {
      const trazo = o.trazosViento[i];
      const u = ((i / o.trazosViento.length) + progreso * 2.6) % 1;
      const x = ((i % 4) - 1.5) * 1.15;
      const y = 0.65 + (i % 3) * 0.52;
      const z = zPos + mezclar(3.5, -3.5, u);
      trazo.position.set(x, y, z);
      trazo.rotation.set(0, 0, 0);
    }

    // Cámara 3/4 opuesta (-X) acompañando la velocidad
    fijarCamara(
      ctx,
      [-5.0, 3.0, zPos + 5.4],
      [0, 0.95, zPos],
      1.26,
      0.4
    );

    const esc = progresoTramo(progreso, 0.22, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(-TROCHA * 0.5, 1.55, zPos - 0.6),
      new THREE.Vector3(-TROCHA * 0.5, 1.55, zPos + 0.9),
      esc
    );

    ctx.hud.mostrarTitularPop('TRENES BALA: 1 EN 40', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, 1.35, zPos),
      'CONO SUAVE 1:40',
      ventanaOpacidad(progreso, 0.22, 0.88),
      0,
      -115
    );
  },
};
