import { easing, progresoTramo, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat02 = {
  id: 'beat_02',
  duracion: 4.5,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    // Sin mecanismo interno: el agua sucia retrocede por toda la tubería
    s.mecanismoInterno.visible = false;
    s.llave.fijarApertura(1);
    s.flujoSucio.malla.visible = true;
    s.flujoSucio.actualizar(tLocal);

    const pFlecha = progresoTramo(progreso, 0.15, 0.45, easing.easeOutCubic);
    s.flechaReflujo.grupo.visible = true;
    s.flechaReflujo.actualizar({ x: 2.1, y: 1.15, z: 0 }, { x: -1.2, y: 1.15, z: 0 }, pFlecha);

    ctx.hud.fijarTitular('SIN ESTA PIEZA HAY REFLUJO', 'rojo', Math.min(1, progreso * 4));
    s.badgePeligro.actualizar(progresoTramo(progreso, 0.25, 0.55));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: -0.18, respiroY: 0.06 });
  },
};
