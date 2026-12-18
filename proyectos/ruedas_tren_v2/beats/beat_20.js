import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 20 — 3/4 curva cerrada: viento lateral extremo empuja el eje y la pestaña frena el desvío
export const beat20 = {
  id: 'beat_20',
  duracion: 6.2,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.viaCurva.grupo.visible = true;
    o.parConico.grupo.visible = true;
    o.grupoViento.visible = true;

    // Avanza en la curva y el viento lateral lo empuja hasta topar con la pestaña (tope seguro)
    const u = mezclar(0.22, 0.72, progreso);
    const pEmpuje = progresoTramo(progreso, 0.18, 0.58, easing.easeOutCubic);
    const desfase = mezclar(0.0, 0.22, pEmpuje); // tope mecánico de la pestaña
    const pt = o.viaCurva.puntoEnCurva(u, desfase);

    o.parConico.grupo.position.set(pt.x, o.parConico.alturaCentroY, pt.z);
    o.parConico.grupo.rotation.y = pt.anguloY;
    o.parConico.girar(progreso * 8.5);
    o.parConico.resaltarPestanas(true);

    // Ráfagas de viento lateral (eje X)
    for (let i = 0; i < o.trazosViento.length; i++) {
      const trazo = o.trazosViento[i];
      const f = ((i / o.trazosViento.length) + progreso * 2.2) % 1;
      trazo.position.set(
        pt.x + mezclar(-3.2, 2.2, f),
        0.75 + (i % 3) * 0.45,
        pt.z + ((i % 4) - 1.5) * 0.65
      );
      trazo.rotation.set(0, Math.PI / 2, 0);
    }

    // Cámara 3/4 curva cerrada siguiendo el tope de emergencia
    fijarCamara(
      ctx,
      [pt.x + 4.8, 3.8, pt.z + 5.4],
      [pt.x, 0.9, pt.z],
      1.22,
      0.4
    );

    const esc = progresoTramo(progreso, 0.22, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.94, easing.easeOutCubic));
    o.flechaAlerta1.actualizar(
      new THREE.Vector3(pt.x - 1.25, 1.55, pt.z),
      new THREE.Vector3(pt.x + 0.15, 1.55, pt.z),
      esc
    );

    ctx.hud.mostrarTitularPop('SEGURO DE EMERGENCIA', 'rojo', tLocal, 0.12);

    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(pt.x + 0.85, 0.65, pt.z),
      'TOPE DE SEGURIDAD',
      ventanaOpacidad(progreso, 0.35, 0.90),
      -45,
      -115
    );
  },
};
