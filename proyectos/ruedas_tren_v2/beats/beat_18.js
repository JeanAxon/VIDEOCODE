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

// BEAT 18 — CORTE TRANSVERSAL #5: Apertura por crearPlanoCorte() sobre la pestaña vertical en rojo alerta
export const beat18 = {
  id: 'beat_18',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;
    o.parConico.resaltarPestanas(true);

    // Plano de corte transversal progresivo revelando la geometría interna de la pestaña y el riel
    const pCorte = progresoTramo(progreso, 0.08, 0.40, easing.easeInOutCubic);
    const zPlano = mezclar(0.85, 0.0, pCorte);
    const planoCorte = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPlano);
    o.parConico.aplicarPlanoCorte(planoCorte);
    o.viaRecta.aplicarPlanoCorteRieles(planoCorte);

    // Cámara primer plano frontal-lateral enfocada en la pestaña derecha
    const pZoom = progresoTramo(progreso, 0.1, 0.65, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [TROCHA * 0.5 - 0.15, 0.98, 5.8],
      [TROCHA * 0.5 - 0.15, 0.62, 0.0],
      mezclar(2.45, 2.95, pZoom),
      0.22
    );

    // Flecha roja alerta apuntando directamente a la pestaña vertical
    const esc = progresoTramo(progreso, 0.25, 0.40, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaAlerta1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 - 0.72, ALTURA_TOPE_RIEL + 0.55, 0.08),
      new THREE.Vector3(TROCHA * 0.5 - 0.24, ALTURA_TOPE_RIEL - 0.04, 0.08),
      esc
    );

    ctx.hud.mostrarTitularPop('¿Y LA PESTAÑA?', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(TROCHA * 0.5 - 0.22, ALTURA_TOPE_RIEL + 0.05, 0),
      'PESTAÑA VERTICAL',
      ventanaOpacidad(progreso, 0.28, 0.90),
      -75,
      -110
    );
  },
};
