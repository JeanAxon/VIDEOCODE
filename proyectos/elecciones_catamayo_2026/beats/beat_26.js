import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 26 (2:10–2:16 · 6.0 s): Las 4 parroquias lanzan flujos luminosos (crearFlujoCurva)
 * convergiendo hacia la urna central: "1.000 A 1.500 VOTOS DEFINEN TODO".
 */
export const beat26 = {
  id: 'beat_26',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parroquias', cintillo: true });

    const { parroquias, urna, polvoCentro } = ctx.objetos;

    // Las 4 islas visibles en su sitio
    for (const isla of Object.values(parroquias.islas)) {
      isla.grupo.visible = true;
      isla.grupo.scale.setScalar(1.0);
      isla.grupo.position.y = 0;
    }

    // Flujos curvos convergentes activos
    const flujosActivos = progreso >= 0.06 && progreso <= 0.96;
    parroquias.actualizarFlujos(ctx.tGlobal, flujosActivos);

    // Urna central recibe los votos con rebote sutil en t = 0.50
    const pulsoUrna = 1.0 + 0.12 * Math.sin(progresoTramo(progreso, 0.45, 0.72) * Math.PI);
    urna.visible = true;
    urna.scale.setScalar(0.95 * pulsoUrna);
    urna.position.set(0, 0.16, 0);
    urna.rotation.y = Math.sin(tLocal * 1.4) * 0.18;

    if (progreso >= 0.48 && progreso <= 0.74) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(0, 0.24, 0);
      polvoCentro.actualizar(tLocal - 2.88);
    }

    // Cámara continua desde beat_25
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(2.2, -2.0, pCam), mezclar(6.6, 5.8, pCam), mezclar(8.2, 7.8, pCam));
    ctx.camaraRig.objetivo.set(0, mezclar(0.55, 0.75, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.08, 1.18, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('1.000 A 1.500 VOTOS DECIDEN', 'rojo', tLocal, 0.12);

    const op = progresoTramo(progreso, 0.25, 0.42, easing.easeOutCubic);
    if (op > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(0, 1.25, 0), 'VOTO RURAL DECISIVO', ctx.camara, {
        desfaseX: 0,
        desfaseY: -115,
        opacidad: op,
      });
    }
  },
};
