import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 01 — Gancho: montaje de la primera cámara sobre la fachada del local
export const beat01 = {
  id: 'beat_01',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'dia');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'dia');

    // La cámara aparece atornillándose desde arriba/afuera con rebote suave
    const entraCam = progresoTramo(progreso, 0.06, 0.34, easing.easeOutBack);
    o.camFrente.grupo.scale.setScalar(0.01 + entraCam * 0.99);
    o.camFrente.fijarCono(progreso > 0.36, 0.22 * progresoTramo(progreso, 0.36, 0.65, easing.easeOutCubic));

    // Intruso caminando frente al negocio para dar vida inmediata
    o.intruso.grupo.visible = true;
    o.intruso.grupo.position.set(-2.6 + progreso * 4.2, 0.14, 4.4);
    o.intruso.grupo.rotation.y = Math.PI / 2;
    o.intruso.animarPaso(progreso * 3.5);

    moverCamara(ctx, [3.6, 3.8, 7.6], [2.2, 3.2, 5.8], [0.8, 2.2, 2.2], [1.0, 2.4, 2.4], progreso);

    ctx.hud.mostrarTitularPop('UNA CÁMARA EN TU LOCAL', 'negro', tLocal, 0.12);
    etiquetaSegura(ctx, new THREE.Vector3(1.15, 2.75, 2.75), 'CÁMARA EXTERIOR', ventanaOpacidad(progreso, 0.3, 0.9), -95, -52);
  },
};
