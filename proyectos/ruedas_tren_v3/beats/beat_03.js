import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { TROCHA } from '../utileria/paletaTren.js';
import { EST, aplicarCamaraSecuencia } from '../utileria/rutaCamara.js';
import {
  prepararFrameV3,
  etiquetaSeguraV3,
  ventanaOp,
  instantePalabra,
} from '../utileria/escenaTrenV3.js';

// BEAT 03 — Travelling panorámico continuo POSES[2] -> EST.AUTO (Diferencial 1.0× vs 1.6×) -> POSES[3] (Eje sólido CAD)
// CERO cortes: la cámara vuela sobre la pradera al auto y regresa suavemente al eje sólido encajándose!
export const beat03 = {
  id: 'beat_03',
  duracion: 7.4,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameV3(ctx, 'beat_03', tLocal, progreso, { mostrarVelo: 0.82 });
    const { durReal, tReal } = o;
    const tTren = instantePalabra('beat_03', 'PERO', 0.48, durReal);
    const pTren = Math.min(0.60, Math.max(0.40, tTren / Math.max(1, durReal)));

    // 1) Auto en EST.AUTO_X (rotado PI: diferencial mirando a +Z, cuarta pared abierta!)
    const zAuto = mezclar(-0.8, 0.8, progreso);
    o.autoDif.grupo.position.set(EST.AUTO_X, 0.06, zAuto);
    o.autoDif.grupo.rotation.set(0, Math.PI + Math.sin(progreso * Math.PI) * 0.08, 0);
    // Rueda externa gira 1.7× más rápido que la interna!
    o.autoDif.actualizarGiro(progreso * 5.0, progreso * 8.6);

    // 2) Par montado en EST.RECTA_X: se ensambla y abre corte CAD sólido cuando la cámara regresa a X=0
    const pEns = progresoTramo(progreso, pTren - 0.04, pTren + 0.22, easing.easeOutBack);
    const sep = progreso < pTren - 0.04 ? 0.95 : mezclar(0.95, 0.0, pEns);
    o.parConico.posicionarSobreRieles(0, 0);
    o.parConico.fijarSeparacionAxial(sep);

    if (progreso >= pTren + 0.16 && progreso <= pTren + 0.36) {
      o.polvoImpacto.grupo.visible = true;
      o.polvoImpacto.grupo.position.set(EST.RECTA_X + TROCHA * 0.5 + 0.18, 0.38, 0.25);
      o.polvoImpacto.actualizar((progreso - (pTren + 0.16)) * 3.2);
    }

    const pCorte = progresoTramo(progreso, pTren + 0.22, 0.90, easing.easeInOutCubic);
    if (pCorte > 0.02) {
      const zPl = mezclar(0.85, 0.0, pCorte);
      const plano = ctx.crearPlanoCorte({ x: 0, y: 0, z: -1 }, zPl);
      o.parConico.aplicarPlanoCorte(plano, zPl);
      o.viaRecta.aplicarPlanoCorteRieles(plano, zPl);
    }

    // Cámara continua multi-keyframe (viaje rápido al Auto 0..16%, dolly Auto 16..46%, viaje eje 46..66%, dolly CAD 66..100%)
    aplicarCamaraSecuencia(ctx, 3, progreso, { deriva: 0.05 });

    // Flecha fina macro señalando el diferencial dorado durante la visita al Auto
    const escAuto = progresoTramo(progreso, 0.20, 0.34, easing.easeOutBack) *
      (1 - progresoTramo(progreso, pTren - 0.04, pTren + 0.06, easing.easeOutCubic));
    o.flechaMacroAzul.actualizar(
      new THREE.Vector3(EST.AUTO_X, 1.05, zAuto + 1.15),
      new THREE.Vector3(EST.AUTO_X, 0.72, zAuto + 1.12),
      escAuto
    );

    // Dos flechas finas de empuje axial al ensamblar el eje sólido
    const escEmp = progresoTramo(progreso, pTren - 0.02, pTren + 0.06, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, pTren + 0.16, pTren + 0.24, easing.easeOutCubic));
    o.flechaEscenaRoja.actualizar(
      new THREE.Vector3(-TROCHA * 0.5 - 1.25, o.parConico.alturaCentroY, 0.1),
      new THREE.Vector3(-TROCHA * 0.5 - 0.45, o.parConico.alturaCentroY, 0.1),
      escEmp
    );
    o.flechaEscenaAzul1.actualizar(
      new THREE.Vector3(TROCHA * 0.5 + 1.25, o.parConico.alturaCentroY, 0.1),
      new THREE.Vector3(TROCHA * 0.5 + 0.45, o.parConico.alturaCentroY, 0.1),
      escEmp
    );

    if (tReal < tTren) {
      ctx.hud.mostrarTitularPop('AUTO: USA DIFERENCIAL', 'negro', tReal, 0.12);
      o.capas2D.mostrarTarjetaDatos([
        { etiqueta: 'RUEDA INT', valor: '1.0×', color: '#1E73BE' },
        { etiqueta: 'RUEDA EXT', valor: '1.7×', color: '#2E9C5F' },
      ], { opacidad: ventanaOp(progreso, 0.16, pTren - 0.02), y: 240 });
    } else {
      ctx.hud.mostrarTitularPop('TREN: UN EJE SÓLIDO', 'rojo', tReal - tTren, 0.10);
      etiquetaSeguraV3(
        ctx,
        new THREE.Vector3(0, o.parConico.alturaCentroY + 0.12, 0),
        'EJE RÍGIDO SOLDADO',
        ventanaOp(progreso, pTren + 0.22, 0.96),
        { desfaseX: 0, desfaseY: -125 }
      );
    }
  },
};
