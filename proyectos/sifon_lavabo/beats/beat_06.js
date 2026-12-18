import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  CENTRO_U_X,
  CENTRO_U_Y,
  RADIO_U,
  X_DESAGUE,
  Y_FONDO_LAVABO,
} from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 06 — M4 Falla física: evaporación del sello (Plano picado alto / semi-cenital)
export const beat06 = {
  id: 'beat_06',
  duracion: 5.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = false;
    o.ventilacion.aplicarCorteFrontal(true);

    const nivelAgua = 1.0 - progresoTramo(progreso, 0.06, 0.56, easing.easeInOutCubic);
    o.sifonU.fijarNivelAgua(nivelAgua);

    const intensidadVapor =
      progresoTramo(progreso, 0.05, 0.22, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.50, 0.68, easing.easeOutCubic));
    o.vapor.actualizar(ctx.tGlobal, intensidadVapor);

    const intensidadFuga = progresoTramo(progreso, 0.48, 0.66, easing.easeOutCubic);
    o.gas.actualizar(ctx.tGlobal, 'fuga_seco', intensidadFuga);

    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(-1.8, -1.2, pCam), mezclar(4.8, 4.2, pCam), mezclar(4.6, 4.1, pCam)],
      [0.22, 1.38, 0],
      mezclar(1.32, 1.48, pCam),
      0.50
    );

    // Flecha roja completamente despejada frente al lavabo (Z = 0.72, lejos de patas y encimera)
    const escFlecha =
      progresoTramo(progreso, 0.54, 0.66, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.90, easing.easeOutCubic));
    o.flechaAlerta.actualizar(
      new THREE.Vector3(X_DESAGUE - 0.15, 1.25, 0.72),
      new THREE.Vector3(X_DESAGUE - 0.15, Y_FONDO_LAVABO + 0.15, 0.72),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('SI SE SECA, FALLA', 'rojo', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.20, 0.86);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0.16),
      progreso < 0.54 ? 'SE EVAPORA' : 'SELLO ROTO',
      opEtiq,
      105,
      85
    );
  },
};
