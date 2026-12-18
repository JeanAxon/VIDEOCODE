import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA, ALTURA_TOPE_RIEL, HOLGURA_MAX } from '../utileria/paletaTren.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
  instantePalabra,
} from '../utileria/escenaTrenV3.js';

// BEAT 21 — Travelling continuo POSES[20] -> POSES[21] al macro del contacto metálico junto al andén de estación!
export const beat21 = {
  id: 'beat_21',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_21', tLocal, progreso, { mostrarVelo: 0.84 });
    const { durReal, tReal } = o;
    o.parConico.resaltarPestanas(true);

    const tRozo = instantePalabra('beat_21', 'ROZÓ', 0.58, durReal);
    const pRoce = progresoTramo(progreso, 0.16, 0.36, easing.easeOutCubic);
    const vib = Math.sin(tReal * 52) * 0.004 * pRoce;
    const zPos = mezclar(-0.4, 0.4, progreso);
    const xDesp = mezclar(0.02, HOLGURA_MAX, pRoce) + vib;
    o.parConico.posicionarSobreRieles(xDesp, zPos);
    o.parConico.girar(zPos * 1.65 + progreso * 2.2);

    const xContacto = TROCHA * 0.5 - 0.08;
    // Ondas acústicas elevadas al aire libre junto a la pestaña para que nunca atraviesen los durmientes ni el riel
    if (progreso >= 0.24 && progreso <= 0.94) {
      o.ondasAlerta.actualizar(tReal * 1.8, {
        activo: 1,
        origen: [xContacto - 0.16, ALTURA_TOPE_RIEL + 0.54, zPos + 0.36],
        frecuencia: 2.0,
        intensidad: 0.9,
      });
    }
    if (tReal >= tRozo - 0.2) {
      o.estallido.actualizar(((tReal - tRozo + 0.2) * 1.2) % 1, {
        inicio: 0.02, duracion: 0.88,
        origen: [xContacto + 0.04, ALTURA_TOPE_RIEL + 0.16, zPos + 0.28],
        intensidad: 0.9,
      });
    }

    aplicarCamaraSecuencia(ctx, 21, progreso, { deriva: 0.05 });

    ctx.hud.mostrarTitularPop('NO SON LOS FRENOS', 'rojo', tReal, 0.12);
    o.fxPantalla.lineasImpacto(progreso, { inicio: 0.26, duracion: 0.28, color: '#E5392E', intensidad: 0.32 });

    etiquetaSeguraV3(
      ctx,
      new THREE.Vector3(xContacto - 0.05, ALTURA_TOPE_RIEL + 0.22, zPos + 0.15),
      'ROCE DE PESTAÑA',
      ventanaOp(progreso, 0.28, 0.90),
      { desfaseX: -85, desfaseY: -200 }
    );
  },
};
