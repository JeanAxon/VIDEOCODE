import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 22 — Recapitulación construccionista ("Y unes..."): ensamblaje y marcha de la plataforma vagón
export const beat22 = {
  id: 'beat_22',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaRecta.grupo.visible = true;
    o.vagon.grupo.visible = true;

    // Fase 1 (0..0.38): ensamblaje axial de los ejes del vagón; Fase 2: avance firme por la vía
    const pArmado = progresoTramo(progreso, 0.0, 0.36, easing.easeOutBack);
    const sep = mezclar(0.85, 0.0, pArmado);
    o.vagon.parDelantero.fijarSeparacionAxial(sep);
    o.vagon.parTrasero.fijarSeparacionAxial(sep);

    const zAvance = mezclar(-1.6, 2.2, progresoTramo(progreso, 0.25, 1.0, easing.easeInOutCubic));
    o.vagon.grupo.position.set(0, 0, zAvance);
    o.vagon.girarRuedas(zAvance * 1.65);

    // Cámara plano general amplio siguiendo el vagón
    fijarCamara(
      ctx,
      [6.4, 5.2, zAvance + 7.2],
      [0, 1.05, zAvance],
      0.92,
      0.45
    );

    const esc = progresoTramo(progreso, 0.42, 0.56, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(0, o.vagon.alturaSuperficie + 0.45, zAvance - 0.8),
      new THREE.Vector3(0, o.vagon.alturaSuperficie + 0.45, zAvance + 1.3),
      esc
    );

    ctx.hud.mostrarTitularPop('Y CON ESTO YA CONSTRUYES', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, o.vagon.alturaSuperficie + 0.35, zAvance),
      'CONOS + EJE + PESTAÑA',
      ventanaOpacidad(progreso, 0.35, 0.90),
      0,
      -120
    );
  },
};
