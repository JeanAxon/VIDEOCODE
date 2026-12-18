import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 02 — Monitor en vivo: si nadie está mirando, lo que pasó desaparece
export const beat02 = {
  id: 'beat_02',
  duracion: 6.0,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;

    o.rack.fijarComponentes({ mostrarNvr: false, mostrarUps: false, mostrarAlarma: false }, tLocal);
    // Primera mitad pasa el intruso en vivo; segunda mitad desaparece sin rastro
    const modo = progreso < 0.56 ? 'en_vivo' : 'perdido';
    o.rack.dibujarPantalla(modo, progreso < 0.56 ? progreso / 0.56 : 0);

    moverCamara(ctx, [30.0, 2.35, 7.2], [30.0, 2.25, 6.4], [30.0, 1.95, -0.05], [30.0, 1.95, -0.05], progreso);

    ctx.hud.mostrarTitularPop(
      progreso < 0.56 ? 'SOLO MUESTRA EL PRESENTE' : 'SI NADIE MIRA, SE PIERDE',
      progreso < 0.56 ? 'negro' : 'rojo',
      tLocal,
      0.12
    );
    etiquetaSegura(ctx, new THREE.Vector3(30.0, 1.55, 0.1), 'SIN MEMORIA', ventanaOpacidad(progreso, 0.54, 0.92), 68, 72);
  },
};
