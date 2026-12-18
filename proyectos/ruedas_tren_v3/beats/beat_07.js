import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { EST, aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import { prepararFrameV3 } from '../utileria/escenaTrenV3.js';

// BEAT 07 — Travelling continuo POSES[6] -> POSES[7] (mesa laboratorio, pista A boca-con-boca encajando limpio y rodando)
export const beat07 = {
  id: 'beat_07',
  duracion: 6.8,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_07', tLocal, progreso, { mostrarVelo: 0.80 });

    const xPistaA = EST.MESA_X + o.mesa.xPistaA;
    const yBase = o.mesa.alturaTopeRielMesa + o.vasosBoca.radioEnRiel;

    // Fase 1 (0.14..0.50): unión limpia de los dos vasos por su BOCA ANCHA
    const pUnion = progresoTramo(progreso, 0.14, 0.50, easing.easeOutBack);
    o.vasosBoca.fijarSeparacion(mezclar(0.68, 0.0, pUnion));

    // Fase 2 (0.48..0.96): ruedan sobre la pista de la mesa autocentrando un leve desvío
    const pRoda = progresoTramo(progreso, 0.48, 0.96, easing.easeInOutCubic);
    const zRoda = mezclar(-0.55, 0.65, pRoda);
    const xAuto = mezclar(0.14, 0.0, pRoda);
    const yawAuto = Math.sin(pRoda * Math.PI) * 0.10;
    o.vasosBoca.grupo.position.set(xPistaA + xAuto, yBase, zRoda);
    o.vasosBoca.grupo.rotation.set(0, yawAuto, 0);
    o.vasosBoca.pivote.rotation.x = pRoda * 4.0;

    aplicarCamaraSecuencia(ctx, 7, progreso, { deriva: 0.05 });

    // Flechas finas señalando el encaje boca con boca (desaparecen al sellarse en 0.50)
    const esc = progresoTramo(progreso, 0.16, 0.28, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.44, 0.52, easing.easeOutCubic));
    o.flechaMacroAzul.actualizar(
      new THREE.Vector3(xPistaA - 1.50, yBase, zRoda + 0.1),
      new THREE.Vector3(xPistaA - 0.92, yBase, zRoda + 0.1),
      esc
    );
    o.flechaEscenaAzul2.actualizar(
      new THREE.Vector3(xPistaA + 1.50, yBase, zRoda + 0.1),
      new THREE.Vector3(xPistaA + 0.92, yBase, zRoda + 0.1),
      esc
    );

    ctx.hud.mostrarTitularPop('EL TRUCO DE DOS VASOS', 'negro', tLocal, 0.12);
    o.capas2D.mostrarBadge('UNIDOS POR LA BOCA', {
      opacidad: progresoTramo(progreso, 0.34, 0.54, easing.easeOutBack),
      fondo: '#2E9C5F',
      y: 238,
    });
  },
};
