import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 01 (0:00–0:04 · 4.0 s): Gancho inmediato en el Parque Central de Catamayo.
 * Urna 3D cae con polvo de impacto y lluvia de papeletas frente a la Iglesia María Auxiliadora.
 */
export const beat01 = {
  id: 'beat_01',
  duracion: 5.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parque', cintillo: false });

    const { urna, polvoCentro, lluviaPapeletas, papeletaDemo } = ctx.objetos;

    // Caída de la urna con rebote físico
    const pCaida = progresoTramo(progreso, 0.04, 0.36, easing.easeOutBounce);
    urna.visible = true;
    urna.scale.setScalar(1.12);
    urna.position.set(-0.65, mezclar(4.8, 0, pCaida), 0.35);
    urna.rotation.y = mezclar(-0.35, 0.14, progresoTramo(progreso, 0.04, 0.42, easing.easeOutCubic));

    // Papeleta electoral demostrativa 3D junto a la urna con marca "X" animada
    const pPap = progresoTramo(progreso, 0.24, 0.56, easing.easeOutBack);
    papeletaDemo.grupo.visible = pPap > 0.02;
    papeletaDemo.grupo.position.set(1.08, mezclar(3.2, 1.05, pPap) + Math.sin(tLocal * 2.4) * 0.05, 0.45);
    papeletaDemo.grupo.rotation.set(0, -0.18 + Math.sin(tLocal * 1.5) * 0.06, 0.04);
    papeletaDemo.grupo.scale.setScalar(0.86 * Math.max(0.05, pPap));
    papeletaDemo.marcaX.visible = progreso >= 0.62;

    // Polvo de impacto determinista al tocar el suelo
    if (progreso >= 0.34 && progreso <= 0.64) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(-0.65, 0.02, 0.35);
      polvoCentro.actualizar(tLocal - 1.70);
    }

    // Lluvia de papeletas electorales
    if (progreso >= 0.34) {
      lluviaPapeletas.malla.visible = true;
      lluviaPapeletas.actualizar(tLocal - 1.65);
    }

    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 0.65, pCam), mezclar(3.45, 3.15, pCam), 10.6);
    ctx.camaraRig.objetivo.set(0, 1.75, 0);
    ctx.camaraRig.zoom = mezclar(0.95, 1.05, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.4);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('A HORAS DE VOTAR EN CATAMAYO', 'rojo', tLocal, 0.12);

    const opEtq = progresoTramo(progreso, 0.46, 0.60, easing.easeOutCubic);
    if (opEtq > 0.01) {
      ctx.hud.etiqueta3D(new THREE.Vector3(-0.65, 1.12, 0.35), 'PARQUE CENTRAL', ctx.camara, {
        desfaseX: -35,
        desfaseY: -95,
        opacidad: opEtq,
      });
    }
  },
};
