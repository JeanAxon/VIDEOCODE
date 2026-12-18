import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { CENTRO_U_X, CENTRO_U_Y, RADIO_U } from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 04 — M3 Mecanismo real: el sello de agua (Plano detalle frontal en corte transversal)
export const beat04 = {
  id: 'beat_04',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = false;
    o.ventilacion.aplicarCorteFrontal(true);

    const chorro = 1 - progresoTramo(progreso, 0.32, 0.48, easing.easeOutCubic);
    o.lavabo.fijarChorro(chorro);
    o.flujoAgua.malla.visible = chorro > 0.15;

    const nivelAgua = progresoTramo(progreso, 0.08, 0.58, easing.easeOutCubic);
    o.sifonU.fijarNivelAgua(nivelAgua);

    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [0.20, mezclar(1.85, 1.72, pCam), mezclar(5.2, 4.5, pCam)],
      [0.20, mezclar(1.68, 1.58, pCam), 0],
      mezclar(1.44, 1.62, pCam),
      0.40
    );

    // Flecha azul desde abajo en espacio abierto señalando la curva llena (cero contacto con tubería)
    const escFlecha =
      progresoTramo(progreso, 0.42, 0.54, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.88, easing.easeOutCubic));
    o.flechaTecnica.actualizar(
      new THREE.Vector3(CENTRO_U_X, 0.36, 0.36),
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U - 0.16, 0.30),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('TAPÓN DE AGUA PERMANENTE', 'negro', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.44, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0.16),
      'SELLO HIDRÁULICO',
      opEtiq,
      -95,
      110
    );
  },
};
