import { easing, progresoTramo, mezclar, aplicarMicroMovimientoCamara } from '@motor/escenaBase.js';
import { asegurarSistemaValvula } from '../utileria/sistemaValvula.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 4.6,
  preparar(ctx) {
    asegurarSistemaValvula(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const s = asegurarSistemaValvula(ctx);
    s.reiniciarFrame();

    // Zoom suave al corte transversal de la válvula check (bola + resorte)
    const pZoom = progresoTramo(progreso, 0.0, 0.55, easing.easeInOutCubic);
    s.llave.grupo.visible = false;
    s.raiz.scale.setScalar(mezclar(1.0, 1.32, pZoom));
    s.raiz.rotation.set(0.14, mezclar(-0.22, 0.08, pZoom), 0);

    // Pequeña demostración de rebote del resorte y bola
    const pulso = 0.22 * Math.sin(progreso * Math.PI * 2) * (progreso > 0.35 ? 1 : 0);
    s.fijarAperturaCheck(Math.max(0, pulso));

    ctx.hud.fijarTitular('VÁLVULA ANTIRRETORNO', 'negro', Math.min(1, progreso * 4));
    aplicarMicroMovimientoCamara(ctx.rigCamara, progreso, { paneoX: 0.12, dollyZ: -0.22 });
  },
};
