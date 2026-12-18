import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { X_DESAGUE, Y_FONDO_LAVABO } from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 02 — M1 Giro "Pero" (Plano detalle en boca del lavabo y subida de gas tóxico)
export const beat02 = {
  id: 'beat_02',
  duracion: 5.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.entorno.bocaRecta.visible = true;
    o.tuboRecto.grupo.visible = true;
    o.tuboRecto.aplicarCorteFrontal(true);

    const intensidadGas = progresoTramo(progreso, 0.05, 0.25, easing.easeOutCubic);
    o.gas.actualizar(ctx.tGlobal, 'subiendo_recto', intensidadGas);

    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(-1.4, -0.8, pCam), mezclar(2.5, 2.8, pCam), mezclar(4.6, 3.9, pCam)],
      [X_DESAGUE + 0.05, mezclar(1.70, 1.98, pCam), 0],
      mezclar(1.38, 1.56, pCam),
      0.45
    );

    // Flecha roja en espacio libre por delante y debajo de la encimera (Y = 0.65 -> 1.88, Z = 0.42: jamás toca la madera)
    const escFlecha =
      progresoTramo(progreso, 0.24, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.78, 0.88, easing.easeOutCubic));
    o.flechaAlerta.actualizar(
      new THREE.Vector3(X_DESAGUE + 0.38, 0.65, 0.42),
      new THREE.Vector3(X_DESAGUE + 0.38, Y_FONDO_LAVABO - 0.24, 0.42),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('PERO SUBEN GASES MALOS', 'rojo', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.28, 0.86);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(X_DESAGUE, Y_FONDO_LAVABO + 0.60, 0.15),
      'GAS DE ALCANTARILLA',
      opEtiq,
      110,
      65
    );
  },
};
