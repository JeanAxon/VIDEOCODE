import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 04: Precedente real 2023 — 7 barras (Yanet Guerrero 43,09% vs 6 rivales fragmentados
 * repartiéndose el 56,91% restante debajo de la barrera roja del 50%).
 */
export const beat04 = {
  id: 'beat_04',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const { estudio, grafico2023, polvoCentro } = ctx.objetos;

    // Barrera roja fantasma del 50% (y = 2.50)
    const pBarrera = progreso < 0.90
      ? progresoTramo(progreso, 0.06, 0.24, easing.easeOutCubic)
      : 1 - progresoTramo(progreso, 0.90, 0.98, easing.easeOutCubic);
    estudio.barrera50.visible = pBarrera > 0.02;
    estudio.barrera50.position.set(0, 2.50, 0);
    estudio.barrera50.scale.set(pBarrera, 1, 1);

    // 7 barras reales de 2023 (1 ganadora azul 43,09% + 6 rivales grises fragmentados)
    grafico2023.grupo.visible = true;
    grafico2023.grupo.position.set(0, 0, 0);
    grafico2023.actualizar(progreso);

    if (progreso >= 0.36 && progreso <= 0.62) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(-2.15, 0.04, 0.3);
      polvoCentro.actualizar(tLocal - 2.5);
    }

    // Cámara continua hacia beat_05 (termina en pos (2.6, 4.4, 9.2), target (0, 1.35, 0), zoom 1.00)
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(3.8, 2.6, pCam), mezclar(4.6, 4.4, pCam), 9.2);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = mezclar(0.96, 1.00, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('DATO REAL 2023: 7 CANDIDATOS', 'negro', tLocal, 0.12);

    const op50 = progresoTramo(progreso, 0.12, 0.26, easing.easeOutCubic);
    if (op50 > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(1.8, 2.52, 0), 'LÍMITE 50%', ctx.camara, {
        desfaseX: -15,
        desfaseY: -55,
        opacidad: op50,
      });
    }
    const opGan = progresoTramo(progreso, 0.32, 0.48, easing.easeOutCubic);
    if (opGan > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(-2.15, 2.20, 0.2), 'YANET: 43,09%', ctx.camara, {
        desfaseX: 55,
        desfaseY: -78,
        opacidad: opGan,
      });
    }
    const opRiv = progresoTramo(progreso, 0.56, 0.72, easing.easeOutCubic);
    if (opRiv > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0.65, 0.72, 0.2), '6 RIVALES SE REPARTEN EL 57%', ctx.camara, {
        desfaseX: 0,
        desfaseY: -82,
        opacidad: opRiv,
      });
    }
  },
};
