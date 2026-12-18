import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(24);

// BEAT 24 — Cierre ritual en el mundo vivo: retractor + personaje celebrando + hormiguita + nubes
export const beat24 = {
  id: 'beat_24',
  duracion: 6.1,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    const angFinal = o.retractor.alinearAValleTrinquete(0.4);
    const pCierre = progresoTramo(progreso, 0.0, 0.55, easing.easeInOutCubic);
    acoplarCintaYCarrete(o.retractor, mezclar(1.4, angFinal, pCierre), { base: 0.68, factor: 0.20, max: 1.15 });
    o.retractor.fijarAcoplePenduloYUna(progresoTramo(progreso, 0.55, 0.72, easing.easeOutCubic));

    // Personaje celebrando al lado derecho sobre la pradera (apoyado en y = 0)
    o.personaje.grupo.visible = true;
    const pEnt = progresoTramo(progreso, 0.12, 0.36, easing.easeOutBack);
    o.personaje.grupo.position.set(2.35, 0, 0.45);
    o.personaje.grupo.scale.setScalar(Math.max(0.001, pEnt * 0.92));
    o.personaje.actualizar(tLocal);

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    ctx.hud.mostrarTitularPop('FELICIDADES, CONSTRUISTE UN SEGURO', 'rojo', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0.0, 1.85, 0.35),
      '¡LISTO PARA CUIDARTE!',
      ventanaOpacidad(progreso, 0.45, 0.92),
      -85,
      115
    );
  },
};
