import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 07 — CORTE TRANSVERSAL #2: Analogía de los dos vasos de cartón unidos por su base + corte cónico
export const beat07 = {
  id: 'beat_07',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.mesaAnalogia.grupo.visible = true;
    o.vasos.grupo.visible = true;

    // Fase 1 (0..0.42): ambos vasos se unen físicamente por la base ancha
    const pUnion = progresoTramo(progreso, 0.04, 0.40, easing.easeOutBack);
    o.vasos.fijarSeparacion(mezclar(0.85, 0.0, pUnion));

    // Fase 2 (0.42..0.70): ruedan un tramo en arco sobre la mesa
    const pRoda = progresoTramo(progreso, 0.42, 0.72, easing.easeInOutCubic);
    const zRoda = mezclar(-0.35, 0.35, pRoda);
    o.vasos.grupo.position.set(0, o.vasos.rCentro, zRoda);
    o.vasos.pivote.rotation.x = pRoda * 2.2;

    // Fase 3 (0.62..1.0): CORTE TRANSVERSAL con crearPlanoCorte() mostrando el perfil doble cono
    const pCorte = progresoTramo(progreso, 0.62, 0.84, easing.easeInOutCubic);
    if (pCorte > 0.02) {
      const zPlano = zRoda + mezclar(0.75, 0.0, pCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPlano);
      o.vasos.aplicarPlanoCorte(plano);
    }

    // Cámara: estudio medio frontal-picado acercándose al perfil cónico
    const pCam = progresoTramo(progreso, 0.55, 0.85, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(3.4, 0.0, pCam), mezclar(3.2, 1.5, pCam), mezclar(6.2, 6.0, pCam)],
      [0, 0.55, zRoda],
      mezclar(1.38, 1.72, pCam),
      0.35
    );

    // Flechas técnicas de unión durante la fase 1
    const esc = progresoTramo(progreso, 0.05, 0.16, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.36, 0.44, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(-1.85, o.vasos.rCentro, zRoda),
      new THREE.Vector3(-1.05, o.vasos.rCentro, zRoda),
      esc
    );
    o.flechaTecnica2.actualizar(
      new THREE.Vector3(1.85, o.vasos.rCentro, zRoda),
      new THREE.Vector3(1.05, o.vasos.rCentro, zRoda),
      esc
    );

    ctx.hud.mostrarTitularPop('EL TRUCO DEL CONO', 'negro', tLocal, 0.12);

    const op = ventanaOpacidad(progreso, 0.45, 0.92);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, o.vasos.rCentro + 0.35, zRoda),
      'DOBLE CONO SIMÉTRICO',
      op,
      0,
      -120
    );
  },
};
