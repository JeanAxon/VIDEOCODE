import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras } from '../utileria/estadoEscena.js';

/**
 * Beat 07: Pastel 3D completo en el piso.
 * - Los 4 candidatos menores bajan sus pilares y se hacen pequeñitos QUEDÁNDOSE EXACTAMENTE
 *   dentro de su tajada naranja del 21,1% al frente-izquierda, sin chocar con nada.
 * - Los 3 principales aparecen MÁS GRANDES sobre su gran tajada verde del 78,9% atrás/centro-derecha.
 */
export const beat07 = {
  id: 'beat_07',
  duracion: 4.8,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const { graficoDona, barrasOtros4, candidatos } = ctx.objetos;

    graficoDona.grupo.visible = true;
    graficoDona.grupo.position.set(0.0, 0, 0.10);
    graficoDona.grupo.scale.setScalar(1.0);

    // 1) Los 4 menores se hacen pequeñitos en sus MISMAS coordenadas polares dentro de la cuña naranja
    const pMini = progresoTramo(progreso, 0.0, 0.42, easing.easeInOutCubic);
    const lista4 = [
      { id: 'nora_arias', x: -1.82, z: 1.06, alt0: 0.95 },
      { id: 'julio_pena', x: -1.08, z: 0.88, alt0: 0.76 },
      { id: 'guadalupe_herrera', x: -1.02, z: 1.88, alt0: 0.58 },
      { id: 'alondra_calva', x: -0.68, z: 1.32, alt0: 0.52 },
    ];
    for (const it of lista4) {
      const b = barrasOtros4[it.id];
      const c = candidatos[it.id];
      const altAct = mezclar(it.alt0, 0.05, pMini);
      const escAct = mezclar(0.62, 0.42, pMini);

      b.grupo.visible = pMini < 0.82;
      b.grupo.position.set(it.x, 0.17, it.z);
      b.grupo.scale.set(0.62, 1.0, 0.62);
      b.fijarAltura(altAct);

      c.grupo.visible = true;
      c.grupo.position.set(it.x, 0.17 + (pMini < 0.82 ? b.obtenerCimaY() : 0.01), it.z);
      c.grupo.scale.setScalar(escAct);
      c.actualizar(tLocal, 'neutral', 'neutral');
    }

    // 2) Los 3 principales suben MÁS GRANDES 100% dentro de la tajada verde (atrás/centro-derecha, z = -0.75)
    if (progreso >= 0.24) {
      const pTop3 = progresoTramo(progreso, 0.24, 0.74, easing.easeOutBack);
      const hBase = mezclar(0.10, 0.48, pTop3);
      montarTop3EnBarras(ctx, {
        altFig: hBase,
        altDur: hBase,
        altAlt: hBase,
        placaFig: 'ADN',
        placaDur: '107',
        placaAlt: 'ARE',
        estadoFig: 'saludo',
        estadoDur: 'saludo',
        estadoAlt: 'saludo',
        emocionFig: 'neutral',
        emocionDur: 'neutral',
        emocionAlt: 'neutral',
        liderBrillo: null,
        tLocal,
        escalaPersonaje: 0.98 * Math.min(1, pTop3 * 1.35),
        zBase: -0.75,
        yBase: 0.17,
        posX: [-1.15, 0.20, 1.55],
      });
    }

    // Cámara continua desde beat_06 -> beat_08
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-0.30, 0.0, pCam), mezclar(6.8, 4.6, pCam), mezclar(8.4, 9.6, pCam));
    ctx.camaraRig.objetivo.set(0.0, mezclar(0.70, 1.45, pCam), mezclar(0.35, 0.0, pCam));
    ctx.camaraRig.zoom = mezclar(0.94, 0.96, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('78,9% EN DUELO DE TRES', 'rojo', tLocal, 0.12);
  },
};
