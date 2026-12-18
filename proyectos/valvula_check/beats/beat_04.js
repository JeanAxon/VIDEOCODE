import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 4.8,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    s.llave.grupo.visible = false;
    s.raiz.scale.setScalar(1.30);
    s.raiz.rotation.set(0.14, 0.05, 0);

    // El flujo normal empuja la bola y comprime el resorte
    const pEmpuje = progresoTramo(progreso, 0.12, 0.48, easing.easeOutBack);
    s.fijarAperturaCheck(pEmpuje);

    s.flujoLimpio.malla.visible = true;
    s.flujoLimpio.actualizar(tLocal);
    s.flechaAdelante.grupo.visible = true;
    s.flechaAdelante.actualizar({ x: -2.0, y: 1.05, z: 0 }, { x: 0.1, y: 1.05, z: 0 }, Math.min(1, progreso * 2.5));

    ctx.hud.fijarTitular('EL FLUJO COMPRIME EL RESORTE', 'negro', Math.min(1, progreso * 4));
    s.badgeFlujo.actualizar(progresoTramo(progreso, 0.35, 0.65));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: 0.15, dollyZ: -0.14 });
  },
};
