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

// BEAT 03 — M2 Desmontaje del mito:
// El sifón entra limpiamente desde el frente despejado (Z: +1.35 -> 0, nunca traspasa el suelo)
// con corte frontal activo para que el anillo dorado caiga POR DENTRO de la curva hasta el fondo de la U.
export const beat03 = {
  id: 'beat_03',
  duracion: 5.4,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'arena');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.ventilacion.grupo.visible = true;
    o.ventilacion.tuboAire.visible = false;

    // Ensamble limpio entrando desde el frente abierto (Z > 0 -> 0): cero intersección con suelo o encimera
    const pSifon = progresoTramo(progreso, 0.0, 0.20, easing.easeOutCubic);
    o.sifonU.grupo.position.set(0, 0, mezclar(1.35, 0, pSifon));

    // El anillo dorado cae POR DENTRO del tubo y recorre la curva hasta el fondo de la U (u = 0.0 -> 0.43)
    const pCaidaCurva = progresoTramo(progreso, 0.20, 0.46, easing.easeOutBounce);
    const pAnilloSalida = 1 - progresoTramo(progreso, 0.56, 0.66, easing.easeOutCubic);
    if (progreso >= 0.18 && progreso <= 0.68) {
      o.anillo.grupo.visible = true;
      const uCurva = pCaidaCurva * 0.43; // 0.0 = entrada desagüe, 0.43 = fondo exacto de la panza de la U
      const pt = o.sifonU.curvaCompleta.getPoint(uCurva);
      o.anillo.grupo.position.set(pt.x, pt.y, pt.z + 0.01);
      o.anillo.grupo.rotation.set(0.25, progreso * Math.PI * 3.0, 0);
      o.anillo.grupo.scale.setScalar(Math.max(0.001, pAnilloSalida * 0.92));
    }

    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(-3.6, -2.8, pCam), mezclar(2.5, 2.2, pCam), mezclar(5.2, 4.5, pCam)],
      [0.16, 1.48, 0],
      mezclar(1.28, 1.44, pCam),
      0.50
    );

    // Flecha roja señalando el anillo dentro de la curva (0.28–0.56, espacio abierto debajo)
    const escAlerta =
      progresoTramo(progreso, 0.28, 0.36, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.50, 0.58, easing.easeOutCubic));
    o.flechaAlerta.actualizar(
      new THREE.Vector3(CENTRO_U_X, 0.36, 0.36),
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U - 0.18, 0.28),
      escAlerta
    );

    // Flecha azul señalando la curva como puerta invisible (0.62–0.88)
    const escTecnica =
      progresoTramo(progreso, 0.62, 0.72, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.82, 0.90, easing.easeOutCubic));
    o.flechaTecnica.actualizar(
      new THREE.Vector3(CENTRO_U_X, 0.36, 0.36),
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U - 0.18, 0.28),
      escTecnica
    );

    const titular = progreso < 0.44 ? 'DOBLAS EL TUBO EN C' : 'NO ES PARA ANILLOS';
    const colorTitular = progreso < 0.44 ? 'negro' : 'rojo';
    ctx.hud.mostrarTitularPop(titular, colorTitular, tLocal, 0.12);

    const opEtiq = ventanaOpacidad(progreso, 0.62, 0.88);
    etiquetaZonaSegura(
      ctx,
      new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0.16),
      'TIENE OTRO SECRETO',
      opEtiq,
      95,
      85
    );
  },
};
