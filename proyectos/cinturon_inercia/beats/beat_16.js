import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import {
  prepararFrameVivo,
  acoplarCintaYCarrete,
  camaraContinua,
  etiquetaZonaSegura,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';
import { obtenerTramoCamara } from '../utileria/rutaCamara.js';

const TRAMO = obtenerTramoCamara(16);

// BEAT 16 — Contraste físico directo: giro lento (resorte retiene) vs jalón brusco (fuerza centrífuga la lanza afuera)
export const beat16 = {
  id: 'beat_16',
  duracion: 6.2,
  preparar(ctx) {
    prepararFrameVivo(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameVivo(ctx);

    if (progreso < 0.48) {
      // PRIMERA MITAD: giro lento -> resortes azules mantienen las 2 pesas cerradas, pasan lejos de los dientes rojos!
      const pLento = progreso / 0.48;
      acoplarCintaYCarrete(o.retractor, pLento * 1.4, { base: 0.62, factor: 0.14, max: 1.15 });
      o.retractor.fijarAperturaCentrifuga(0.0, 0);
    } else {
      // SEGUNDA MITAD: jalón brusco -> giro rápido -> fuerza centrífuga abre las 2 pesas hacia los dientes rojos!
      const pRapido = progresoTramo(progreso, 0.48, 0.90, easing.easeOutCubic);
      acoplarCintaYCarrete(o.retractor, 1.4 + pRapido * 6.8, { base: 0.62, factor: 0.08, max: 1.25 });
      const pAbre = progresoTramo(progreso, 0.54, 0.76, easing.easeOutBack);
      o.retractor.fijarAperturaCentrifuga(pAbre, 0);
    }

    camaraContinua(ctx, TRAMO.inicio, TRAMO.fin, progreso);

    // Flecha roja flotando limpiamente afuera del tambor indicando la apertura centrífuga
    const escF = progresoTramo(progreso, 0.56, 0.68, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.96, easing.easeOutCubic));
    o.flechaRoja.actualizar(
      new THREE.Vector3(2.25, 2.05, 0.45),
      new THREE.Vector3(2.25, 2.65, 0.95),
      escF
    );

    ctx.hud.mostrarTitularPop(
      progreso < 0.48 ? 'JALÓN LENTO: RESORTES GANAN' : 'JALÓN RÁPIDO: ¡PESAS SE ABREN!',
      progreso < 0.48 ? 'negro' : 'rojo',
      tLocal,
      0.12
    );
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(1.24, 2.24, 0.35),
      progreso < 0.48 ? 'CERRADAS = PASA LIBRE' : 'ABIERTAS HACIA LOS DIENTES ROJOS',
      ventanaOpacidad(progreso, 0.14, 0.90),
      -120,
      120
    );
  },
};
