import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { prepararMundo3D, colocarCamara } from '../utileria/estadoEscena.js';

export const beat02 = {
  id: 'beat_02',
  duracion: 8.7,
  preparar(ctx) {
    prepararMundo3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const { entorno, personaje } = prepararMundo3D(ctx);

    entorno.fijarPantalla('bloqueado');
    entorno.expedientes.forEach((e) => { e.visible = false; });

    // Escáner láser barre una sola vez arriba → abajo y revela etiquetas de riesgo
    const pEscaneo = progresoTramo(progreso, 0.06, 0.44, easing.easeInOutCubic);
    entorno.matLaser.opacity = pEscaneo > 0 && pEscaneo < 1 ? 0.85 : 0;
    entorno.laser.position.y = mezclar(1.44, 0.92, pEscaneo);

    entorno.etiquetasRiesgo.forEach((et, idx) => {
      const pEt = progresoTramo(progreso, 0.08 + idx * 0.09, 0.22 + idx * 0.09, easing.easeOutBack);
      et.visible = pEt > 0.01;
      et.scale.setScalar(Math.max(0.001, pEt));
    });

    // Cae el candado metálico 3D y se forma el bloque de hielo
    const pCandado = progresoTramo(progreso, 0.46, 0.64, easing.easeOutBounce);
    entorno.candado.visible = pCandado > 0.01;
    entorno.candado.position.y = mezclar(2.25, 1.24, pCandado);
    entorno.arcoCandado.position.y = 0.1;
    entorno.matCandadoCuerpo.color.set('#d92638');

    const pHielo = progresoTramo(progreso, 0.56, 0.78, easing.easeOutCubic);
    entorno.matHielo.opacity = pHielo * 0.62;
    entorno.bloqueHielo.scale.setScalar(mezclar(0.82, 1.0, pHielo));
    entorno.matTarjeta.color.set('#b91c1c');
    entorno.cuentaGrupo.position.set(0, 1.18, 0);
    entorno.cuentaGrupo.rotation.y = -0.22;

    entorno.telefono.position.set(-0.24, 1.08, 0.62);
    entorno.telefono.rotation.set(-0.42, 0.38, 0.05);
    const { agarreIzq } = entorno.obtenerAnclasTelefonoMundo();
    const manoDerSorpresa = new THREE.Vector3(-0.56, 1.22, 0.46);

    personaje.actualizarPose({
      torsoPitch: 0.04,
      torsoYaw: 0.24,
      cabezaPitch: 0.02,
      cabezaYaw: 0.40,
      expresion: pCandado > 0.3 ? 'worried' : 'surprised',
      objetivoManoIzqMundo: agarreIzq,
      objetivoManoDerMundo: manoDerSorpresa,
      tRespiracion: tLocal,
    });

    // Plano medio enfocado al módulo bancario y al personaje entero
    colocarCamara(
      ctx,
      [mezclar(0.18, 0.34, progreso), mezclar(1.36, 1.30, progreso), mezclar(3.45, 2.95, progreso)],
      [mezclar(0.10, 0.26, progreso), 1.22, -0.12]
    );

    ctx.hud.mostrarTitularPop('FILTRO ACTIVO', 'rojo', tLocal, 0.05);
  },
};
