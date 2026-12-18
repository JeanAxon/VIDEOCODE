import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena, montarTop3EnBarras, alturaPorPuntaje } from '../utileria/estadoEscena.js';

/**
 * Beat 22 (1:47–1:52.5 · 5.5 s): Revelación #3 con zoom tenso al rostro.
 * Juan Altamirano: ~27,4% en la cima del podio.
 */
export const beat22 = {
  id: 'beat_22',
  duracion: 5.5,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const destapado = progreso >= 0.30;
    montarTop3EnBarras(ctx, {
      altFig: alturaPorPuntaje(6.88),
      altDur: alturaPorPuntaje(6.90),
      altAlt: alturaPorPuntaje(7.33),
      placaFig: '~25,7%',
      placaDur: '~25,8%',
      placaAlt: destapado ? '~27,4%' : '??%',
      estadoFig: 'neutral',
      estadoDur: 'neutral',
      estadoAlt: destapado ? 'lider' : 'neutral',
      emocionFig: 'neutral',
      emocionDur: 'neutral',
      emocionAlt: destapado ? 'risa' : 'neutral',
      liderBrillo: destapado ? 'alt' : null,
      tLocal,
    });

    const { polvoDer } = ctx.objetos;
    if (progreso >= 0.28 && progreso <= 0.56) {
      polvoDer.grupo.visible = true;
      polvoDer.grupo.position.set(1.65, 2.52, 0.3);
      polvoDer.actualizar(tLocal - 1.54);
    }

    // Paneo continuo desde Durán (beat_21) -> Altamirano (beat_22) -> beat_23
    const pCam = progresoTramo(progreso, 0.0, 0.55, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(0.0, 1.65, pCam), 3.7, 6.6);
    ctx.camaraRig.objetivo.set(mezclar(0.0, 1.65, pCam), mezclar(2.65, 2.75, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.64, 1.62, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop(
      destapado ? 'JUAN ALTAMIRANO: ~27,4%' : '¿Y JUAN ALTAMIRANO?',
      destapado ? 'rojo' : 'negro',
      destapado ? tLocal - 1.65 : tLocal,
      0.12
    );
  },
};
