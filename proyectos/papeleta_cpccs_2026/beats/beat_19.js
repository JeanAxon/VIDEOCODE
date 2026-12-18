// Beat 19 — Escenario B (Art. 147): Si los votos válidos superan a los nulos, ella asume principal.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat19 = {
  id: 'beat_19',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, balanza, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    balanza.grupo.visible = true;
    balanza.grupo.position.set(0, 0, -0.35);

    const pGiro = progresoTramo(progreso, 0.08, 0.62, easing.easeInOutCubic);
    const vaiven = Math.sin(progreso * Math.PI * 3.0) * 0.014 * progresoTramo(progreso, 0.62, 1.0);
    balanza.fijarInclinacion(
      mezclar(0.24, -0.24, pGiro) + vaiven,
      mezclar(1.38, 0.72, pGiro),
      mezclar(0.72, 1.38, pGiro)
    );

    // Retrato de la candidata ubicado abajo a la izquierda (bajo el platillo alto) para NO tapar el bloque verde que baja
    visorMemes.animarTarjetaEnTramo('martha_retrato', progreso, 0.34, 0.98, {
      x: 195,
      y: 840,
      ancho: 295,
      alto: 225,
      rotacionDeg: -3.0,
      focoX: 46,
      focoY: 26,
      colorBorde: '#16a34a',
      mostrarEtiqueta: false,
      sello: 'PRINCIPAL',
      colorSello: '#16a34a',
    });

    visorMemes.mostrarFicha({
      titulo: 'SI VÁLIDOS > NULOS: ASUME PRINCIPAL',
      subtitulo: 'Martha Toapanta ingresa directo al CPCCS',
      colorAcento: '#16a34a',
      y: 1065,
      progreso: progresoTramo(progreso, 0.32, 0.6),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.0, 2.0, progreso), 4.2, 6.4);
    ctx.camaraRig.objetivo.set(0, 1.65, -0.2);
    ctx.camaraRig.zoom = mezclar(1.06, 1.0, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('SI GANAN LOS VÁLIDOS', 'negro', tLocal, 0.12);
  },
};
