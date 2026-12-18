import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
  instantePalabra,
} from '../utileria/escenaTrenV3.js';

// BEAT 01 — PLANO SECUENCIA CONTINUO (0 cortes):
// Dolly-in fluido desde plano general de la locomotora en curva hacia el bogie delantero en rayos X,
// con flecha fina CAD señalando con precisión la pestaña roja que NO toca el riel.
export const beat01 = {
  id: 'beat_01',
  duracion: 6.4,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_01', tLocal, progreso, { mostrarVelo: 0.84 });
    const { durReal, tReal } = o;
    const tGiro = instantePalabra('beat_01', 'PERO', 0.45, durReal);
    const pGiro = Math.min(0.65, Math.max(0.32, tGiro / Math.max(1, durReal)));

    // Locomotora tomando continuamente la curva real
    const u = mezclar(0.34, 0.56, progreso);
    const opCarr = mezclar(1.0, 0.22, progresoTramo(progreso, pGiro - 0.06, pGiro + 0.16, easing.easeInOutCubic));
    const ptLoco = o.locomotora.fijarEnViaCurva(o.viaCurva, u, {
      desfaseRadial: 0.03,
      giroRad: progreso * 11.5,
      opacidadCarroceria: opCarr,
    });
    o.locomotora.parDel.resaltarPestanas(progreso >= pGiro - 0.04);

    // Líneas de velocidad suaves en la entrada
    if (progreso < pGiro + 0.12) {
      o.lineasVel.actualizar(tReal * 2.2, {
        activo: 1, velocidad: 4.5, eje: 'z', direccion: -1,
        origen: [ptLoco.x, 2.4, ptLoco.z], intensidad: 0.85,
      });
    }

    // Cámara continua POSES[0] -> POSES[1] (CERO cortes!)
    aplicarCamaraSecuencia(ctx, 1, progreso, { deriva: 0.08 });

    // Flecha fina macro calculada EXACTAMENTE sobre el borde de la pestaña derecha del bogie delantero
    const arcoTotal = o.viaCurva.radioCurva * o.viaCurva.anguloTotal;
    const uBogie = u + 1.85 / arcoTotal;
    const ptP = o.viaCurva.puntoEnCurva(uBogie, TROCHA * 0.5 - 0.18);
    const escF = progresoTramo(progreso, pGiro + 0.04, pGiro + 0.18, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.98, easing.easeOutCubic));
    o.flechaMacroRoja.actualizar(
      new THREE.Vector3(ptP.x - ptP.normalX * 0.46, ALTURA_TOPE_RIEL + 0.44, ptP.z - ptP.normalZ * 0.46),
      new THREE.Vector3(ptP.x - ptP.normalX * 0.04, ALTURA_TOPE_RIEL + 0.06, ptP.z - ptP.normalZ * 0.04),
      escF
    );

    if (progreso < pGiro) {
      ctx.hud.mostrarTitularPop('500 TONELADAS SIN VOLANTE', 'negro', tReal, 0.12);
      o.fxPantalla.lineasImpacto(progreso, { inicio: 0.03, duracion: 0.25, intensidad: 0.30 });
    } else {
      ctx.hud.mostrarTitularPop('NI SIQUIERA TOCA EL RIEL', 'rojo', tReal - tGiro, 0.10);
      etiquetaSeguraV3(
        ctx,
        new THREE.Vector3(ptP.x, ALTURA_TOPE_RIEL + 0.22, ptP.z),
        'SIN CONTACTO',
        ventanaOp(progreso, pGiro + 0.06, 0.94),
        { desfaseX: -105, desfaseY: -155 }
      );
    }
  },
};
