import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 01 — Gancho constructivo (Plano 3/4 detalle frontal, fondo claro mate)
export const beat01 = {
  id: 'beat_01',
  duracion: 4.7,
  preparar(ctx) {
    reiniciarEstadoFrame(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Acción funcional: el par montado baja y se posa sobre los rieles paralelos y rueda hacia adelante
    const pCaida = progresoTramo(progreso, 0.0, 0.28, easing.easeOutBounce);
    const zAvance = mezclar(-1.4, 0.6, progresoTramo(progreso, 0.22, 1.0, easing.easeOutCubic));
    o.parConico.grupo.position.set(0, mezclar(o.parConico.alturaCentroY + 1.8, o.parConico.alturaCentroY, pCaida), zAvance);
    o.parConico.girar(zAvance * 1.6);
    o.parConico.resaltarPestanas(progreso > 0.35);

    // Cámara: seguimiento frontal 3/4 sin órbita pasiva
    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(5.2, 4.4, pCam), mezclar(4.2, 3.6, pCam), mezclar(6.0, 5.2, pCam)],
      [0, 0.9, zAvance * 0.6],
      mezclar(1.12, 1.26, pCam),
      0.55
    );

    // Flecha roja breve señalando la pestaña (nace en 0.38, muere en 0.88)
    const escFlecha = progresoTramo(progreso, 0.38, 0.50, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.80, 0.90, easing.easeOutCubic));
    o.flechaAlerta1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.72, ALTURA_TOPE_RIEL + 0.85, zAvance + 0.3),
      new THREE.Vector3(TROCHA * 0.5 - 0.24, ALTURA_TOPE_RIEL + 0.14, zAvance + 0.05),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('SI PONES RUEDAS, YA TIENES TREN', 'negro', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.38, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 - 0.22, ALTURA_TOPE_RIEL + 0.2, zAvance),
      'BORDE METÁLICO',
      opEtiq,
      -125,
      -95
    );
  },
};
