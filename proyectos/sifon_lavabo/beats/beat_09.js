import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  fijarCamara,
} from '../utileria/estadoEscena.js';

// BEAT 09 — M6 Aterrizaje ritual:
// Pull-back heroico mostrando el lavabo + sifón funcionando en calma en primer plano,
// mientras en el bosque del fondo aparece la silueta del león a la derecha y el antílope sale corriendo asustado.
export const beat09 = {
  id: 'beat_09',
  duracion: 4.9,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.sifonU.fijarNivelAgua(1.0);
    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = true;

    o.lavabo.fijarChorro(0.65);
    o.flujoAgua.malla.visible = true;
    o.flujoAire.malla.visible = true;

    // Remate visual en el bosque: aparece la silueta del león acechando y el antílope huye despavorido
    o.siluetaLeon.actualizar(ctx.tGlobal, progreso);
    o.antilope.actualizar(ctx.tGlobal, { modo: 'huyendo', progresoHuida: progreso });

    // Cámara: retroceso amplio para lucir tanto el lavabo completo como la persecución en el bosque del fondo
    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(3.4, 4.4, pCam), mezclar(2.8, 3.4, pCam), mezclar(5.5, 7.2, pCam)],
      [mezclar(0.15, -0.15, pCam), 1.55, mezclar(-0.3, -1.2, pCam)],
      mezclar(1.12, 0.88, pCam),
      0.40
    );

    ctx.hud.mostrarTitularPop('FELICIDADES: CERO OLORES', 'negro', tLocal, 0.12);
  },
};
