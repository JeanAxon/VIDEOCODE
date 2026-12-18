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

const TRAMO = obtenerTramoCamara(1);

// BEAT 01 — Gancho constructivo: la cinta se estira y regresa por física real del resorte espiral
export const beat01 = {
  id: 'beat_01',
  duracion: 4.9,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);
    // Etapa 1 de construcción progresiva: solo carrete + cinta + resorte espiral (aún sin seguros)
    o.retractor.fijarEtapaConstruccion({ trinquete: 0, una: 0, pendulo: 0, centrifugo: 0 });

    // Física acoplada: el jalón estira la cinta y gira el carrete exactamente ΔL = r·Δθ, luego el resorte la recoge
    const ciclo = progreso < 0.58
      ? progresoTramo(progreso, 0.14, 0.58, easing.easeInOutCubic)
      : 1 - progresoTramo(progreso, 0.58, 0.96, easing.easeInOutCubic);
    acoplarCintaYCarrete(o.retractor, ciclo * 2.8, { base: 0.78, factor: 0.24, max: 1.48 });

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha flotando limpiamente delante y a la izquierda de la cinta (cero penetración)
    const escF = progresoTramo(progreso, 0.24, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.78, 0.88, easing.easeOutCubic));
    o.flechaAzul.actualizar(
      new THREE.Vector3(-1.35, 3.05, 1.25),
      new THREE.Vector3(-0.75, 3.65, 1.15),
      escF
    );

    ctx.hud.mostrarTitularPop('SI ENROLLAS CINTA, YA TIENES CINTURÓN', 'negro', tLocal, 0.12);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(0, 2.05, 0.65),
      'CARRETE CON RESORTE',
      ventanaOpacidad(progreso, 0.28, 0.88),
      -95,
      115
    );
  },
};
