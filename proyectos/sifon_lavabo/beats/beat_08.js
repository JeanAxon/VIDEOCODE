import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  CENTRO_U_X,
  CENTRO_U_Y,
  RADIO_U,
} from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 08 — M5 Generalización sin redundancia ("Este mismo truco vive en tu ducha, inodoro y cada desagüe..."):
// Sistema completo ya armado funcionando en equilibrio perfecto (agua limpia circulando, aire equilibrando,
// gas bloqueado sin ninguna pieza móvil ni electricidad) con barrido cinematográfico fluido.
export const beat08 = {
  id: 'beat_08',
  duracion: 5.8,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'crema');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.sifonU.fijarNivelAgua(1.0);

    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = true;
    o.ventilacion.aplicarCorteFrontal(true);

    // Sistema trabajando en armonía continua (sin re-ensamblajes redundantes)
    const pChorro =
      progresoTramo(progreso, 0.15, 0.28, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.65, 0.82, easing.easeOutCubic));
    o.lavabo.fijarChorro(pChorro * 0.95);
    o.flujoAgua.malla.visible = pChorro > 0.12;
    o.flujoAire.malla.visible = true;

    // Gas abajo rebotando limpiamente contra la barrera de agua
    o.gas.actualizar(ctx.tGlobal, 'bloqueado', 0.95);

    // Cámara: barrido suave de izquierda a derecha manteniendo el sistema en primer plano limpio
    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(-2.2, 2.6, pCam), mezclar(2.2, 2.5, pCam), mezclar(5.1, 4.9, pCam)],
      [0.24, 1.50, 0],
      mezclar(1.24, 1.28, pCam),
      0.45
    );

    ctx.hud.mostrarTitularPop('CERO PIEZAS MÓVILES', 'rojo', tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.20, 0.86);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0.16),
      progreso < 0.52 ? 'DUCHA · INODORO · LAVABO' : 'SOLO FÍSICA Y AGUA',
      opEtiq,
      -95,
      105
    );
  },
};
