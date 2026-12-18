import * as THREE from 'three';
import {
  prepararEstadoBase,
  moverCamara,
  ventanaOpacidad,
  etiquetaSegura,
} from '../utileria/estadoEscena.js';

// BEAT 16 — De día el sol también emite infrarrojo y arruina los colores (rojo -> rosa falso)
export const beat16 = {
  id: 'beat_16',
  duracion: 6.5,
  preparar(ctx) {
    prepararEstadoBase(ctx, 'estudio');
  },
  actualizar(ctx, tLocal, progreso) {
    const o = prepararEstadoBase(ctx, 'estudio');
    o.entorno.grupo.visible = false;
    o.rack.grupo.visible = true;
    o.rack.nvr.scale.setScalar(1);
    o.rack.ups.scale.setScalar(1);
    o.rack.fijarComponentes({ mostrarNvr: true, mostrarUps: true, mostrarAlarma: true, energiaActiva: true, cargaUps: 4 }, tLocal);

    // Transición de color real a rosa falso por exceso de IR solar
    const modo = progreso < 0.32 ? 'en_vivo' : 'color_rosa';
    o.rack.dibujarPantalla(modo, progreso);

    moverCamara(ctx, [30.0, 2.25, 7.0], [30.0, 2.15, 6.2], [30.0, 2.0, -0.05], [30.0, 2.0, -0.05], progreso);

    ctx.hud.mostrarTitularPop(
      progreso < 0.32 ? 'DE DÍA EL SOL TRAE IR' : 'LOS COLORES SALEN ROSA',
      progreso < 0.32 ? 'negro' : 'rojo',
      tLocal,
      0.12
    );
    etiquetaSegura(ctx, new THREE.Vector3(30.0, 1.9, 0.12), 'ROJO → ROSA FALSO', ventanaOpacidad(progreso, 0.36, 0.92), -85, 68);
  },
};
