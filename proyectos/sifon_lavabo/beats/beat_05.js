import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { Y_SALIDA_SIFON, X_BAJANTE } from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 05 — M3 Mecanismo real: el gas choca contra el agua y rebota (Primer plano cerrado derecho)
export const beat05 = {
  id: 'beat_05',
  duracion: 5.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.sifonU.fijarNivelAgua(1.0);

    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = false;
    o.ventilacion.aplicarCorteFrontal(true);

    const intensidadGas = progresoTramo(progreso, 0.05, 0.22, easing.easeOutCubic);
    o.gas.actualizar(ctx.tGlobal, 'bloqueado', intensidadGas);

    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(1.15, 0.98, pCam), mezclar(1.88, 1.78, pCam), mezclar(4.5, 3.9, pCam)],
      [mezclar(0.50, 0.45, pCam), mezclar(1.66, 1.58, pCam), 0],
      mezclar(1.58, 1.78, pCam),
      0.35
    );

    // Flecha roja flotando limpiamente ENCIMA del tramo horizontal (Y = 1.82, Z = 0.36, cero contacto con PVC)
    const escFlecha =
      progresoTramo(progreso, 0.28, 0.40, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.78, 0.88, easing.easeOutCubic));
    o.flechaAlerta.actualizar(
      new THREE.Vector3(0.46, Y_SALIDA_SIFON + 0.28, 0.36),
      new THREE.Vector3(X_BAJANTE + 0.05, Y_SALIDA_SIFON + 0.28, 0.36),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('EL GAS CHOCA Y REBOTA', 'rojo', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.30, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.38, 1.38, 0.15),
      'BARRERA DE AGUA',
      opEtiq,
      -95,
      110
    );
  },
};
