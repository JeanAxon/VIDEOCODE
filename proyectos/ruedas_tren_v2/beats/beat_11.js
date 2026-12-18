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

// BEAT 11 — CORTE TRANSVERSAL #4: Eje desplazado cortado por crearPlanoCorte() mostrando R_MAYOR vs R_MENOR
export const beat11 = {
  id: 'beat_11',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;

    // Eje desplazado a la derecha (+X): rueda derecha pisa zona ancha, izquierda pisa zona fina
    const xDesp = 0.16;
    o.parConico.grupo.position.set(xDesp, o.parConico.alturaCentroY, 0);

    // Plano de corte transversal limpio a lo largo del eje X (z = 0)
    const pCorte = progresoTramo(progreso, 0.05, 0.34, easing.easeInOutCubic);
    const zPlano = mezclar(0.85, 0.0, pCorte);
    const planoCorte = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPlano);
    o.parConico.aplicarPlanoCorte(planoCorte);
    o.viaRecta.aplicarPlanoCorteRieles(planoCorte);

    // Cámara frontal simétrica enmarcando ambos puntos de contacto en corte transversal
    const pZoom = progresoTramo(progreso, 0.12, 0.65, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [0.0, 1.35, 6.8],
      [0.0, 0.85, 0.0],
      mezclar(1.42, 1.62, pZoom),
      0.22
    );

    // Flechas verticales comparando radio derecho (mayor) vs izquierdo (menor)
    const escDer = progresoTramo(progreso, 0.24, 0.38, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    const escIzq = progresoTramo(progreso, 0.48, 0.62, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));

    o.flechaTecnica1.actualizar(
      new THREE.Vector3(TROCHA * 0.5, o.parConico.alturaCentroY, 0.08),
      new THREE.Vector3(TROCHA * 0.5, ALTURA_TOPE_RIEL, 0.08),
      escDer
    );
    o.flechaAlerta1.actualizar(
      new THREE.Vector3(-TROCHA * 0.5, o.parConico.alturaCentroY, 0.08),
      new THREE.Vector3(-TROCHA * 0.5, ALTURA_TOPE_RIEL + 0.06, 0.08),
      escIzq
    );

    ctx.hud.mostrarTitularPop('RADIOS DISTINTOS', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5, ALTURA_TOPE_RIEL + 0.2, 0),
      'RADIO MAYOR',
      ventanaOpacidad(progreso, 0.26, 0.90),
      -35,
      125
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(-TROCHA * 0.5, ALTURA_TOPE_RIEL + 0.2, 0),
      'RADIO MENOR',
      ventanaOpacidad(progreso, 0.50, 0.90),
      40,
      -125
    );
  },
};
