import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 28 (2:23–2:30 · 7.0 s): Cierre viral en el Parque Central de Catamayo.
 * Los 3 candidatos punteros junto a la urna frente a la Iglesia María Auxiliadora,
 * lluvia sutil de papeletas y llamado a comentar el pronóstico y guardar el video.
 */
export const beat28 = {
  id: 'beat_28',
  duracion: 7.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'parque', cintillo: true });

    const { candidatos, urna, lluviaPapeletas } = ctx.objetos;

    const fig = candidatos.armando_figueroa;
    const dur = candidatos.rommel_duran;
    const alt = candidatos.juan_altamirano;

    fig.grupo.visible = true;
    fig.grupo.position.set(-1.68, 0, -0.10);
    fig.grupo.scale.setScalar(1.15);
    fig.actualizar(tLocal, 'saludo');

    dur.grupo.visible = true;
    dur.grupo.position.set(0.0, 0, -0.30);
    dur.grupo.scale.setScalar(1.15);
    dur.actualizar(tLocal, 'saludo');

    alt.grupo.visible = true;
    alt.grupo.position.set(1.68, 0, -0.10);
    alt.grupo.scale.setScalar(1.15);
    alt.actualizar(tLocal, 'saludo');

    urna.visible = true;
    urna.scale.setScalar(0.84);
    urna.position.set(0, 0, 1.45);
    urna.rotation.y = Math.sin(tLocal * 0.9) * 0.08;

    // Lluvia festiva sutil de papeletas en el cierre
    if (progreso >= 0.25) {
      lluviaPapeletas.malla.visible = true;
      lluviaPapeletas.actualizar(tLocal - 1.75);
    }

    // Cámara continua desde beat_27
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.75, 0.0, pCam), mezclar(3.15, 3.05, pCam), 10.6);
    ctx.camaraRig.objetivo.set(mezclar(0.25, 0.0, pCam), mezclar(1.75, 1.78, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.04, 1.10, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    if (progreso < 0.50) {
      ctx.hud.mostrarTitularPop('VOTA INFORMADO EN CATAMAYO', 'negro', tLocal, 0.12);
    } else {
      ctx.hud.mostrarTitularPop('COMENTA Y GUARDA ESTE VIDEO', 'rojo', tLocal - 3.5, 0.12);
    }
  },
};
