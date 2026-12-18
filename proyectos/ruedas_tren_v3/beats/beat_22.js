import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  ventanaOp,
} from '../utileria/escenaTrenV3.js';

// BEAT 22 — Grúa en retroceso POSES[21] -> POSES[22] sobre EST.RECTA_X revelando toda la locomotora ensamblada
export const beat22 = {
  id: 'beat_22',
  duracion: 6.6,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_22', tLocal, progreso, { mostrarVelo: 0.78 });

    const pArm = progresoTramo(progreso, 0.06, 0.40, easing.easeOutBack);
    const sep = mezclar(0.65, 0.0, pArm);
    const zAv = mezclar(-0.8, 1.4, progreso);
    const opCarr = progresoTramo(progreso, 0.28, 0.66, easing.easeOutCubic);

    // Transición limpia usando solo locomotoraRecta (sin choque con parConico)
    o.locomotoraRecta.grupo.visible = true;
    o.locomotoraRecta.fijarEnViaRecta(zAv, { xDesp: 0, giroRad: zAv * 1.65, opacidadCarroceria: Math.max(0.16, opCarr) });
    o.locomotoraRecta.parDel.fijarSeparacionAxial(sep);
    o.locomotoraRecta.parTras.fijarSeparacionAxial(sep);
    o.locomotoraRecta.parDel.resaltarPestanas(progreso > 0.55);
    o.parConico.grupo.visible = false;

    aplicarCamaraSecuencia(ctx, 22, progreso, { deriva: 0.05 });

    const esc = progresoTramo(progreso, 0.44, 0.58, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.88, 0.97, easing.easeOutCubic));
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(0, 4.35, zAv - 0.7),
      new THREE.Vector3(0, 4.35, zAv + 1.2),
      esc
    );

    ctx.hud.mostrarTitularPop('CONOS + EJE + PESTAÑA', 'negro', tLocal, 0.12);
    o.capas2D.mostrarTarjetaDatos([
      { etiqueta: '1', valor: '2 CONOS', color: '#1E73BE' },
      { etiqueta: '2', valor: '1 EJE', color: '#141414' },
      { etiqueta: '3', valor: 'PESTAÑA', color: '#E5392E' },
    ], { opacidad: ventanaOp(progreso, 0.16, 0.92), y: 240 });
  },
};
