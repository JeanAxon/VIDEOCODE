import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  CENTRO_U_X,
  CENTRO_U_Y,
  RADIO_U,
  X_BAJANTE,
  Y_SALIDA_SIFON,
} from '../utileria/sistemaPlomeria.js';
import {
  reiniciarEstadoFrame,
  configurarFondoClaro,
  etiquetaZonaSegura,
  fijarCamara,
  ventanaOpacidad,
} from '../utileria/estadoEscena.js';

// BEAT 07 — M4 Detalle oculto: golpe de agua -> succión que vacía la curva -> tubo de aire que estabiliza el sello
export const beat07 = {
  id: 'beat_07',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    const o = reiniciarEstadoFrame(ctx);
    configurarFondoClaro(ctx, 'verde');

    o.entorno.bocaBajante.visible = true;
    o.sifonU.grupo.visible = true;
    o.sifonU.aplicarCorteFrontal(true);
    o.ventilacion.grupo.visible = true;
    o.ventilacion.aplicarCorteFrontal(true);

    // FASE 1 (0.00–0.46): Cae mucha agua de golpe -> succión en la bajante -> la curva en U se vacía casi por completo (1.0 -> 0.12)
    // FASE 2 (0.46–1.00): Entra el tubo de aire desde la derecha -> entra aire azul equilibrador -> el agua de la curva se llena estable (0.12 -> 1.0)
    const pGolpeAgua =
      progresoTramo(progreso, 0.02, 0.14, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.36, 0.48, easing.easeOutCubic));
    const pRellenoSeguro =
      progresoTramo(progreso, 0.62, 0.72, easing.easeOutCubic) *
      (1 - progresoTramo(progreso, 0.88, 0.98, easing.easeOutCubic));

    // Chorro potente durante el golpe inicial, chorro suave al rellenar con ventilación
    o.lavabo.fijarChorro(pGolpeAgua * 1.65 + pRellenoSeguro * 0.85);
    o.flujoAgua.malla.visible = pGolpeAgua > 0.15 || pRellenoSeguro > 0.15;

    let nivelAgua = 1.0;
    if (progreso < 0.48) {
      // Succión dramática y muy visible: el agua de la U baja hasta casi vaciarse (0.12)
      const pSuccion = progresoTramo(progreso, 0.10, 0.44, easing.easeInOutCubic);
      nivelAgua = mezclar(1.0, 0.12, pSuccion);
    } else if (progreso < 0.64) {
      nivelAgua = 0.12;
    } else {
      // Con el tubo de aire conectado, el agua vuelve a llenar la curva y queda firme en 1.0
      const pRecupera = progresoTramo(progreso, 0.64, 0.88, easing.easeOutCubic);
      nivelAgua = mezclar(0.12, 1.0, pRecupera);
    }
    o.sifonU.fijarNivelAgua(nivelAgua);

    // Tubo vertical de aire entra claramente a mitad del beat (0.46–0.66)
    const pVent = progresoTramo(progreso, 0.46, 0.66, easing.easeOutBack);
    o.ventilacion.tuboAire.visible = progreso >= 0.44;
    o.ventilacion.tuboAire.position.x = mezclar(1.9, 0, pVent);
    o.ventilacion.tuboAire.position.y = 0;

    // Flujo de aire entrando por el tubo de ventilación (0.62–1.00)
    o.flujoAire.malla.visible = progreso > 0.62;

    // Cámara: plano medio frontal-derecho limpio enfocado en la curva, la bajante y el tubo de aire (sin saturación de fondo)
    const pCam = progresoTramo(progreso, 0, 1, easing.easeInOutCubic);
    fijarCamara(
      ctx,
      [mezclar(1.6, 2.2, pCam), mezclar(2.2, 2.5, pCam), mezclar(5.2, 5.6, pCam)],
      [mezclar(0.32, 0.48, pCam), mezclar(1.55, 1.72, pCam), 0],
      mezclar(1.30, 1.18, pCam),
      0.40
    );

    // Fase 1: flecha roja de succión hacia abajo junto a la bajante (0.12–0.44, espacio abierto)
    const escAlerta =
      progresoTramo(progreso, 0.12, 0.22, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.38, 0.46, easing.easeOutCubic));
    o.flechaAlerta.actualizar(
      new THREE.Vector3(X_BAJANTE + 0.36, Y_SALIDA_SIFON - 0.05, 0.28),
      new THREE.Vector3(X_BAJANTE + 0.36, 0.42, 0.28),
      escAlerta
    );

    // Fase 2: flecha azul de entrada de aire junto al tubo de ventilación (0.60–0.90, espacio abierto)
    const escTecnica =
      progresoTramo(progreso, 0.60, 0.70, easing.easeOutBack) *
      (1 - progresoTramo(progreso, 0.84, 0.92, easing.easeOutCubic));
    o.flechaTecnica.actualizar(
      new THREE.Vector3(X_BAJANTE + 0.38, Y_SALIDA_SIFON + 1.32, 0.28),
      new THREE.Vector3(X_BAJANTE + 0.38, Y_SALIDA_SIFON + 0.38, 0.28),
      escTecnica
    );

    const titular = progreso < 0.48 ? 'SUCCIONA EL AGUA' : 'TUBO DE AIRE';
    const colorTitular = progreso < 0.48 ? 'rojo' : 'negro';
    ctx.hud.mostrarTitularPop(titular, colorTitular, tLocal, 0.12);

    if (progreso < 0.48) {
      const op1 = ventanaOpacidad(progreso, 0.14, 0.46);
      etiquetaZonaSegura(
        ctx,
        new THREE.Vector3(CENTRO_U_X, CENTRO_U_Y - RADIO_U, 0.18),
        'CURVA SE VACÍA',
        op1,
        -85,
        105
      );
    } else {
      const op2 = ventanaOpacidad(progreso, 0.60, 0.92);
      etiquetaZonaSegura(
        ctx,
        new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON + 0.88, 0.18),
        'AIRE EQUILIBRA PRESIÓN',
        op2,
        -135,
        30
      );
    }
  },
};
