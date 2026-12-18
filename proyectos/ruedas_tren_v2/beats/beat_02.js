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

// BEAT 02 — Giro "Pero": plano detalle rasante al hueco libre pestaña-riel
export const beat02 = {
  id: 'beat_02',
  duracion: 5.8,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Rueda avanza suave y limpia sin tocar el riel con la pestaña
    const zAvance = mezclar(-1.2, 1.4, progreso);
    o.parConico.grupo.position.set(0, o.parConico.alturaCentroY, zAvance);
    o.parConico.girar(zAvance * 1.65);
    o.parConico.resaltarPestanas(true);

    // Cámara: primer plano rasante sobre la cabeza del riel derecho
    const pZoom = progresoTramo(progreso, 0, 0.75, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [TROCHA * 0.5 - 0.15, 0.82, zAvance + mezclar(4.2, 3.3, pZoom)],
      [TROCHA * 0.5 - 0.12, ALTURA_TOPE_RIEL + 0.16, zAvance],
      mezclar(2.35, 2.75, pZoom),
      0.35
    );

    // Flecha técnica azul apuntando al espacio libre entre pestaña y riel
    const escFlecha = progresoTramo(progreso, 0.25, 0.40, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.92, easing.easeOutCubic));
    o.flechaTecnica1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.62, ALTURA_TOPE_RIEL + 0.46, zAvance + 0.25),
      new THREE.Vector3(TROCHA * 0.5 - 0.14, ALTURA_TOPE_RIEL + 0.02, zAvance + 0.05),
      escFlecha
    );

    ctx.hud.mostrarTitularPop('PERO NI SIQUIERA LO TOCA', 'rojo', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.28, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 - 0.14, ALTURA_TOPE_RIEL + 0.05, zAvance),
      'SIN CONTACTO',
      opEtiq,
      -90,
      -105
    );
  },
};
