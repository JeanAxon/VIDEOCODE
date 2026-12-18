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

// BEAT 21 — Primer plano detalle: contacto metálico pestaña-riel con vibración y ondas de chillido
export const beat21 = {
  id: 'beat_21',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.viaRecta.grupo.visible = true;
    o.parConico.grupo.visible = true;
    o.parConico.resaltarPestanas(true);

    // El eje roza el riel derecho con micro-vibración determinista
    const pRoce = progresoTramo(progreso, 0.12, 0.30, easing.easeOutCubic);
    const vib = Math.sin(progreso * Math.PI * 36) * 0.014 * pRoce;
    const zPos = mezclar(-0.6, 0.6, progreso);
    o.parConico.grupo.position.set(mezclar(0.06, 0.21, pRoce) + vib, o.parConico.alturaCentroY, zPos);
    o.parConico.girar(zPos * 1.8);

    // Ondas visuales rojas brotando desde el punto de contacto pestaña-riel
    o.grupoOndas.visible = progreso >= 0.20 && progreso <= 0.88;
    const xContacto = TROCHA * 0.5 - 0.08;
    o.grupoOndas.position.set(xContacto, ALTURA_TOPE_RIEL + 0.02, zPos + 0.18);
    for (let i = 0; i < o.arosOnda.length; i++) {
      const f = ((progreso * 3.0) + i * 0.33) % 1;
      const s = 0.4 + f * 1.45;
      o.arosOnda[i].scale.set(s, s, 1);
    }

    // Cámara detalle lateral-frontal cerrada al punto de roce
    fijarCamara(
      ctx,
      [TROCHA * 0.5 + 1.8, 1.35, zPos + 3.4],
      [TROCHA * 0.5 - 0.1, ALTURA_TOPE_RIEL + 0.12, zPos],
      2.55,
      0.25
    );

    ctx.hud.mostrarTitularPop('CHILLIDO = CONTACTO', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(xContacto, ALTURA_TOPE_RIEL + 0.1, zPos),
      'ROCE DE ACERO',
      ventanaOpacidad(progreso, 0.22, 0.88),
      -70,
      -115
    );
  },
};
