import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 05 (0:16.5–0:21 · 4.5 s): 2026: Otra vez 7 candidatos en semicírculo.
 * La barrera del 50% se eleva y desaparece mientras entran los 7 personajes reales.
 */
export const beat05 = {
  id: 'beat_05',
  duracion: 4.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: true });

    const { candidatos, estudio, papeletaDemo } = ctx.objetos;

    // Barrera 50% se retira hacia arriba en la primera mitad
    if (progreso < 0.42) {
      const pRetiro = progresoTramo(progreso, 0.0, 0.40, easing.easeInOutCubic);
      estudio.barrera50.visible = true;
      estudio.barrera50.position.set(0, mezclar(2.5, 4.6, pRetiro), -0.4);
      estudio.barrera50.scale.set(1 - pRetiro, 1, 1);
    }

    // Papeleta demostrativa 3D flotando limpia atrás mostrando las 7 listas
    const pPap = progresoTramo(progreso, 0.15, 0.45, easing.easeOutBack);
    papeletaDemo.grupo.visible = pPap > 0.02;
    papeletaDemo.grupo.position.set(0, 2.35 + Math.sin(tLocal * 2.2) * 0.04, -2.2);
    papeletaDemo.grupo.rotation.set(0, Math.sin(tLocal * 0.8) * 0.10, 0);
    papeletaDemo.grupo.scale.setScalar(1.05 * Math.max(0.05, pPap));

    // 7 candidatos dispuestos en 2 filas claras (4 atrás, 3 punteros adelante)
    const filaAtras = [
      { id: 'nora_arias', x: -2.1, z: -1.15, delay: 0.05 },
      { id: 'julio_pena', x: -0.7, z: -1.25, delay: 0.14 },
      { id: 'guadalupe_herrera', x: 0.7, z: -1.25, delay: 0.23 },
      { id: 'alondra_calva', x: 2.1, z: -1.15, delay: 0.32 },
    ];
    const filaFrente = [
      { id: 'armando_figueroa', x: -1.55, z: 0.55, delay: 0.40 },
      { id: 'rommel_duran', x: 0.0, z: 0.65, delay: 0.48 },
      { id: 'juan_altamirano', x: 1.55, z: 0.55, delay: 0.56 },
    ];

    for (const item of [...filaAtras, ...filaFrente]) {
      const p = progresoTramo(progreso, item.delay, item.delay + 0.24, easing.easeOutBack);
      const c = candidatos[item.id];
      c.grupo.visible = p > 0.01;
      c.grupo.position.set(item.x, mezclar(-1.2, 0, p), item.z);
      c.grupo.scale.setScalar(0.92 * Math.max(0.05, p));
      c.actualizar(tLocal, 'saludo');
    }

    // Cámara continua desde beat_04 -> beat_06
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(2.6, -2.4, pCam), mezclar(4.4, 5.2, pCam), mezclar(9.2, 8.8, pCam));
    ctx.camaraRig.objetivo.set(mezclar(0.0, -0.35, pCam), mezclar(1.35, 0.95, pCam), mezclar(0.0, 0.15, pCam));
    ctx.camaraRig.zoom = mezclar(1.00, 0.96, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.3);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('2026: OTRA VEZ 7 CANDIDATOS', 'rojo', tLocal, 0.12);
  },
};
