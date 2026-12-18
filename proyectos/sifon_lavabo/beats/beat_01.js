import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { X_DESAGUE } from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 01 — M0 Gancho constructivo:
// Fase 1 (0.00–0.42): El tubo recto se exhibe SOLO en pantalla girando 360° como pieza heroica.
// Fase 2 (0.42–0.70): El tubo viaja por el frente despejado (Z > 0) sin traspasar la encimera y encaja limpiamente.
// Fase 3 (0.70–1.00): Polvo de impacto, se abre la llave y cae el agua claramente en el lavabo y tubo.
export const beat01 = {
  id: 'beat_01',
  duracion: 4.9,
  preparar(ctx) {
    reiniciarEstadoFrame(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.entorno.bocaRecta.visible = true;
    o.tuboRecto.grupo.visible = true;

    const pGiro = progresoTramo(progreso, 0.0, 0.56, easing.easeOutCubic);
    // Trayectoria en 2 tramos limpios para CERO intersección con la encimera:
    // Tramo A (0.40–0.60): baja y se alinea frente al lavabo en Z = +1.35 (espacio libre)
    // Tramo B (0.60–0.72): entra recto hacia atrás (Z: 1.35 -> 0) encajando limpio bajo el desagüe
    const pAlineacion = progresoTramo(progreso, 0.40, 0.60, easing.easeInOutCubic);
    const pEncaje = progresoTramo(progreso, 0.60, 0.72, easing.easeOutCubic);

    const tuboX = mezclar(4.8, 0, pAlineacion);
    const tuboY = mezclar(1.55, 0, pAlineacion) + Math.sin(progreso * Math.PI * 2) * 0.05 * (1 - pAlineacion);
    const tuboZ = mezclar(1.35, 0, pEncaje);
    o.tuboRecto.grupo.position.set(tuboX, tuboY, tuboZ);

    o.tuboRecto.pivote.rotation.y = pGiro * Math.PI * 2.0;
    o.tuboRecto.pivote.rotation.z = mezclar(0.24, 0, pAlineacion);
    o.tuboRecto.pivote.scale.setScalar(mezclar(1.18, 1.0, pAlineacion));

    o.tuboRecto.aplicarCorteFrontal(progreso >= 0.72);

    if (progreso >= 0.70 && progreso <= 0.96) {
      o.polvoImpacto.grupo.visible = true;
      o.polvoImpacto.grupo.position.set(X_DESAGUE, 0.07, 0);
      o.polvoImpacto.actualizar((progreso - 0.70) * 2.4);
    }

    const pAgua = progresoTramo(progreso, 0.74, 0.90, easing.easeOutCubic);
    o.lavabo.fijarChorro(pAgua);
    o.tuboRecto.aguaInterna.visible = pAgua > 0.05;
    o.tuboRecto.aguaInterna.scale.set(pAgua, pAgua, pAgua);

    // Cámara: acompaña el tubo desde su exhibición heroica hasta encuadrar lavabo + bosque
    const pCam = progresoTramo(progreso, 0.40, 0.74, easing.easeInOutCubic);
    const camPosX = mezclar(4.8 + X_DESAGUE + 2.2, 4.1, pCam);
    const camPosY = mezclar(3.2, 3.0, pCam);
    const camPosZ = mezclar(5.3, 5.5, pCam);

    const objX = mezclar(4.8 + X_DESAGUE, -0.35, pCam);
    const objY = mezclar(2.68, 1.55, pCam);
    const objZ = mezclar(1.35, -0.45, pCam);

    fijarCamara(ctx, [camPosX, camPosY, camPosZ], [objX, objY, objZ], mezclar(1.68, 1.08, pCam), 0.45);

    const escFlecha =
      progresoTramo(progreso, 0.78, 0.86, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.92, 0.98, easing.easeOutCubic));
    o.flechaTecnica.actualizar(
      new THREE.Vector3(X_DESAGUE + 0.42, 1.65, 0.38),
      new THREE.Vector3(X_DESAGUE + 0.42, 0.62, 0.38),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('SI PONES UN TUBO, YA DESAGUA', 'negro', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.10, 0.40);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(tuboX + X_DESAGUE, tuboY + 1.15, tuboZ + 0.15),
      'TUBO RECTO',
      opEtiq,
      95,
      95
    );
  },
};
