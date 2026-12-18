import { easing, progresoTramo, mezclar, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 4.6,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    // Plano general final limpio con ciclo suave abierto -> sellado + medidor 2D
    const pAlejar = progresoTramo(progreso, 0.0, 0.45, easing.easeOutCubic);
    s.raiz.scale.setScalar(mezclar(1.25, 1.0, pAlejar));
    s.raiz.rotation.set(0.18, mezclar(-0.1, 0.22, progreso), 0);
    s.llave.fijarApertura(1);

    const ciclo = 0.5 + 0.5 * Math.sin(progreso * Math.PI * 2 - Math.PI * 0.5);
    s.fijarAperturaCheck(ciclo * 0.85);
    s.flujoLimpio.malla.visible = ciclo > 0.35;
    s.flujoLimpio.actualizar(tLocal);

    ctx.hud.fijarTitular('100% FÍSICA PURA', 'negro', Math.min(1, progreso * 4));
    s.medidorFinal.actualizar(progresoTramo(progreso, 0.2, 0.85));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { dollyZ: -0.18, giroY: 0.04 });
  },
};
