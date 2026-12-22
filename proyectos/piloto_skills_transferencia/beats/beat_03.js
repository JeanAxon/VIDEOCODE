import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { prepararMundo3D, colocarCamara } from '../utileria/estadoEscena.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 11.73,
  preparar(ctx) {
    prepararMundo3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const { entorno, personaje } = prepararMundo3D(ctx);

    entorno.fijarPantalla('bloqueado');
    entorno.matTarjeta.color.set('#991b1b');
    entorno.matHielo.opacity = 0.64;
    entorno.bloqueHielo.scale.setScalar(1.0);
    entorno.matLaser.opacity = 0;
    entorno.candado.visible = true;
    entorno.candado.position.y = 1.24;
    entorno.arcoCandado.position.y = 0.1;
    entorno.matCandadoCuerpo.color.set('#d92638');
    entorno.etiquetasRiesgo.forEach((e) => { e.visible = false; });
    entorno.cuentaGrupo.position.set(0, 1.18, 0);
    entorno.cuentaGrupo.rotation.y = -0.22;

    // Pilas de facturas / pruebas de origen caen una sola vez sobre el pedestal
    entorno.expedientes.forEach((exp, idx) => {
      const pCaida = progresoTramo(progreso, 0.14 + idx * 0.15, 0.28 + idx * 0.15, easing.easeOutCubic);
      exp.visible = pCaida > 0.01;
      const yFinal = 0.805 + idx * 0.048;
      exp.position.y = mezclar(yFinal + 0.55, yFinal, pCaida);
    });

    entorno.telefono.position.set(-0.24, 1.06, 0.60);
    entorno.telefono.rotation.set(-0.48, 0.36, 0.04);
    const { agarreIzq } = entorno.obtenerAnclasTelefonoMundo();

    const pFrente = progresoTramo(progreso, 0.08, 0.28, easing.easeInOutCubic);
    const manoDerBase = new THREE.Vector3(-0.56, 1.18, 0.45);
    const manoDerFrente = new THREE.Vector3(-0.46, 1.56, 0.44);
    const manoDerObjetivo = manoDerBase.lerp(manoDerFrente, pFrente);

    personaje.actualizarPose({
      torsoPitch: 0.07,
      torsoYaw: 0.16,
      cabezaPitch: 0.10,
      cabezaYaw: 0.24,
      expresion: 'worried',
      objetivoManoIzqMundo: agarreIzq,
      objetivoManoDerMundo: manoDerObjetivo,
      tRespiracion: tLocal,
    });

    colocarCamara(
      ctx,
      [mezclar(0.28, -0.18, progreso), mezclar(1.32, 1.38, progreso), mezclar(3.35, 3.65, progreso)],
      [mezclar(0.18, -0.04, progreso), 1.12, -0.02]
    );

    ctx.hud.mostrarTitularPop('CUENTA BLOQUEADA', 'negro', tLocal, 0.05);
  },
};
