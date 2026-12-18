import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat05 = {
  id: 'beat_05',
  duracion: 4.8,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    s.llave.grupo.visible = false;
    s.raiz.scale.setScalar(1.30);
    s.raiz.rotation.set(0.14, -0.08, 0);

    // La bola se cierra de golpe contra el asiento cónico y sella el reflujo
    const pCierre = progresoTramo(progreso, 0.08, 0.36, easing.easeOutBounce);
    s.fijarAperturaCheck(1.0 - pCierre);

    s.flechaReflujo.grupo.visible = true;
    s.flechaReflujo.actualizar({ x: 2.0, y: 1.05, z: 0 }, { x: 0.45, y: 1.05, z: 0 }, Math.min(1, progreso * 2.5));

    ctx.hud.fijarTitular('EL REFLUJO SELLA AL INSTANTE', 'rojo', Math.min(1, progreso * 4));
    s.badgeSello.actualizar(progresoTramo(progreso, 0.35, 0.6));
    s.tarjetaSello.actualizar(progresoTramo(progreso, 0.4, 0.72), {
      progresoConteo: progresoTramo(progreso, 0.4, 0.85),
    });
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: -0.14, respiroY: 0.04 });
  },
};
