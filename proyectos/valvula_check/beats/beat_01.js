import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 4.7,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    const pLlave = progresoTramo(progreso, 0.25, 0.55, easing.easeOutBack);
    const pFlujo = progresoTramo(progreso, 0.45, 0.72, easing.easeOutCubic);
    s.llave.fijarApertura(pLlave);
    s.fijarAperturaCheck(pFlujo);

    s.flujoLimpio.malla.visible = progreso > 0.42;
    s.flujoLimpio.actualizar(tLocal);
    s.flechaAdelante.grupo.visible = progreso > 0.48;
    s.flechaAdelante.actualizar({ x: -2.0, y: 1.15, z: 0 }, { x: -0.2, y: 1.15, z: 0 }, pFlujo);

    ctx.hud.fijarTitular('EL AGUA NUNCA REGRESA', 'negro', Math.min(1, progreso * 4));
    s.badgeFlujo.actualizar(progresoTramo(progreso, 0.5, 0.78));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: 0.16, dollyZ: -0.15 });
  },
};
