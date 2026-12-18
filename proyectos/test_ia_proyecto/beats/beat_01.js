import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 5.0,
  preparar(ctx) {
    // Inicializar elementos del beat
  },
  actualizar(ctx, tLocal, progreso) {
    ctx.hud.fijarTitular('TEST_IA_PROYECTO', 'negro', Math.min(1, progreso * 4));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: 0.16, dollyZ: -0.15 });
  },
};