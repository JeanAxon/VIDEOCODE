import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_TREN } from '../utileria/entornoFerroviario.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 06 — Contraste A (Falla física): ruedas cilíndricas planas patinan y descarrilan en rojo alerta
export const beat06 = {
  id: 'beat_06',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaCurva.grupo.visible = true;
    o.parCilindrico.grupo.visible = true;

    // Avanza por la curva y al no poder compensar radios, se sale hacia afuera (+radial) y se inclina
    const uCurva = mezclar(0.14, 0.72, progresoTramo(progreso, 0, 0.85, easing.easeOutCubic));
    const pFalla = progresoTramo(progreso, 0.42, 0.86, easing.easeInOutCubic);
    const desfaseSalida = mezclar(0, 1.05, pFalla);
    const pt = o.viaCurva.puntoEnCurva(uCurva, desfaseSalida);

    o.parCilindrico.grupo.position.set(
      pt.x,
      o.parCilindrico.alturaCentroY - pFalla * 0.22,
      pt.z
    );
    o.parCilindrico.grupo.rotation.set(pFalla * 0.15, pt.anguloY + pFalla * 0.35, -pFalla * 0.28);
    o.parCilindrico.girar(progreso * 9.0);

    // Rojo alerta #E5392E reservado exclusivamente para la falla mecánica
    o.parCilindrico.fijarColorRuedas(pFalla > 0.15 ? PALETA_TREN.alertaRojo : PALETA_TREN.acero);
    o.parCilindrico.resaltarPestanas(true);

    // Polvo de impacto al salirse del riel
    if (progreso >= 0.48 && progreso <= 0.92) {
      o.polvoImpacto.grupo.visible = true;
      o.polvoImpacto.grupo.position.set(pt.x, 0.45, pt.z);
      o.polvoImpacto.actualizar((progreso - 0.48) * 1.9);
    }

    // Cámara 3/4 frontal siguiendo el descarrilamiento
    fijarCamara(
      ctx,
      [pt.x + 5.2, 4.4, pt.z + 5.8],
      [pt.x, 0.9, pt.z],
      1.15,
      0.45
    );

    const escAlerta = progresoTramo(progreso, 0.35, 0.48, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaAlerta1.actualizar(
      new THREE.Vector3(pt.x - 0.3, 1.65, pt.z),
      new THREE.Vector3(pt.x + 0.95, 1.65, pt.z + 0.25),
      escAlerta
    );

    ctx.hud.mostrarTitularPop('CILINDRO PLANO = FALLA', 'rojo', tLocal, 0.12);

    const op = ventanaOpacidad(progreso, 0.35, 0.90);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pt.x, 1.35, pt.z),
      'PATINA Y DESCARRILA',
      op,
      -50,
      -115
    );
  },
};
