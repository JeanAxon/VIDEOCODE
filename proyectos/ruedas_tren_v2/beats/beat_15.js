import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 15 — Cenital siguiendo la curva: el eje toma la curva completo sin fricción ni patinar
export const beat15 = {
  id: 'beat_15',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaCurva.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Recorre toda la curva suavemente desplazado 0.15 hacia afuera (radio grande en rueda externa)
    const u = mezclar(0.18, 0.84, progreso);
    const pt = o.viaCurva.puntoEnCurva(u, 0.15);
    o.parConico.grupo.position.set(pt.x, o.parConico.alturaCentroY, pt.z);
    o.parConico.grupo.rotation.y = pt.anguloY;
    o.parConico.girar(progreso * 10.5);

    // Cámara cenital siguiendo el eje a lo largo de la curva
    fijarCamara(
      ctx,
      [pt.x, 10.8, pt.z + 0.8],
      [pt.x, 0.6, pt.z],
      1.08,
      0.28
    );

    // Flecha azul acompañando la trayectoria limpia sobre la rueda exterior
    const ptAdelante = o.viaCurva.puntoEnCurva(Math.min(0.95, u + 0.12), 1.05);
    const ptExt = o.viaCurva.puntoEnCurva(u, 1.05);
    const esc = progresoTramo(progreso, 0.16, 0.28, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(ptExt.x, 1.2, ptExt.z),
      new THREE.Vector3(ptAdelante.x, 1.2, ptAdelante.z),
      esc
    );

    ctx.hud.mostrarTitularPop('CERO FRICCIÓN', 'negro', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(ptExt.x, 1.2, ptExt.z),
      'GIRO SUAVE',
      ventanaOpacidad(progreso, 0.22, 0.86),
      -50,
      -95
    );
  },
};
